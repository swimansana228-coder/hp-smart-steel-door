"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { checkRateLimit, writeAudit, writeAuditBatch } from "@/lib/cms/audit";
import {
  CATEGORY_LABELS,
  MAX_FILES_PER_BATCH,
  MAX_UPLOAD_BYTES,
  PERMANENT_DELETE_PHRASE,
  PRIVATE_BUCKET,
  PUBLIC_BUCKET,
  RATE_LIMITS,
} from "@/lib/cms/constants";
import { authorize } from "@/lib/cms/dal";
import { createPreviewDerivative, inspectImage, sha256Hex } from "@/lib/cms/imageProcessing";
import { can } from "@/lib/cms/permissions";
import { publishImage, unpublishImage } from "@/lib/cms/publishing";
import {
  incomingObjectPath,
  originalObjectPath,
  parseIncomingPath,
  previewObjectPath,
} from "@/lib/cms/storagePaths";
import { actionError, actionOk, type ActionResult, type CmsImageRow } from "@/lib/cms/types";
import {
  cleanText,
  isUuid,
  parseCategoryInput,
  parseStage,
  safeFileName,
  titleFromFileName,
  validateUploadDeclaration,
  type UploadDeclaration,
} from "@/lib/cms/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const MAX_IDS = 200;

function parseIds(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_IDS) return null;
  if (!input.every(isUuid)) return null;
  return [...new Set(input as string[])];
}

async function loadImages(ids: string[]): Promise<CmsImageRow[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("project_images").select("*").in("id", ids);
  return (data ?? []) as CmsImageRow[];
}

function revalidateMedia(publicSite: boolean) {
  revalidatePath("/admin", "layout");
  if (publicSite) {
    revalidatePath("/");
    revalidatePath("/steel-lorry-bodies");
    revalidatePath("/aluminium-lorry-bodies");
    revalidatePath("/bathroom-doors");
  }
}

export interface ItemOutcome {
  readonly id: string;
  readonly ok: boolean;
  readonly error?: string;
}

// ---------------------------------------------------------------------------------------
// Uploads
// ---------------------------------------------------------------------------------------

export interface UploadTicket {
  readonly index: number;
  readonly ok: boolean;
  readonly error?: string;
  readonly path?: string;
  readonly signedUrl?: string;
}

/** Step 1: validate declared files and issue short-lived signed upload URLs (private bucket only). */
export async function createUploadTicketsAction(
  files: readonly UploadDeclaration[]
): Promise<ActionResult<UploadTicket[]>> {
  const auth = await authorize("media.upload");
  if (!auth.ok) return actionError(auth.error);
  if (!Array.isArray(files) || files.length === 0 || files.length > MAX_FILES_PER_BATCH) {
    return actionError(`Select between 1 and ${MAX_FILES_PER_BATCH} photographs per batch.`);
  }

  const admin = createSupabaseAdminClient();
  const declared = files.map((file) => validateUploadDeclaration({
    name: String(file?.name ?? ""),
    size: Number(file?.size),
    type: String(file?.type ?? ""),
  }));
  const validCount = declared.filter((d) => d.ok).length;
  const limit = await checkRateLimit(admin, auth.session.userId, RATE_LIMITS.upload, validCount);
  if (!limit.ok) return actionError(limit.error);

  const tickets: UploadTicket[] = [];
  for (const [index, result] of declared.entries()) {
    if (!result.ok) {
      tickets.push({ index, ok: false, error: result.error });
      continue;
    }
    const path = incomingObjectPath(auth.session.userId, randomUUID(), safeFileName(files[index].name));
    const { data, error } = await admin.storage.from(PRIVATE_BUCKET).createSignedUploadUrl(path);
    tickets.push(
      error || !data
        ? { index, ok: false, error: "Upload could not be prepared. Please retry." }
        : { index, ok: true, path, signedUrl: data.signedUrl }
    );
  }
  return actionOk(tickets);
}

export interface FinalizeInput {
  readonly path: string;
  readonly originalName: string;
  readonly category: string | null;
  readonly projectStage: string | null;
}

export interface FinalizeOutcome {
  readonly id?: string;
  readonly duplicateOf?: { id: string; title: string };
}

/**
 * Step 2: verify the uploaded bytes on the server, then file the original privately.
 * Anything that is not a genuine JPEG/PNG/WebP photograph is deleted.
 */
export async function finalizeUploadAction(input: FinalizeInput): Promise<ActionResult<FinalizeOutcome>> {
  const auth = await authorize("media.upload");
  if (!auth.ok) return actionError(auth.error);
  const { session } = auth;

  const path = parseIncomingPath(input?.path, session.userId);
  if (!path) return actionError("Invalid upload reference.");
  const category = parseCategoryInput(input.category);
  const stage = parseStage(input.projectStage);
  if (!category.ok) return actionError(category.error);
  if (!stage.ok) return actionError(stage.error);

  const admin = createSupabaseAdminClient();
  const bucket = admin.storage.from(PRIVATE_BUCKET);
  const discard = () => bucket.remove([path]);

  const download = await bucket.download(path);
  if (download.error || !download.data) return actionError("The uploaded file was not found. Please retry.");
  const data = Buffer.from(await download.data.arrayBuffer());
  if (data.length === 0 || data.length > MAX_UPLOAD_BYTES) {
    await discard();
    return actionError("The file is empty or exceeds the size limit.");
  }

  const inspected = await inspectImage(data);
  if (!inspected.ok) {
    await discard();
    await writeAudit(admin, session, {
      action: "image.upload_rejected",
      targetType: "image",
      metadata: { reason: inspected.error },
    });
    return actionError(inspected.error);
  }

  const contentHash = sha256Hex(data);
  const { data: duplicate } = await admin
    .from("project_images")
    .select("id, title")
    .eq("content_hash", contentHash)
    .is("deleted_at", null)
    .maybeSingle<{ id: string; title: string }>();
  if (duplicate) {
    await discard();
    return { ok: true, data: { duplicateOf: duplicate } };
  }

  const id = randomUUID();
  const originalPath = originalObjectPath(id, inspected.mime);
  const previewPath = previewObjectPath(id);

  const moved = await bucket.move(path, originalPath);
  if (moved.error) {
    await discard();
    return actionError("The photograph could not be stored. Please retry.");
  }
  const preview = await createPreviewDerivative(data);
  await bucket.upload(previewPath, preview.data, { contentType: "image/webp", upsert: true });

  const { data: last } = await admin
    .from("project_images")
    .select("sort_order")
    .is("deleted_at", null)
    .filter("category", category.value ? "eq" : "is", category.value ?? null)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle<{ sort_order: number }>();

  const title = titleFromFileName(safeFileName(input.originalName ?? "photograph"));
  const { error: insertError } = await admin.from("project_images").insert({
    id,
    title,
    alt_text: `${title} — H.P. Smart Steel Door project photograph`,
    category: category.value,
    project_stage: stage.value,
    status: "draft",
    private_storage_path: originalPath,
    preview_storage_path: previewPath,
    original_filename: String(input.originalName ?? "").slice(0, 255) || null,
    mime_type: inspected.mime,
    file_size: data.length,
    width: inspected.width,
    height: inspected.height,
    content_hash: contentHash,
    sort_order: (last?.sort_order ?? 0) + 10,
    created_by: session.userId,
    updated_by: session.userId,
  });

  if (insertError) {
    await bucket.remove([originalPath, previewPath]);
    return actionError(
      insertError.code === "23505"
        ? "This photograph is already in the library."
        : "The photograph could not be saved. Please retry."
    );
  }

  await writeAudit(admin, session, {
    action: "image.upload",
    targetType: "image",
    targetId: id,
    metadata: {
      title,
      category: category.value,
      bytes: data.length,
      width: inspected.width,
      height: inspected.height,
    },
  });
  revalidateMedia(false);
  return actionOk({ id });
}

// ---------------------------------------------------------------------------------------
// Editing
// ---------------------------------------------------------------------------------------

export interface ImagePatch {
  readonly title?: string;
  readonly description?: string | null;
  readonly altText?: string;
  readonly category?: string | null;
  readonly projectStage?: string | null;
  readonly isFeatured?: boolean;
  readonly privacyReviewRequired?: boolean;
  readonly holdReason?: string | null;
}

export async function updateImageAction(id: string, patch: ImagePatch): Promise<ActionResult> {
  const auth = await authorize("media.edit");
  if (!auth.ok) return actionError(auth.error);
  if (!isUuid(id) || !patch || typeof patch !== "object") return actionError("Invalid request.");

  const [image] = await loadImages([id]);
  if (!image || image.deleted_at) return actionError("Image not found.");

  const update: Record<string, unknown> = {};
  if (patch.title !== undefined) {
    const v = cleanText(patch.title, { label: "Title", max: 160, required: true });
    if (!v.ok) return actionError(v.error);
    update.title = v.value;
  }
  if (patch.description !== undefined) {
    const v = cleanText(patch.description, { label: "Description", max: 2000 });
    if (!v.ok) return actionError(v.error);
    update.description = v.value;
  }
  if (patch.altText !== undefined) {
    const v = cleanText(patch.altText, { label: "Alt text", max: 300, required: true });
    if (!v.ok) return actionError(v.error);
    update.alt_text = v.value;
  }
  if (patch.category !== undefined) {
    const v = parseCategoryInput(patch.category);
    if (!v.ok) return actionError(v.error);
    if (v.value === null && image.status === "published") {
      return actionError("Unpublish this image before moving it to Needs Classification.");
    }
    if (image.category === null && v.value !== null && !can(auth.session.role, "media.privacy_release")) {
      return actionError("Only an Owner or Administrator can confirm the category of an unclassified photograph.");
    }
    update.category = v.value;
  }
  if (patch.projectStage !== undefined) {
    const v = parseStage(patch.projectStage);
    if (!v.ok) return actionError(v.error);
    update.project_stage = v.value;
  }
  if (patch.isFeatured !== undefined) {
    if (!can(auth.session.role, "media.feature")) return actionError("You cannot feature images.");
    update.is_featured = Boolean(patch.isFeatured);
  }
  if (patch.holdReason !== undefined) {
    const v = cleanText(patch.holdReason, { label: "Hold reason", max: 500 });
    if (!v.ok) return actionError(v.error);
    update.hold_reason = v.value;
  }

  const admin = createSupabaseAdminClient();
  if (patch.privacyReviewRequired !== undefined) {
    const hold = Boolean(patch.privacyReviewRequired);
    if (!hold && image.privacy_review_required && !can(auth.session.role, "media.privacy_release")) {
      return actionError("Only an Owner or Administrator can clear a privacy hold.");
    }
    if (hold && image.status === "published") {
      const result = await unpublishImage(admin, image, auth.session);
      if (!result.ok) return actionError(result.error);
    }
    update.privacy_review_required = hold;
  }

  if (Object.keys(update).length === 0) return actionOk(null);
  update.updated_by = auth.session.userId;

  const { error } = await admin.from("project_images").update(update).eq("id", id).is("deleted_at", null);
  if (error) return actionError("The changes could not be saved.");

  await writeAudit(admin, auth.session, {
    action: "image.update",
    targetType: "image",
    targetId: id,
    metadata: { fields: Object.keys(update).filter((k) => k !== "updated_by"), title: update.title ?? image.title },
  });
  revalidateMedia(image.status === "published");
  return actionOk(null);
}

// ---------------------------------------------------------------------------------------
// Publishing & bulk organisation
// ---------------------------------------------------------------------------------------

export async function setPublicationAction(ids: string[], publish: boolean): Promise<ActionResult<ItemOutcome[]>> {
  const auth = await authorize("media.publish");
  if (!auth.ok) return actionError(auth.error);
  const valid = parseIds(ids);
  if (!valid) return actionError("Invalid selection.");

  const admin = createSupabaseAdminClient();
  if (publish) {
    const limit = await checkRateLimit(admin, auth.session.userId, RATE_LIMITS.publish, valid.length);
    if (!limit.ok) return actionError(limit.error);
  }

  const outcomes: ItemOutcome[] = [];
  for (const image of await loadImages(valid)) {
    const result = publish
      ? await publishImage(admin, image, auth.session)
      : image.status === "published"
        ? await unpublishImage(admin, image, auth.session)
        : ({ ok: true } as const);
    outcomes.push({ id: image.id, ok: result.ok, error: result.ok ? undefined : result.error });
  }
  revalidateMedia(true);
  return actionOk(outcomes);
}

export async function setArchivedAction(ids: string[], archived: boolean): Promise<ActionResult<ItemOutcome[]>> {
  const auth = await authorize("media.publish");
  if (!auth.ok) return actionError(auth.error);
  const valid = parseIds(ids);
  if (!valid) return actionError("Invalid selection.");

  const admin = createSupabaseAdminClient();
  const outcomes: ItemOutcome[] = [];
  for (const image of await loadImages(valid)) {
    if (image.deleted_at) {
      outcomes.push({ id: image.id, ok: false, error: "In Trash." });
      continue;
    }
    if (archived) {
      const result = await unpublishImage(admin, image, auth.session, "archived");
      if (result.ok && image.status !== "published") {
        await writeAudit(admin, auth.session, { action: "image.archive", targetType: "image", targetId: image.id });
      }
      outcomes.push({ id: image.id, ok: result.ok, error: result.ok ? undefined : result.error });
    } else {
      const { error } = await admin
        .from("project_images")
        .update({ status: "draft", updated_by: auth.session.userId })
        .eq("id", image.id)
        .eq("status", "archived");
      if (!error) {
        await writeAudit(admin, auth.session, { action: "image.unarchive", targetType: "image", targetId: image.id });
      }
      outcomes.push({ id: image.id, ok: !error, error: error ? "Could not restore to Draft." : undefined });
    }
  }
  revalidateMedia(true);
  return actionOk(outcomes);
}

export async function bulkAssignCategoryAction(
  ids: string[],
  categoryInput: string | null
): Promise<ActionResult<ItemOutcome[]>> {
  const auth = await authorize("media.edit");
  if (!auth.ok) return actionError(auth.error);
  const valid = parseIds(ids);
  const category = parseCategoryInput(categoryInput);
  if (!valid) return actionError("Invalid selection.");
  if (!category.ok) return actionError(category.error);

  const admin = createSupabaseAdminClient();
  const outcomes: ItemOutcome[] = [];
  const audits = [];
  for (const image of await loadImages(valid)) {
    if (image.deleted_at) {
      outcomes.push({ id: image.id, ok: false, error: "In Trash." });
      continue;
    }
    if (category.value === null && image.status === "published") {
      outcomes.push({ id: image.id, ok: false, error: "Unpublish before moving to Needs Classification." });
      continue;
    }
    if (image.category === null && category.value !== null && !can(auth.session.role, "media.privacy_release")) {
      outcomes.push({ id: image.id, ok: false, error: "Only an Owner or Administrator can classify this photograph." });
      continue;
    }
    const { error } = await admin
      .from("project_images")
      .update({ category: category.value, updated_by: auth.session.userId })
      .eq("id", image.id);
    outcomes.push({ id: image.id, ok: !error, error: error ? "Update failed." : undefined });
    if (!error) {
      audits.push({
        action: "image.category_change",
        targetType: "image" as const,
        targetId: image.id,
        metadata: { from: image.category, to: category.value },
      });
    }
  }
  await writeAuditBatch(admin, auth.session, audits);
  revalidateMedia(true);
  return actionOk(outcomes);
}

export async function setFeaturedAction(ids: string[], featured: boolean): Promise<ActionResult> {
  const auth = await authorize("media.feature");
  if (!auth.ok) return actionError(auth.error);
  const valid = parseIds(ids);
  if (!valid) return actionError("Invalid selection.");

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("project_images")
    .update({ is_featured: featured, updated_by: auth.session.userId })
    .in("id", valid)
    .is("deleted_at", null);
  if (error) return actionError("Featured status could not be updated.");
  await writeAuditBatch(
    admin,
    auth.session,
    valid.map((id) => ({ action: featured ? "image.feature" : "image.unfeature", targetType: "image" as const, targetId: id }))
  );
  revalidateMedia(true);
  return actionOk(null);
}

/** Saves a manual order for one category (or the Needs Classification queue). */
export async function reorderImagesAction(categoryInput: string | null, orderedIds: string[]): Promise<ActionResult> {
  const auth = await authorize("media.reorder");
  if (!auth.ok) return actionError(auth.error);
  const category = parseCategoryInput(categoryInput);
  if (!category.ok) return actionError(category.error);
  if (!Array.isArray(orderedIds) || orderedIds.length === 0 || orderedIds.length > 2000 || !orderedIds.every(isUuid)) {
    return actionError("Invalid order.");
  }

  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("project_images")
    .select("id, category")
    .in("id", orderedIds)
    .is("deleted_at", null);
  const rows = (data ?? []) as { id: string; category: string | null }[];
  if (rows.length !== new Set(orderedIds).size || rows.some((r) => r.category !== category.value)) {
    return actionError("The order contains images from another category. Refresh and try again.");
  }

  for (let i = 0; i < orderedIds.length; i += 25) {
    const chunk = orderedIds.slice(i, i + 25);
    const results = await Promise.all(
      chunk.map((id, j) =>
        admin.from("project_images").update({ sort_order: (i + j + 1) * 10, updated_by: auth.session.userId }).eq("id", id)
      )
    );
    if (results.some((r) => r.error)) return actionError("The new order could not be fully saved. Refresh and retry.");
  }

  await writeAudit(admin, auth.session, {
    action: "image.reorder",
    targetType: "image",
    metadata: {
      category: category.value ? CATEGORY_LABELS[category.value] : "Needs Classification",
      count: orderedIds.length,
    },
  });
  revalidateMedia(true);
  return actionOk(null);
}

// ---------------------------------------------------------------------------------------
// Trash
// ---------------------------------------------------------------------------------------

export async function trashImagesAction(ids: string[]): Promise<ActionResult<ItemOutcome[]>> {
  const auth = await authorize("media.trash");
  if (!auth.ok) return actionError(auth.error);
  const valid = parseIds(ids);
  if (!valid) return actionError("Invalid selection.");

  const admin = createSupabaseAdminClient();
  const outcomes: ItemOutcome[] = [];
  for (const image of await loadImages(valid)) {
    if (image.deleted_at) continue;
    if (image.status === "published") {
      const result = await unpublishImage(admin, image, auth.session);
      if (!result.ok) {
        outcomes.push({ id: image.id, ok: false, error: result.error });
        continue;
      }
    }
    const { error } = await admin
      .from("project_images")
      .update({ deleted_at: new Date().toISOString(), is_featured: false, updated_by: auth.session.userId })
      .eq("id", image.id);
    if (!error) {
      await writeAudit(admin, auth.session, {
        action: "image.trash",
        targetType: "image",
        targetId: image.id,
        metadata: { title: image.title },
      });
    }
    outcomes.push({ id: image.id, ok: !error, error: error ? "Could not move to Trash." : undefined });
  }
  revalidateMedia(true);
  return actionOk(outcomes);
}

export async function restoreImagesAction(ids: string[]): Promise<ActionResult<ItemOutcome[]>> {
  const auth = await authorize("media.restore");
  if (!auth.ok) return actionError(auth.error);
  const valid = parseIds(ids);
  if (!valid) return actionError("Invalid selection.");

  const admin = createSupabaseAdminClient();
  const outcomes: ItemOutcome[] = [];
  for (const image of await loadImages(valid)) {
    if (!image.deleted_at) continue;
    const { error } = await admin
      .from("project_images")
      .update({ deleted_at: null, status: "draft", updated_by: auth.session.userId })
      .eq("id", image.id);
    if (!error) {
      await writeAudit(admin, auth.session, {
        action: "image.restore",
        targetType: "image",
        targetId: image.id,
        metadata: { title: image.title },
      });
    }
    outcomes.push({
      id: image.id,
      ok: !error,
      error: error?.code === "23505" ? "An identical photograph is already in the library." : error ? "Restore failed." : undefined,
    });
  }
  revalidateMedia(false);
  return actionOk(outcomes);
}

export async function deletePermanentlyAction(ids: string[], confirmation: string): Promise<ActionResult<ItemOutcome[]>> {
  const auth = await authorize("media.delete_permanent");
  if (!auth.ok) return actionError(auth.error);
  if (confirmation !== PERMANENT_DELETE_PHRASE) {
    return actionError(`Type ${PERMANENT_DELETE_PHRASE} to confirm permanent deletion.`);
  }
  const valid = parseIds(ids);
  if (!valid) return actionError("Invalid selection.");

  const admin = createSupabaseAdminClient();
  const outcomes: ItemOutcome[] = [];
  for (const image of await loadImages(valid)) {
    if (!image.deleted_at) {
      outcomes.push({ id: image.id, ok: false, error: "Only items in Trash can be permanently deleted." });
      continue;
    }
    const privateRemoval = await admin.storage
      .from(PRIVATE_BUCKET)
      .remove([image.private_storage_path, image.preview_storage_path].filter((p): p is string => Boolean(p)));
    const publicRemoval = image.public_storage_path
      ? await admin.storage.from(PUBLIC_BUCKET).remove([image.public_storage_path])
      : { error: null };
    if (privateRemoval.error || publicRemoval.error) {
      outcomes.push({ id: image.id, ok: false, error: "Stored files could not be removed. Nothing was deleted." });
      continue;
    }
    const { error } = await admin.from("project_images").delete().eq("id", image.id).not("deleted_at", "is", null);
    if (!error) {
      await writeAudit(admin, auth.session, {
        action: "image.delete_permanent",
        targetType: "image",
        targetId: image.id,
        metadata: { title: image.title, contentHash: image.content_hash },
      });
    }
    outcomes.push({ id: image.id, ok: !error, error: error ? "Delete failed." : undefined });
  }
  revalidateMedia(false);
  return actionOk(outcomes);
}

/** Short-lived (5 min) URL to view the full-resolution private original. */
export async function getOriginalUrlAction(id: string): Promise<ActionResult<string>> {
  const auth = await authorize("media.preview");
  if (!auth.ok) return actionError(auth.error);
  if (!isUuid(id)) return actionError("Invalid image.");
  const admin = createSupabaseAdminClient();
  const [image] = await loadImages([id]);
  if (!image) return actionError("Image not found.");
  const { data, error } = await admin.storage.from(PRIVATE_BUCKET).createSignedUrl(image.private_storage_path, 300);
  if (error || !data) return actionError("Preview unavailable.");
  return actionOk(data.signedUrl);
}
