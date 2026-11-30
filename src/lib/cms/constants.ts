import type { OfficialCategoryKey } from "@/types";

/** The ONLY three public categories. Mirrors the CHECK constraint in the database. */
export const CMS_CATEGORIES = [
  "steel-lorry-bodies",
  "aluminium-lorry-bodies",
  "bathroom-doors",
] as const satisfies readonly OfficialCategoryKey[];

export const CATEGORY_LABELS: Record<OfficialCategoryKey, string> = {
  "steel-lorry-bodies": "Steel Lorry Bodies",
  "aluminium-lorry-bodies": "Aluminium Lorry Bodies",
  "bathroom-doors": "Bathroom Doors",
};

/** Internal admin queue (category = NULL). Never a public category. */
export const NEEDS_CLASSIFICATION_LABEL = "Needs Classification";

export const STAFF_ROLES = ["owner", "administrator", "editor"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABELS: Record<StaffRole, string> = {
  owner: "Owner",
  administrator: "Administrator",
  editor: "Editor",
};

export const IMAGE_STATUSES = ["draft", "published", "archived"] as const;
export type ImageStatus = (typeof IMAGE_STATUSES)[number];

export const PROJECT_STAGES = ["completed", "fabrication"] as const;
export type ProjectStage = (typeof PROJECT_STAGES)[number];

export const PRIVATE_BUCKET = "project-media-private";
export const PUBLIC_BUCKET = "project-media-public";

export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MIME_EXTENSIONS: Record<AllowedImageMime, readonly string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
};

/** Upload cap (Supabase Free allows 50 MB per object; the private bucket is set to 20 MB). */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
/** Decompression-bomb guard: refuse images above 80 megapixels. */
export const MAX_IMAGE_PIXELS = 80_000_000;
export const MAX_FILES_PER_BATCH = 50;

/** Published WebP derivative: long edge cap, never cropped, never enlarged. */
export const PUBLIC_MAX_EDGE = 2400;
export const PUBLIC_WEBP_QUALITY = 82;
/** Private admin thumbnail. */
export const PREVIEW_MAX_EDGE = 640;

/** Per-staff sliding-window limits, counted from audit_logs. */
export const RATE_LIMITS = {
  upload: { actionPrefix: "image.upload", max: 300, windowSeconds: 3600 },
  invite: { actionPrefix: "staff.invite", max: 10, windowSeconds: 3600 },
  publish: { actionPrefix: "image.publish", max: 600, windowSeconds: 3600 },
} as const;

/** Confirmation phrase required for permanent deletion. */
export const PERMANENT_DELETE_PHRASE = "DELETE";
