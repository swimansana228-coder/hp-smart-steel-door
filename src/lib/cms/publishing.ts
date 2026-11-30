import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { writeAudit } from "@/lib/cms/audit";
import { PRIVATE_BUCKET, PUBLIC_BUCKET } from "@/lib/cms/constants";
import type { StaffSession } from "@/lib/cms/dal";
import { createPublicDerivative } from "@/lib/cms/imageProcessing";
import { publicObjectPath } from "@/lib/cms/storagePaths";
import type { CmsImageRow } from "@/lib/cms/types";

type Actor = Pick<StaffSession, "userId" | "email"> | null;
export type StepResult = { ok: true } | { ok: false; error: string };

/** Why an image may not be published (checked again by the database constraint). */
export function publishBlocker(image: Pick<CmsImageRow, "deleted_at" | "category" | "privacy_review_required" | "status">): string | null {
  if (image.deleted_at) return "Images in Trash cannot be published. Restore it first.";
  if (!image.category) return "Assign one of the three categories before publishing.";
  if (image.privacy_review_required) {
    return "This image is held for privacy review. An Owner or Administrator must clear the hold first.";
  }
  if (image.status === "archived") return "Archived images must be moved back to Draft before publishing.";
  return null;
}

/**
 * Publish: original (private) → optimised WebP (public) → DB state.
 * If the DB update fails, the freshly uploaded public object is removed (compensation).
 */
export async function publishImage(
  admin: SupabaseClient,
  image: CmsImageRow,
  actor: Actor
): Promise<StepResult> {
  const blocker = publishBlocker(image);
  if (blocker) return { ok: false, error: blocker };
  if (image.status === "published" && image.public_storage_path) return { ok: true };

  const download = await admin.storage.from(PRIVATE_BUCKET).download(image.private_storage_path);
  if (download.error || !download.data) {
    await writeAudit(admin, actor, {
      action: "image.publish_failed",
      targetType: "image",
      targetId: image.id,
      metadata: { stage: "download_original" },
    });
    return { ok: false, error: "The original photograph could not be read from private storage." };
  }

  const derivative = await createPublicDerivative(Buffer.from(await download.data.arrayBuffer()));
  const path = publicObjectPath(image.id, image.content_hash);

  const upload = await admin.storage.from(PUBLIC_BUCKET).upload(path, derivative.data, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: true,
  });
  if (upload.error) {
    await writeAudit(admin, actor, {
      action: "image.publish_failed",
      targetType: "image",
      targetId: image.id,
      metadata: { stage: "upload_public_copy" },
    });
    return { ok: false, error: "The public web copy could not be created. Nothing was published." };
  }

  const { error } = await admin
    .from("project_images")
    .update({
      status: "published",
      public_storage_path: path,
      public_width: derivative.width,
      public_height: derivative.height,
      published_at: new Date().toISOString(),
      updated_by: actor?.userId ?? null,
    })
    .eq("id", image.id)
    .is("deleted_at", null);

  if (error) {
    const cleanup = await admin.storage.from(PUBLIC_BUCKET).remove([path]);
    await writeAudit(admin, actor, {
      action: cleanup.error ? "storage.cleanup_failed" : "image.publish_failed",
      targetType: "image",
      targetId: image.id,
      metadata: { stage: "update_database", orphanPath: cleanup.error ? path : null },
    });
    return { ok: false, error: "The publication could not be saved. The image remains unpublished." };
  }

  await writeAudit(admin, actor, {
    action: "image.publish",
    targetType: "image",
    targetId: image.id,
    metadata: { title: image.title, category: image.category, width: derivative.width, height: derivative.height },
  });
  return { ok: true };
}

/**
 * Unpublish: DB first (image disappears from the public site immediately), then remove the
 * public copy. A failed removal is logged for the Owner's storage repair tool; the original stays private.
 */
export async function unpublishImage(
  admin: SupabaseClient,
  image: CmsImageRow,
  actor: Actor,
  nextStatus: "draft" | "archived" = "draft"
): Promise<StepResult> {
  const previousPath = image.public_storage_path;

  const { error } = await admin
    .from("project_images")
    .update({
      status: nextStatus,
      public_storage_path: null,
      public_width: null,
      public_height: null,
      published_at: null,
      updated_by: actor?.userId ?? null,
    })
    .eq("id", image.id);
  if (error) return { ok: false, error: "The image could not be unpublished. Please try again." };

  if (previousPath) {
    const removal = await admin.storage.from(PUBLIC_BUCKET).remove([previousPath]);
    if (removal.error) {
      await writeAudit(admin, actor, {
        action: "storage.cleanup_failed",
        targetType: "image",
        targetId: image.id,
        metadata: { orphanPath: previousPath },
      });
    }
  }

  if (image.status === "published") {
    await writeAudit(admin, actor, {
      action: nextStatus === "archived" ? "image.archive" : "image.unpublish",
      targetType: "image",
      targetId: image.id,
      metadata: { title: image.title },
    });
  }
  return { ok: true };
}
