import { describe, expect, it } from "vitest";
import { CMS_CATEGORIES, MAX_UPLOAD_BYTES } from "@/lib/cms/constants";
import { officialCategories } from "@/config/categories";
import { parseIncomingPath } from "@/lib/cms/storagePaths";
import {
  cleanText,
  parseCategoryInput,
  parseEmail,
  safeAdminPath,
  safeFileName,
  sniffImageMime,
  validateUploadDeclaration,
} from "@/lib/cms/validation";

describe("official categories", () => {
  it("there are exactly three public categories and they match the site config", () => {
    expect(CMS_CATEGORIES).toEqual(["steel-lorry-bodies", "aluminium-lorry-bodies", "bathroom-doors"]);
    expect(officialCategories.map((c) => c.categoryKey)).toEqual([...CMS_CATEGORIES]);
  });
  it("the obsolete Room Doors & Windows category is rejected", () => {
    expect(parseCategoryInput("room-doors-windows").ok).toBe(false);
  });
  it("Needs Classification maps to NULL (internal only)", () => {
    expect(parseCategoryInput("needs-classification")).toEqual({ ok: true, value: null });
    expect(parseCategoryInput("")).toEqual({ ok: true, value: null });
  });
});

describe("upload declaration validation", () => {
  const ok = { name: "lorry.jpg", size: 1000, type: "image/jpeg" };
  it("accepts JPEG, PNG and WebP", () => {
    expect(validateUploadDeclaration(ok).ok).toBe(true);
    expect(validateUploadDeclaration({ name: "a.png", size: 5, type: "image/png" }).ok).toBe(true);
    expect(validateUploadDeclaration({ name: "a.webp", size: 5, type: "image/webp" }).ok).toBe(true);
  });
  it("rejects SVG, executables, GIF and mismatched extensions", () => {
    expect(validateUploadDeclaration({ name: "x.svg", size: 5, type: "image/svg+xml" }).ok).toBe(false);
    expect(validateUploadDeclaration({ name: "x.exe", size: 5, type: "application/x-msdownload" }).ok).toBe(false);
    expect(validateUploadDeclaration({ name: "x.gif", size: 5, type: "image/gif" }).ok).toBe(false);
    expect(validateUploadDeclaration({ name: "x.exe", size: 5, type: "image/jpeg" }).ok).toBe(false);
    expect(validateUploadDeclaration({ name: "x.png", size: 5, type: "image/jpeg" }).ok).toBe(false);
  });
  it("enforces the maximum file size", () => {
    expect(validateUploadDeclaration({ ...ok, size: MAX_UPLOAD_BYTES }).ok).toBe(true);
    expect(validateUploadDeclaration({ ...ok, size: MAX_UPLOAD_BYTES + 1 }).ok).toBe(false);
    expect(validateUploadDeclaration({ ...ok, size: 0 }).ok).toBe(false);
  });
});

describe("magic-byte sniffing", () => {
  it("identifies real image signatures", () => {
    expect(sniffImageMime(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(sniffImageMime(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
  });
  it("rejects masquerading content", () => {
    expect(sniffImageMime(new TextEncoder().encode("MZ\x90\x00 executable"))).toBeNull();
    expect(sniffImageMime(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(sniffImageMime(new TextEncoder().encode("GIF89a"))).toBeNull();
    expect(sniffImageMime(new Uint8Array([]))).toBeNull();
  });
});

describe("input hardening", () => {
  it("sanitises file names (no path traversal)", () => {
    expect(safeFileName("../../etc/passwd.jpg")).toBe("passwd.jpg");
    expect(safeFileName("C:\\Users\\x\\My Photo (1).JPG")).toBe("my-photo-1-.jpg".replace("-.jpg", ".jpg"));
    expect(safeFileName("....webp")).toMatch(/^image/);
  });
  it("only allows redirects inside /admin", () => {
    expect(safeAdminPath("/admin/media")).toBe("/admin/media");
    expect(safeAdminPath("https://evil.example")).toBe("/admin");
    expect(safeAdminPath("//evil.example")).toBe("/admin");
    expect(safeAdminPath("/admin\\..\\x")).toBe("/admin");
  });
  it("validates emails and text lengths", () => {
    expect(parseEmail(" Staff@Example.com ").ok).toBe(true);
    expect(parseEmail("not-an-email").ok).toBe(false);
    expect(cleanText("x".repeat(161), { label: "Title", max: 160, required: true }).ok).toBe(false);
    expect(cleanText("  ", { label: "Title", max: 160, required: true }).ok).toBe(false);
    expect(cleanText("ok\u0000", { label: "Title", max: 160 })).toEqual({ ok: true, value: "ok" });
  });
  it("upload tickets cannot be finalised by another staff member (IDOR)", () => {
    const me = "11111111-1111-4111-8111-111111111111";
    const other = "22222222-2222-4222-8222-222222222222";
    const ticket = "33333333-3333-4333-8333-333333333333";
    expect(parseIncomingPath(`incoming/${me}/${ticket}/photo.jpg`, me)).not.toBeNull();
    expect(parseIncomingPath(`incoming/${other}/${ticket}/photo.jpg`, me)).toBeNull();
    expect(parseIncomingPath(`originals/${ticket}.jpg`, me)).toBeNull();
    expect(parseIncomingPath(`incoming/${me}/${ticket}/../../originals/x.jpg`, me)).toBeNull();
  });
});
