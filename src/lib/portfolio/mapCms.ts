import { CMS_CATEGORIES } from "@/lib/cms/constants";
import type { PublishedImageRow } from "@/lib/cms/types";
import type {
  LightboxImageItem,
  OfficialCategoryKey,
  ProjectGallerySlot,
  ServiceShowcase,
  SteelLorryPhotoStage,
} from "@/types";

export type GallerySlot = ProjectGallerySlot & {
  readonly category: OfficialCategoryKey;
  readonly isFeatured?: boolean;
};

const HOMEPAGE_SHOWCASE_LIMIT = 4;

function isApprovedCategory(value: string): value is OfficialCategoryKey {
  return (CMS_CATEGORIES as readonly string[]).includes(value);
}

function toStage(value: string | null): SteelLorryPhotoStage | undefined {
  return value === "completed" || value === "fabrication" ? value : undefined;
}

/**
 * Maps rows from the public RPC to gallery slots. Defensive: drops anything outside the
 * three approved categories or without valid dimensions / public object path.
 */
export function mapPublishedRows(
  rows: readonly PublishedImageRow[],
  divisions: readonly ServiceShowcase[],
  publicUrlFor: (objectPath: string) => string
): GallerySlot[] {
  const byCategory = new Map(divisions.map((d) => [d.categoryKey, d]));
  const counters = new Map<string, number>();

  return rows
    .filter(
      (row) =>
        isApprovedCategory(row.category) &&
        typeof row.public_storage_path === "string" &&
        row.public_storage_path.startsWith("published/") &&
        row.width > 0 &&
        row.height > 0
    )
    .sort(
      (a, b) =>
        CMS_CATEGORIES.indexOf(a.category as OfficialCategoryKey) -
          CMS_CATEGORIES.indexOf(b.category as OfficialCategoryKey) || a.sort_order - b.sort_order
    )
    .map((row) => {
      const category = row.category as OfficialCategoryKey;
      const division = byCategory.get(category);
      const n = (counters.get(category) ?? 0) + 1;
      counters.set(category, n);
      return {
        id: `cms-${row.id}`,
        slotCode: `${division?.placeholderCodePrefix ?? "IMG"} • ${String(n).padStart(2, "0")}`,
        category,
        categoryLabel: division?.title ?? category,
        schematicType: division?.schematicType,
        stage: toStage(row.project_stage),
        title: row.title,
        summary: row.description ?? division?.shortDescription ?? "",
        imageSrc: publicUrlFor(row.public_storage_path),
        imageAlt: row.alt_text,
        width: row.width,
        height: row.height,
        isFeatured: row.is_featured,
      };
    });
}

function toLightboxItem(slot: GallerySlot): LightboxImageItem {
  return {
    id: `service-${slot.id}`,
    src: slot.imageSrc as string,
    alt: slot.imageAlt,
    width: slot.width ?? 1600,
    height: slot.height ?? 1200,
    categoryLabel: slot.categoryLabel,
    title: slot.title,
    summary: slot.summary,
  };
}

/**
 * Rebuilds the homepage category showcases from CMS photos: featured photos first (in manual
 * order), otherwise the first published photos. Categories without photos keep the
 * "awaiting confirmed photography" schematic — no stock or substitute images.
 */
export function applyPortfolioToDivisions(
  divisions: readonly ServiceShowcase[],
  slots: readonly GallerySlot[]
): ServiceShowcase[] {
  return divisions.map((division) => {
    const photos = slots.filter((s) => s.category === division.categoryKey && s.imageSrc && !s.isPlaceholder);
    const featured = photos.filter((s) => s.isFeatured);
    const showcase = (featured.length > 0 ? featured : photos).slice(0, HOMEPAGE_SHOWCASE_LIMIT);
    if (showcase.length === 0) {
      return { ...division, image: null, featuredPhotos: undefined };
    }
    const lead = showcase[0];
    return {
      ...division,
      image: {
        src: lead.imageSrc as string,
        alt: lead.imageAlt,
        width: lead.width ?? 1600,
        height: lead.height ?? 1200,
        isTemporaryVisual: false,
      },
      featuredPhotos: showcase.map(toLightboxItem),
    };
  });
}
