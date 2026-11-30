import "server-only";
import { PRIVATE_BUCKET } from "@/lib/cms/constants";
import { publicObjectUrl } from "@/lib/cms/storagePaths";
import type { AdminMediaItem, AuditLogRow, CmsImageRow, StaffMemberRow } from "@/lib/cms/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Read queries for admin pages. They run with the staff member's own JWT so PostgreSQL RLS
 * applies; only private-preview signing uses the service role.
 */

async function signPreviews(rows: readonly CmsImageRow[]): Promise<Map<string, string>> {
  const paths = rows.map((r) => r.preview_storage_path).filter((p): p is string => Boolean(p));
  const map = new Map<string, string>();
  if (paths.length === 0) return map;
  const admin = createSupabaseAdminClient();
  for (let i = 0; i < paths.length; i += 500) {
    const { data } = await admin.storage.from(PRIVATE_BUCKET).createSignedUrls(paths.slice(i, i + 500), 3600);
    for (const entry of data ?? []) {
      if (entry.path && entry.signedUrl) map.set(entry.path, entry.signedUrl);
    }
  }
  return map;
}

export async function toAdminMediaItems(rows: readonly CmsImageRow[]): Promise<AdminMediaItem[]> {
  const previews = await signPreviews(rows);
  const env = getSupabasePublicEnv();
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    altText: r.alt_text,
    category: r.category,
    status: r.status,
    projectStage: r.project_stage,
    width: r.width,
    height: r.height,
    fileSize: r.file_size,
    mimeType: r.mime_type,
    originalFilename: r.original_filename,
    sortOrder: r.sort_order,
    isFeatured: r.is_featured,
    privacyReviewRequired: r.privacy_review_required,
    holdReason: r.hold_reason,
    previewUrl: r.preview_storage_path ? previews.get(r.preview_storage_path) ?? null : null,
    publicUrl: r.public_storage_path && env ? publicObjectUrl(env.url, r.public_storage_path) : null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    publishedAt: r.published_at,
    deletedAt: r.deleted_at,
  }));
}

export async function listLibraryImages(options: { trash?: boolean } = {}): Promise<AdminMediaItem[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("project_images").select("*");
  query = options.trash ? query.not("deleted_at", "is", null) : query.is("deleted_at", null);
  const { data } = await query
    .order("category", { ascending: true, nullsFirst: true })
    .order("sort_order", { ascending: true })
    .limit(5000);
  return toAdminMediaItems((data ?? []) as CmsImageRow[]);
}

export interface DashboardStats {
  total: number;
  published: number;
  drafts: number;
  archived: number;
  needsClassification: number;
  privacyHolds: number;
  inTrash: number;
  perCategory: Record<string, { published: number; total: number }>;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("project_images")
    .select("category, status, privacy_review_required, deleted_at")
    .limit(10000);
  const rows = (data ?? []) as Pick<CmsImageRow, "category" | "status" | "privacy_review_required" | "deleted_at">[];
  const live = rows.filter((r) => !r.deleted_at);
  const perCategory: DashboardStats["perCategory"] = {};
  for (const r of live) {
    const key = r.category ?? "needs-classification";
    perCategory[key] ??= { published: 0, total: 0 };
    perCategory[key].total += 1;
    if (r.status === "published") perCategory[key].published += 1;
  }
  return {
    total: live.length,
    published: live.filter((r) => r.status === "published").length,
    drafts: live.filter((r) => r.status === "draft").length,
    archived: live.filter((r) => r.status === "archived").length,
    needsClassification: live.filter((r) => r.category === null).length,
    privacyHolds: live.filter((r) => r.privacy_review_required).length,
    inTrash: rows.length - live.length,
    perCategory,
  };
}

export async function listRecentImages(limit = 8): Promise<AdminMediaItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("project_images")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(limit);
  return toAdminMediaItems((data ?? []) as CmsImageRow[]);
}

export async function listAwaitingReview(limit = 12): Promise<AdminMediaItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("project_images")
    .select("*")
    .is("deleted_at", null)
    .or("category.is.null,privacy_review_required.eq.true")
    .order("created_at", { ascending: false })
    .limit(limit);
  return toAdminMediaItems((data ?? []) as CmsImageRow[]);
}

export async function listActivity(page = 1, pageSize = 50): Promise<{ rows: AuditLogRow[]; hasMore: boolean }> {
  const supabase = await createSupabaseServerClient();
  const from = (Math.max(1, page) - 1) * pageSize;
  const { data } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize);
  const rows = (data ?? []) as AuditLogRow[];
  return { rows: rows.slice(0, pageSize), hasMore: rows.length > pageSize };
}

export async function listStaff(): Promise<StaffMemberRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("staff_members")
    .select("*")
    .order("role", { ascending: true })
    .order("created_at", { ascending: true });
  return (data ?? []) as StaffMemberRow[];
}
