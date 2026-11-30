import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { inspectImage, sha256Hex } from "@/lib/cms/imageProcessing";
import {
  buildMigrationPlan,
  expectedPublicSteelPaths,
  MIGRATION_SOURCE_ROOTS,
  type MigrationPlan,
  type SourceFile,
} from "@/lib/cms/migrationPlan";

const ROOT = path.resolve(__dirname, "..");

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries: import("node:fs").Dirent[] = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "backups") out.push(...(await walk(full)));
    } else if (/\.(webp|png|jpe?g)$/i.test(e.name)) out.push(full);
  }
  return out;
}

const files: SourceFile[] = [];
// After the CMS cut-over the static portfolio is moved out of public/; these checks then no longer apply.
const staticPortfolioPresent = existsSync(path.join(ROOT, "public/images/projects/steel-lorry-bodies/steel-lorry-031.webp"));
let plan: MigrationPlan;

beforeAll(async () => {
  for (const root of MIGRATION_SOURCE_ROOTS) {
    for (const full of await walk(path.join(ROOT, root))) {
      const data = await readFile(full);
      const info = await inspectImage(data);
      if (!info.ok) throw new Error(full);
      files.push({
        relPath: path.relative(ROOT, full).split(path.sep).join("/"),
        sha256: sha256Hex(data),
        bytes: data.length,
        width: info.width,
        height: info.height,
      });
    }
  }
  plan = buildMigrationPlan(files);
});

describe("migration plan against the real repository", () => {
  it("accounts for every source photograph exactly once", () => {
    expect(plan.entries).toHaveLength(files.length);
    expect(new Set(plan.entries.map((e) => e.relPath)).size).toBe(files.length);
    expect(plan.unmatched).toEqual([]);
  });

  it("imports every currently published public photo for publication", () => {
    const publishPaths = new Set(plan.entries.filter((e) => e.action === "publish").map((e) => e.relPath));
    for (const p of expectedPublicSteelPaths()) {
      if (files.some((f) => f.relPath === p)) expect(publishPaths.has(p)).toBe(true);
    }
    expect([...publishPaths].filter((p) => p.includes("/bathroom-doors/")).length).toBe(
      files.filter((f) => f.relPath.includes("public/images/projects/bathroom-doors/")).length
    );
  });

  it("never imports unredacted registration-plate originals", () => {
    const plateOriginals = plan.entries.filter((e) => e.relPath.includes("/plate-originals/"));
    expect(plateOriginals.every((e) => e.action === "excluded")).toBe(true);
    expect(plan.entries.filter((e) => e.action === "publish").every((e) => !e.relPath.includes("/private/"))).toBe(true);
  });

  it("keeps held-back photos private, as drafts, behind a privacy hold", () => {
    const held = plan.entries.filter((e) => e.relPath.includes("/private/held/"));
    expect(held.length).toBeGreaterThan(0);
    expect(held.every((e) => e.action === "private_draft" && e.privacyReviewRequired)).toBe(true);
  });

  it.skipIf(!staticPortfolioPresent)("routes unclassified lorry photos to Needs Classification without guessing", () => {
    const unclassified = plan.entries.filter((e) => e.relPath.includes("/projects/lorry-bodies/"));
    expect(unclassified.length).toBeGreaterThan(0);
    expect(unclassified.every((e) => e.action === "needs_classification" && e.category === null)).toBe(true);
  });

  it("does not invent Aluminium Lorry Bodies photographs", () => {
    expect(plan.entries.some((e) => e.category === "aluminium-lorry-bodies")).toBe(false);
  });

  it("has no duplicate content among imported items", () => {
    const imported = plan.entries.filter((e) => e.action !== "excluded");
    expect(new Set(imported.map((e) => e.sha256)).size).toBe(imported.length);
  });

  it.skipIf(!staticPortfolioPresent)("preserves metadata: titles, alt text, dimensions, order and featured picks", () => {
    const imported = plan.entries.filter((e) => e.action !== "excluded");
    expect(imported.every((e) => e.title.length > 0 && e.altText.length > 0 && e.width > 0 && e.height > 0)).toBe(true);
    const featuredSteel = imported.filter((e) => e.category === "steel-lorry-bodies" && e.isFeatured);
    expect(featuredSteel.length).toBe(4);
    expect(featuredSteel.every((e) => !e.relPath.includes("plate-redacted"))).toBe(true);
    const steelOrders = imported.filter((e) => e.category === "steel-lorry-bodies").map((e) => e.sortOrder);
    expect(new Set(steelOrders).size).toBe(steelOrders.length);
  });

  it("is deterministic: re-planning yields identical source keys (idempotent re-runs)", () => {
    const again = buildMigrationPlan([...files].reverse());
    expect(again.entries.map((e) => `${e.sourceKey}:${e.action}`)).toEqual(plan.entries.map((e) => `${e.sourceKey}:${e.action}`));
  });

  it("marks an exact duplicate file as excluded", () => {
    const steel = files.find((f) => f.relPath.endsWith("steel-lorry-031.webp"))!;
    const dup = { ...steel, relPath: "public/images/projects/steel-lorry-bodies/steel-lorry-031-copy.webp" };
    const withDup = buildMigrationPlan([...files, dup]);
    const entry = withDup.entries.find((e) => e.relPath === dup.relPath)!;
    expect(entry.action).toBe("excluded");
  });
});
