import { MIME_EXTENSIONS, PUBLIC_BUCKET, type AllowedImageMime } from "@/lib/cms/constants";
import { isUuid } from "@/lib/cms/validation";

export function originalObjectPath(imageId: string, mime: AllowedImageMime): string {
  return `originals/${imageId}.${MIME_EXTENSIONS[mime][0]}`;
}

export function previewObjectPath(imageId: string): string {
  return `previews/${imageId}.webp`;
}

export function publicObjectPath(imageId: string, contentHash: string): string {
  return `published/${imageId}-${contentHash.slice(0, 8)}.webp`;
}

/** Upload tickets are namespaced by the uploader's user id (prevents finalising someone else's file). */
export function incomingObjectPath(userId: string, ticketId: string, safeName: string): string {
  return `incoming/${userId}/${ticketId}/${safeName}`;
}

const INCOMING_RE = /^incoming\/([0-9a-f-]{36})\/([0-9a-f-]{36})\/([a-z0-9][a-z0-9._-]{0,79})$/;

/** Validates an incoming path supplied by the browser and checks it belongs to `userId`. */
export function parseIncomingPath(path: unknown, userId: string): string | null {
  if (typeof path !== "string") return null;
  const match = INCOMING_RE.exec(path);
  if (!match || match[1] !== userId || !isUuid(match[1]) || !isUuid(match[2])) return null;
  return path;
}

export function publicObjectUrl(supabaseUrl: string, objectPath: string): string {
  const base = supabaseUrl.replace(/\/+$/, "");
  const encoded = objectPath.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${PUBLIC_BUCKET}/${encoded}`;
}
