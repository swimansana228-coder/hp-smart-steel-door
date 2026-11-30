import { officialCategories } from "@/config/categories";
import { projectGallerySlots, unclassifiedLorryPhotographs } from "@/config/projects";
import {
  steelLorryFeaturedPhotos,
  steelLorryGallerySlots,
  steelLorryPhotoManifest,
  steelLorryPhotoSrc,
} from "@/config/steelLorryPhotos";
import type { ProjectStage } from "@/lib/cms/constants";
import type { OfficialCategoryKey } from "@/types";

/**
 * Pure planning logic for importing the existing repository photographs into the CMS.
 * The script (scripts/migrate-existing-project-images.ts) does all IO; this module decides
 * what happens to every file so it can be unit-tested against the real repository.
 */

export interface SourceFile {
  /** Repo-relative path with forward slashes, e.g. "public/images/projects/bathroom-doors/bathroom-door-02.webp". */
  readonly relPath: string;
  readonly sha256: string;
  readonly bytes: number;
  readonly width: number;
  readonly height: number;
}

export type PlanAction = "publish" | "private_draft" | "needs_classification" | "excluded";

export interface PlanEntry {
  readonly sourceKey: string;
  readonly relPath: string;
  readonly action: PlanAction;
  readonly reason: string;
  readonly title: string;
  readonly altText: string;
  readonly description: string | null;
  readonly category: OfficialCategoryKey | null;
  readonly projectStage: ProjectStage | null;
  readonly sortOrder: number;
  readonly isFeatured: boolean;
  readonly privacyReviewRequired: boolean;
  readonly holdReason: string | null;
  readonly sha256: string;
  readonly bytes: number;
  readonly width: number;
  readonly height: number;
  readonly duplicateOf?: string;
}

export interface MigrationPlan {
  readonly entries: readonly PlanEntry[];
  readonly counts: Record<PlanAction, number>;
  readonly perCategory: Record<string, number>;
  readonly unmatched: readonly string[];
}

const PUBLIC_PREFIX = "public";
const HELD_DIR = "asset-sources/steel-lorry-bodies/private/held/";
const PLATE_ORIGINALS_RE = /^asset-sources\/[^/]+\/private\/plate-originals\//;

export const MIGRATION_SOURCE_ROOTS = ["public/images/projects", "asset-sources"] as const;

function pad(n: number): string {
  return String(n).padStart(3, "0");
}

interface Template {
  action: Exclude<PlanAction, "excluded">;
  reason: string;
  title: string;
  altText: string;
  description: string | null;
  category: OfficialCategoryKey | null;
  projectStage: ProjectStage | null;
  sortOrder: number;
  isFeatured: boolean;
  privacyReviewRequired: boolean;
  holdReason: string | null;
}

/** Builds the lookup from repository path → intended CMS record, using the existing metadata. */
export function buildTemplates(): Map<string, Template> {
  const templates = new Map<string, Template>();

  // 1. Steel Lorry Bodies — the confirmed public portfolio, in its current display order.
  const featuredSrc = new Set(steelLorryFeaturedPhotos.map((p) => p.src));
  steelLorryGallerySlots.forEach((slot, index) => {
    if (!slot.imageSrc) return;
    templates.set(`${PUBLIC_PREFIX}${slot.imageSrc}`, {
      action: "publish",
      reason: slot.imageSrc.includes("-plate-redacted")
        ? "Confirmed Steel Lorry Bodies photo (registration plate redacted copy)"
        : "Confirmed Steel Lorry Bodies photo (currently published)",
      title: slot.title,
      altText: slot.imageAlt,
      description: slot.summary || null,
      category: "steel-lorry-bodies",
      projectStage: slot.stage ?? null,
      sortOrder: (index + 1) * 10,
      isFeatured: featuredSrc.has(slot.imageSrc),
      privacyReviewRequired: false,
      holdReason: null,
    });
  });

  // 2. Held-back steel photos (private archive) → private drafts with a privacy-review hold.
  const publishedCount = steelLorryGallerySlots.length;
  steelLorryPhotoManifest
    .filter((p) => !p.publish)
    .forEach((p, index) => {
      templates.set(`${HELD_DIR}steel-lorry-${pad(p.n)}.webp`, {
        action: "private_draft",
        reason: "Held-back photo — imported privately, not published",
        title: p.title,
        altText: `${p.title} — steel lorry body work by H.P. Smart Steel Door`,
        description: null,
        category: "steel-lorry-bodies",
        projectStage: p.stage,
        sortOrder: (publishedCount + index + 1) * 10,
        isFeatured: false,
        privacyReviewRequired: true,
        holdReason: p.holdReason ?? "Held back pending owner confirmation",
      });
    });

  // 3. Bathroom Doors — confirmed public photos in their current order.
  const bathroom = officialCategories.find((c) => c.categoryKey === "bathroom-doors");
  const bathroomFeatured = new Set((bathroom?.featuredPhotos ?? []).map((p) => p.src));
  projectGallerySlots
    .filter((s) => s.category === "bathroom-doors" && s.imageSrc && !s.isPlaceholder)
    .forEach((slot, index) => {
      templates.set(`${PUBLIC_PREFIX}${slot.imageSrc}`, {
        action: "publish",
        reason: "Confirmed Bathroom Doors photo (currently published)",
        title: slot.title,
        altText: slot.imageAlt,
        description: slot.summary || null,
        category: "bathroom-doors",
        projectStage: "completed",
        sortOrder: (index + 1) * 10,
        isFeatured: bathroomFeatured.has(slot.imageSrc as string),
        privacyReviewRequired: false,
        holdReason: null,
      });
    });

  // 4. Unclassified lorry photos → internal Needs Classification queue (never guessed, never public).
  unclassifiedLorryPhotographs.forEach((slot, index) => {
    if (!slot.imageSrc) return;
    templates.set(`${PUBLIC_PREFIX}${slot.imageSrc}`, {
      action: "needs_classification",
      reason: "Steel vs aluminium not confirmed — Needs Classification queue",
      title: slot.title,
      altText: slot.imageAlt,
      description: slot.summary || null,
      category: null,
      projectStage: null,
      sortOrder: (index + 1) * 10,
      isFeatured: false,
      privacyReviewRequired: false,
      holdReason: null,
    });
  });

  return templates;
}

export function buildMigrationPlan(files: readonly SourceFile[]): MigrationPlan {
  const templates = buildTemplates();
  const seenHashes = new Map<string, string>();
  const unmatched: string[] = [];
  const entries: PlanEntry[] = [];

  const sorted = [...files].sort((a, b) => a.relPath.localeCompare(b.relPath));
  for (const file of sorted) {
    const base = {
      sourceKey: `static:${file.relPath}`,
      relPath: file.relPath,
      sha256: file.sha256,
      bytes: file.bytes,
      width: file.width,
      height: file.height,
    };
    const excluded = (reason: string, duplicateOf?: string): PlanEntry => ({
      ...base,
      action: "excluded",
      reason,
      title: file.relPath.split("/").pop() ?? file.relPath,
      altText: "",
      description: null,
      category: null,
      projectStage: null,
      sortOrder: 0,
      isFeatured: false,
      privacyReviewRequired: true,
      holdReason: null,
      duplicateOf,
    });

    if (PLATE_ORIGINALS_RE.test(file.relPath)) {
      entries.push(excluded("Unredacted registration-plate original — never imported"));
      continue;
    }
    const template = templates.get(file.relPath);
    if (!template) {
      unmatched.push(file.relPath);
      entries.push(excluded("No confirmed metadata for this file — not imported"));
      continue;
    }
    const firstWithHash = seenHashes.get(file.sha256);
    if (firstWithHash) {
      entries.push(excluded("Duplicate content (identical SHA-256)", firstWithHash));
      continue;
    }
    seenHashes.set(file.sha256, file.relPath);
    entries.push({ ...base, ...template });
  }

  const counts: Record<PlanAction, number> = { publish: 0, private_draft: 0, needs_classification: 0, excluded: 0 };
  const perCategory: Record<string, number> = {};
  for (const e of entries) {
    counts[e.action] += 1;
    if (e.action !== "excluded") {
      const key = e.category ?? "needs-classification";
      perCategory[key] = (perCategory[key] ?? 0) + 1;
    }
  }
  return { entries, counts, perCategory, unmatched };
}

/** Steel photos expected by the current static site (used by tests and verification). */
export function expectedPublicSteelPaths(): string[] {
  return steelLorryPhotoManifest.filter((p) => p.publish).map((p) => `${PUBLIC_PREFIX}${steelLorryPhotoSrc(p.n)}`);
}
