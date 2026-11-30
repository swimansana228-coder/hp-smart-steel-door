import {
  ALLOWED_IMAGE_MIME_TYPES,
  CMS_CATEGORIES,
  IMAGE_STATUSES,
  MAX_UPLOAD_BYTES,
  MIME_EXTENSIONS,
  PROJECT_STAGES,
  STAFF_ROLES,
  type AllowedImageMime,
  type ImageStatus,
  type ProjectStage,
  type StaffRole,
} from "@/lib/cms/constants";
import type { OfficialCategoryKey } from "@/types";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/** Identifies JPEG / PNG / WebP from file content (magic bytes). Anything else → null. */
export function sniffImageMime(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && // RIFF
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50 // WEBP
  ) {
    return "image/webp";
  }
  return null;
}

export function fileExtension(name: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(name.trim());
  return match ? match[1].toLowerCase() : "";
}

/** Safe storage basename: lowercase, [a-z0-9._-], no path segments, max 80 chars. */
export function safeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "image";
  const ext = fileExtension(base);
  const stem = base
    .replace(/\.[^.]*$/, "")
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/[-_.]{2,}/g, "-")
    .replace(/^[-_.]+|[-_.]+$/g, "")
    .toLowerCase()
    .slice(0, 70);
  return `${stem || "image"}${ext ? `.${ext}` : ""}`;
}

export interface UploadDeclaration {
  readonly name: string;
  readonly size: number;
  readonly type: string;
}

/**
 * First-pass validation of what the browser *claims* about a file. The server re-validates
 * the actual bytes after upload (magic bytes + full decode) — this only rejects obvious misuse early.
 */
export function validateUploadDeclaration(file: UploadDeclaration): Result<AllowedImageMime> {
  if (typeof file.name !== "string" || file.name.length === 0 || file.name.length > 255) {
    return { ok: false, error: "File name is missing or too long." };
  }
  const ext = fileExtension(file.name);
  if (ext === "svg" || file.type === "image/svg+xml") {
    return { ok: false, error: "SVG files are not accepted. Upload JPEG, PNG or WebP photographs." };
  }
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, error: "Unsupported file type. Upload JPEG, PNG or WebP photographs." };
  }
  const mime = file.type as AllowedImageMime;
  if (!MIME_EXTENSIONS[mime].includes(ext)) {
    return { ok: false, error: "The file extension does not match its image type." };
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: "The file is empty." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: `The file is larger than the ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB limit.`,
    };
  }
  return { ok: true, value: mime };
}

/** `""`, `null` or `"needs-classification"` → NULL (internal queue). Otherwise one of the three. */
export function parseCategoryInput(value: unknown): Result<OfficialCategoryKey | null> {
  if (value === null || value === undefined || value === "" || value === "needs-classification") {
    return { ok: true, value: null };
  }
  if (typeof value === "string" && (CMS_CATEGORIES as readonly string[]).includes(value)) {
    return { ok: true, value: value as OfficialCategoryKey };
  }
  return { ok: false, error: "Invalid category." };
}

export function parseRole(value: unknown): Result<StaffRole> {
  return typeof value === "string" && (STAFF_ROLES as readonly string[]).includes(value)
    ? { ok: true, value: value as StaffRole }
    : { ok: false, error: "Invalid role." };
}

export function parseStatus(value: unknown): Result<ImageStatus> {
  return typeof value === "string" && (IMAGE_STATUSES as readonly string[]).includes(value)
    ? { ok: true, value: value as ImageStatus }
    : { ok: false, error: "Invalid status." };
}

export function parseStage(value: unknown): Result<ProjectStage | null> {
  if (value === null || value === undefined || value === "") return { ok: true, value: null };
  return typeof value === "string" && (PROJECT_STAGES as readonly string[]).includes(value)
    ? { ok: true, value: value as ProjectStage }
    : { ok: false, error: "Invalid project stage." };
}

/** Trims, collapses control characters and enforces length. */
export function cleanText(
  value: unknown,
  opts: { readonly label: string; readonly max: number; readonly required?: boolean }
): Result<string | null> {
  if (value === null || value === undefined) {
    return opts.required ? { ok: false, error: `${opts.label} is required.` } : { ok: true, value: null };
  }
  if (typeof value !== "string") return { ok: false, error: `${opts.label} is invalid.` };
  const text = value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
  if (!text) {
    return opts.required ? { ok: false, error: `${opts.label} is required.` } : { ok: true, value: null };
  }
  if (text.length > opts.max) {
    return { ok: false, error: `${opts.label} must be ${opts.max} characters or fewer.` };
  }
  return { ok: true, value: text };
}

export function parseEmail(value: unknown): Result<string> {
  if (typeof value !== "string") return { ok: false, error: "Enter a valid email address." };
  const email = value.trim().toLowerCase();
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, value: email };
}

/** Only allow redirects back into the admin area (prevents open redirects). */
export function safeAdminPath(value: unknown, fallback = "/admin"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}

/** Human-friendly default title from an uploaded file name. */
export function titleFromFileName(name: string): string {
  const stem = name.replace(/\.[^.]*$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  const title = stem ? stem.charAt(0).toUpperCase() + stem.slice(1) : "Untitled photograph";
  return title.slice(0, 160);
}
