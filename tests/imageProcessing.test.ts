import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { PUBLIC_MAX_EDGE } from "@/lib/cms/constants";
import { createPreviewDerivative, createPublicDerivative, inspectImage, sha256Hex } from "@/lib/cms/imageProcessing";

const make = (w: number, h: number, format: "jpeg" | "png" | "webp") =>
  sharp({ create: { width: w, height: h, channels: 3, background: { r: 200, g: 90, b: 20 } } })[format]().toBuffer();

describe("image inspection (real decode)", () => {
  it("accepts genuine JPEG, PNG and WebP and reports dimensions", async () => {
    for (const format of ["jpeg", "png", "webp"] as const) {
      const result = await inspectImage(await make(640, 480, format));
      expect(result).toMatchObject({ ok: true, width: 640, height: 480 });
    }
  });

  it("rejects non-image bytes, SVG and truncated files", async () => {
    expect((await inspectImage(Buffer.from("MZ\x90 not an image"))).ok).toBe(false);
    expect((await inspectImage(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))).ok).toBe(false);
    const jpeg = await make(400, 300, "jpeg");
    expect((await inspectImage(jpeg.subarray(0, 200))).ok).toBe(false);
  });

  it("rejects content that disagrees with its signature (PNG bytes with JPEG header)", async () => {
    const png = await make(10, 10, "png");
    const forged = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), png.subarray(3)]);
    expect((await inspectImage(forged)).ok).toBe(false);
  });

  it("applies EXIF orientation to the reported dimensions", async () => {
    const rotated = await sharp(await make(400, 200, "jpeg")).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    expect(await inspectImage(rotated)).toMatchObject({ ok: true, width: 200, height: 400 });
  });

  it("hashes content with SHA-256", () => {
    expect(sha256Hex(Buffer.from("abc"))).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("WebP derivatives (no crop, no distortion, no enlargement)", () => {
  it("keeps the aspect ratio of a large landscape photo", async () => {
    const out = await createPublicDerivative(await make(4000, 3000, "jpeg"));
    expect(out.width).toBe(PUBLIC_MAX_EDGE);
    expect(out.height).toBe(1800);
    expect((await sharp(out.data).metadata()).format).toBe("webp");
  });

  it("keeps the aspect ratio of a portrait photo", async () => {
    const out = await createPublicDerivative(await make(1200, 1600, "png"));
    expect(out.width / out.height).toBeCloseTo(1200 / 1600, 3);
  });

  it("never enlarges small images", async () => {
    const out = await createPublicDerivative(await make(800, 600, "webp"));
    expect([out.width, out.height]).toEqual([800, 600]);
  });

  it("strips EXIF metadata (e.g. GPS) from public copies", async () => {
    const withExif = await sharp(await make(300, 200, "jpeg"))
      .withExif({ IFD0: { Copyright: "private-metadata" } })
      .jpeg()
      .toBuffer();
    const out = await createPublicDerivative(withExif);
    expect((await sharp(out.data).metadata()).exif).toBeUndefined();
  });

  it("creates a small private preview", async () => {
    const out = await createPreviewDerivative(await make(4000, 3000, "jpeg"));
    expect(Math.max(out.width, out.height)).toBeLessThanOrEqual(640);
  });
});
