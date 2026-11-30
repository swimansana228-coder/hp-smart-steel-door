"use server";

import { writeAudit } from "@/lib/cms/audit";
import { PUBLIC_BUCKET } from "@/lib/cms/constants";
import { authorize } from "@/lib/cms/dal";
import { actionError, actionOk, type ActionResult } from "@/lib/cms/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface StorageHealth {
  readonly publicObjects: number;
  readonly publishedRows: number;
  /** Public objects with no published row (e.g. a failed unpublish cleanup). */
  readonly orphanedPublicObjects: readonly string[];
  /** Published rows whose public object is missing (hidden from the site by the RPC). */
  readonly missingPublicObjects: readonly string[];
}

async function listPublishedObjects(): Promise<string[]> {
  const admin = createSupabaseAdminClient();
  const names: string[] = [];
  for (let offset = 0; offset < 100_000; offset += 1000) {
    const { data, error } = await admin.storage
      .from(PUBLIC_BUCKET)
      .list("published", { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error("Could not list the public bucket.");
    names.push(...(data ?? []).filter((o) => o.id).map((o) => `published/${o.name}`));
    if (!data || data.length < 1000) break;
  }
  return names;
}

export async function checkStorageHealthAction(): Promise<ActionResult<StorageHealth>> {
  const auth = await authorize("system.repair");
  if (!auth.ok) return actionError(auth.error);
  try {
    const admin = createSupabaseAdminClient();
    const objects = await listPublishedObjects();
    const { data } = await admin
      .from("project_images")
      .select("public_storage_path")
      .eq("status", "published")
      .is("deleted_at", null);
    const published = new Set(((data ?? []) as { public_storage_path: string }[]).map((r) => r.public_storage_path));
    const objectSet = new Set(objects);
    return actionOk({
      publicObjects: objects.length,
      publishedRows: published.size,
      orphanedPublicObjects: objects.filter((o) => !published.has(o)),
      missingPublicObjects: [...published].filter((p) => !objectSet.has(p)),
    });
  } catch {
    return actionError("The storage check could not be completed.");
  }
}

/** Removes public objects that are not referenced by any published image (Owner only). */
export async function removeOrphanedPublicObjectsAction(): Promise<ActionResult<number>> {
  const auth = await authorize("system.repair");
  if (!auth.ok) return actionError(auth.error);
  const health = await checkStorageHealthAction();
  if (!health.ok) return health;
  const orphans = [...health.data.orphanedPublicObjects];
  if (orphans.length === 0) return actionOk(0);

  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage.from(PUBLIC_BUCKET).remove(orphans);
  if (error) return actionError("Some orphaned objects could not be removed.");
  await writeAudit(admin, auth.session, {
    action: "storage.orphans_removed",
    targetType: "system",
    metadata: { count: orphans.length },
  });
  return actionOk(orphans.length);
}
