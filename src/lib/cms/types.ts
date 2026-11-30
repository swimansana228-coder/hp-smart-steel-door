import type { AllowedImageMime, ImageStatus, ProjectStage, StaffRole } from "@/lib/cms/constants";
import type { OfficialCategoryKey } from "@/types";

/** Row shape of `public.project_images` (see supabase/migrations). */
export interface CmsImageRow {
  id: string;
  title: string;
  description: string | null;
  alt_text: string;
  category: OfficialCategoryKey | null;
  status: ImageStatus;
  project_stage: ProjectStage | null;
  private_storage_path: string;
  preview_storage_path: string | null;
  public_storage_path: string | null;
  original_filename: string | null;
  mime_type: AllowedImageMime;
  file_size: number;
  width: number;
  height: number;
  public_width: number | null;
  public_height: number | null;
  content_hash: string;
  source_key: string | null;
  sort_order: number;
  is_featured: boolean;
  privacy_review_required: boolean;
  hold_reason: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  deleted_at: string | null;
}

export interface StaffMemberRow {
  user_id: string;
  email: string;
  role: StaffRole;
  is_active: boolean;
  is_protected_owner: boolean;
  invited_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  target_type: "image" | "staff" | "system";
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

/** Row returned by the public `list_published_project_images()` RPC — safe columns only. */
export interface PublishedImageRow {
  id: string;
  title: string;
  description: string | null;
  alt_text: string;
  category: string;
  project_stage: string | null;
  public_storage_path: string;
  width: number;
  height: number;
  sort_order: number;
  is_featured: boolean;
  published_at: string;
}

/** Media item sent to the admin UI (never includes storage secrets; preview URL is short-lived). */
export interface AdminMediaItem {
  id: string;
  title: string;
  description: string | null;
  altText: string;
  category: OfficialCategoryKey | null;
  status: ImageStatus;
  projectStage: ProjectStage | null;
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  originalFilename: string | null;
  sortOrder: number;
  isFeatured: boolean;
  privacyReviewRequired: boolean;
  holdReason: string | null;
  previewUrl: string | null;
  publicUrl: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  deletedAt: string | null;
}

export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string };

export function actionOk<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function actionError<T = never>(error: string): ActionResult<T> {
  return { ok: false, error };
}
