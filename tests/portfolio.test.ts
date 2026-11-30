import { describe, expect, it } from "vitest";
import { officialCategories } from "@/config/categories";
import type { PublishedImageRow } from "@/lib/cms/types";
import { applyPortfolioToDivisions, mapPublishedRows } from "@/lib/portfolio/mapCms";
import { isPublicAdminPath } from "@/lib/cms/routes";
import { readFile } from "node:fs/promises";
import path from "node:path";

const row = (over: Partial<PublishedImageRow>): PublishedImageRow => ({
  id: "00000000-0000-4000-8000-000000000001",
  title: "Steel body",
  description: null,
  alt_text: "Steel body alt",
  category: "steel-lorry-bodies",
  project_stage: "completed",
  public_storage_path: "published/a.webp",
  width: 1600,
  height: 1200,
  sort_order: 10,
  is_featured: false,
  published_at: "2026-01-01T00:00:00Z",
  ...over,
});

const url = (p: string) => `https://example.supabase.co/storage/v1/object/public/project-media-public/${p}`;

describe("public gallery mapping", () => {
  it("only exposes approved categories with valid public objects", () => {
    const slots = mapPublishedRows(
      [
        row({}),
        row({ id: "x2", category: "room-doors-windows" }),
        row({ id: "x3", public_storage_path: "originals/secret.jpg" }),
        row({ id: "x4", width: 0 }),
      ],
      officialCategories,
      url
    );
    expect(slots).toHaveLength(1);
    expect(slots[0].imageSrc).toContain("/project-media-public/published/");
  });

  it("never carries private metadata into the public slot", () => {
    const [slot] = mapPublishedRows([row({})], officialCategories, url);
    const json = JSON.stringify(slot);
    expect(json).not.toMatch(/original_filename|private_storage_path|created_by|hold_reason/);
  });

  it("keeps manual order and true dimensions", () => {
    const slots = mapPublishedRows(
      [row({ id: "b", sort_order: 20, width: 1200, height: 1600 }), row({ id: "a", sort_order: 10 })],
      officialCategories,
      url
    );
    expect(slots.map((s) => s.id)).toEqual(["cms-a", "cms-b"]);
    expect([slots[1].width, slots[1].height]).toEqual([1200, 1600]);
  });

  it("uses featured photos for the homepage and leaves empty categories without substitutes", () => {
    const slots = mapPublishedRows(
      [row({ id: "a" }), row({ id: "b", is_featured: true, sort_order: 20 })],
      officialCategories,
      url
    );
    const divisions = applyPortfolioToDivisions(officialCategories, slots);
    const steel = divisions.find((d) => d.categoryKey === "steel-lorry-bodies")!;
    const aluminium = divisions.find((d) => d.categoryKey === "aluminium-lorry-bodies")!;
    expect(steel.featuredPhotos?.map((p) => p.id)).toEqual(["service-cms-b"]);
    expect(aluminium.image).toBeNull();
    expect(aluminium.featuredPhotos).toBeUndefined();
  });
});

describe("admin access surface", () => {
  it("only login, password recovery and email-link handling are public", () => {
    expect(isPublicAdminPath("/admin/login")).toBe(true);
    expect(isPublicAdminPath("/admin/forgot-password")).toBe(true);
    expect(isPublicAdminPath("/admin/auth/confirm")).toBe(true);
    expect(isPublicAdminPath("/admin/auth/callback")).toBe(true);
    for (const p of ["/admin", "/admin/media", "/admin/team", "/admin/trash", "/admin/activity", "/admin/settings", "/admin/api/export", "/admin/reset-password", "/admin/loginx"]) {
      expect(isPublicAdminPath(p)).toBe(false);
    }
  });

  it("no public sign-up exists anywhere in the application code", async () => {
    const files = ["src/app/admin/actions/auth.ts", "src/app/admin/actions/team.ts", "src/components/admin/AuthForms.tsx"];
    for (const f of files) {
      const text = await readFile(path.resolve(__dirname, "..", f), "utf8");
      expect(text).not.toMatch(/auth\.signUp\(|signInAnonymously\(/);
    }
  });

  it("the service-role key is never exposed through a NEXT_PUBLIC variable", async () => {
    const env = await readFile(path.resolve(__dirname, "..", ".env.example"), "utf8");
    expect(env).not.toMatch(/NEXT_PUBLIC_[A-Z_]*(SERVICE|SECRET)/);
  });
});
