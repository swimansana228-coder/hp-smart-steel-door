import { createHash } from "node:crypto";
import sharp from "sharp";
import {
  MAX_IMAGE_PIXELS,
  PREVIEW_MAX_EDGE,
  PUBLIC_MAX_EDGE,
  PUBLIC_WEBP_QUALITY,
  type AllowedImageMime,
} from "@/lib/cms/constants";
import { sniffImageMime } from "@/lib/cms/validation";

const FORMAT_TO_MIME: Record<string, AllowedImageMime> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function sha256Hex(data: Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

export type InspectedImage = {
  readonly ok: true;
  readonly mime: AllowedImageMime;
  /** Display dimensions (EXIF orientation applied). */
  readonly width: number;
  readonly height: number;
};

/**
 * Verifies that the bytes really are a single-frame JPEG / PNG / WebP photograph:
 * magic bytes, decoder format agreement, pixel limits and a full decode.
 */
export async function inspectImage(
  data: Buffer
): Promise<InspectedImage | { readonly ok: false; readonly error: string }> {
  const sniffed = sniffImageMime(data);
  if (!sniffed) {
    return { ok: false, error: "The file content is not a JPEG, PNG or WebP image." };
  }
  try {
    const image = sharp(data, { limitInputPixels: MAX_IMAGE_PIXELS, failOn: "error" });
    const meta = await image.metadata();
    const decodedMime = meta.format ? FORMAT_TO_MIME[meta.format] : undefined;
    if (!decodedMime || decodedMime !== sniffed) {
      return { ok: false, error: "The image content does not match its file type." };
    }
    if ((meta.pages ?? 1) > 1) {
      return { ok: false, error: "Animated or multi-page images are not accepted." };
    }
    if (!meta.width || !meta.height) {
      return { ok: false, error: "The image dimensions could not be read." };
    }
    // Full decode (catches truncated or corrupt files that still have valid headers).
    await sharp(data, { limitInputPixels: MAX_IMAGE_PIXELS, failOn: "error" })
      .resize(16, 16, { fit: "inside" })
      .raw()
      .toBuffer();

    const rotated = (meta.orientation ?? 1) >= 5;
    return {
      ok: true,
      mime: sniffed,
      width: rotated ? meta.height : meta.width,
      height: rotated ? meta.width : meta.height,
    };
  } catch {
    return { ok: false, error: "The image is corrupt, too large or cannot be decoded." };
  }
}

export interface Derivative {
  readonly data: Buffer;
  readonly width: number;
  readonly height: number;
}

async function toWebp(data: Buffer, maxEdge: number, quality: number): Promise<Derivative> {
  const { data: out, info } = await sharp(data, { limitInputPixels: MAX_IMAGE_PIXELS })
    .rotate() // apply EXIF orientation, then all metadata (incl. GPS) is dropped
    .resize({ width: maxEdge, height: maxEdge, fit: "inside", withoutEnlargement: true })
    .webp({ quality, effort: 4 })
    .toBuffer({ resolveWithObject: true });
  return { data: out, width: info.width, height: info.height };
}

/** Public website copy: aspect ratio preserved, never cropped or enlarged, metadata stripped. */
export function createPublicDerivative(data: Buffer): Promise<Derivative> {
  return toWebp(data, PUBLIC_MAX_EDGE, PUBLIC_WEBP_QUALITY);
}

/** Small private thumbnail for the admin media library. */
export function createPreviewDerivative(data: Buffer): Promise<Derivative> {
  return toWebp(data, PREVIEW_MAX_EDGE, 72);
}
