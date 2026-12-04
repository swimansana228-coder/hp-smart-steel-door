import { officialCategories } from "@/config/categories";
import { steelLorryGallerySlots } from "@/config/steelLorryPhotos";
import type {
  OfficialCategoryKey,
  ProjectFilterKey,
  ProjectGallerySlot,
} from "@/types";

export interface ProjectCategoryOption {
  readonly key: ProjectFilterKey;
  readonly label: string;
}

/**
 * Dynamically derived from `officialCategories` so all official categories
 * ("Steel Lorry Bodies", "Aluminium Lorry Bodies", "Bathroom Doors")
 * are displayed consistently and future additions update filters automatically.
 */
export const projectCategories: readonly ProjectCategoryOption[] = [
  { key: "all", label: "All" },
  ...officialCategories.map((category) => ({
    key: category.categoryKey,
    label: category.title,
  })),
];

/**
 * Confirmed & placeholder gallery entries for the official categories.
 *
 * IMPORTANT CLASSIFICATION RULE:
 * - Bathroom Doors (`bathroom-door-01`, `02`, `03`, `05`): 100% confirmed -> `"bathroom-doors"`.
 * - Lorry-body photographs (`/images/projects/lorry-bodies/07, 12, 16`): Material (steel vs aluminium)
 *   is NOT guessed from visual appearance. They are kept in `unclassifiedLorryPhotographs` (`category: null`)
 *   below until confirmed, and moving an item's `category` to `"steel-lorry-bodies"` or
 *   `"aluminium-lorry-bodies"` automatically replaces that category's placeholder in the gallery.
 */
const categoryGalleryCatalog: readonly ProjectGallerySlot[] = [
  // ============================================================================
  // 1. STEEL LORRY BODIES — confirmed company photographs live in
  //    `src/config/steelLorryPhotos.ts`; this placeholder auto-hides while any are published.
  // ============================================================================
  {
    id: "placeholder-steel-lorry-01",
    slotCode: "SLB-01",
    category: "steel-lorry-bodies",
    categoryLabel: "Steel Lorry Bodies",
    schematicType: "steel-lorry",
    title: "Steel Lorry Bodies",
    summary:
      "Custom steel cargo bodies fabricated in-house. Contact our workshop directly for recent build examples.",
    imageSrc: null,
    imageAlt: "Steel lorry bodies manufactured by H.P. Smart Steel Door",
    isPlaceholder: true,
  },

  // ============================================================================
  // 2. ALUMINIUM LORRY BODIES — PLACEHOLDER UNTIL SPECIFIC PHOTOS ARE CONFIRMED ALUMINIUM
  // ============================================================================
  {
    id: "placeholder-aluminium-lorry-01",
    slotCode: "ALB-01",
    category: "aluminium-lorry-bodies",
    categoryLabel: "Aluminium Lorry Bodies",
    schematicType: "aluminium-lorry",
    title: "Aluminium Lorry Bodies",
    summary:
      "Custom enclosed and commercial aluminium lorry bodies built to your vehicle chassis. Project photographs are being added — contact our workshop for current build details.",
    imageSrc: null,
    imageAlt: "Aluminium lorry bodies manufactured by H.P. Smart Steel Door",
    isPlaceholder: true,
  },

  // ============================================================================
  // 3. BATHROOM DOORS — CONFIRMED REAL COMPANY PHOTOGRAPHS (4 PHOTOS)
  // ============================================================================
  {
    id: "bathroom-door-02",
    slotCode: "BTD • 01",
    category: "bathroom-doors",
    categoryLabel: "Bathroom Doors",
    schematicType: "bathroom-door",
    title: "Bathroom Door — Zen Stone & Water Design",
    summary:
      "Custom-framed bathroom door manufactured by H.P. Smart Steel Door featuring a scenic zen water upper panel and dark lower panel.",
    imageSrc: "/images/projects/bathroom-doors/bathroom-door-02.webp",
    imageAlt:
      "Bathroom door manufactured by H.P. Smart Steel Door featuring a zen stone and bamboo water upper panel",
    width: 1200,
    height: 1600,
  },
  {
    id: "bathroom-door-03",
    slotCode: "BTD • 02",
    category: "bathroom-doors",
    categoryLabel: "Bathroom Doors",
    schematicType: "bathroom-door",
    title: "Bathroom Door — Koi & Lotus Design",
    summary:
      "Framed bathroom door manufactured by H.P. Smart Steel Door combining an illustrated koi and lotus upper panel with a dark lower panel.",
    imageSrc: "/images/projects/bathroom-doors/bathroom-door-03.webp",
    imageAlt:
      "Bathroom door manufactured by H.P. Smart Steel Door featuring a decorative koi fish and lotus blossom upper panel",
    width: 1200,
    height: 1600,
  },
  {
    id: "bathroom-door-01",
    slotCode: "BTD • 03",
    category: "bathroom-doors",
    categoryLabel: "Bathroom Doors",
    schematicType: "bathroom-door",
    title: "Bathroom Door — Forest Waterfall Design",
    summary:
      "Full-height framed bathroom door manufactured by H.P. Smart Steel Door with a scenic forest waterfall upper panel and dark lower panel.",
    imageSrc: "/images/projects/bathroom-doors/bathroom-door-01.webp",
    imageAlt:
      "Bathroom door manufactured by H.P. Smart Steel Door featuring a scenic forest waterfall upper panel",
    width: 920,
    height: 1600,
  },
  {
    id: "bathroom-door-05",
    slotCode: "BTD • 04",
    category: "bathroom-doors",
    categoryLabel: "Bathroom Doors",
    schematicType: "bathroom-door",
    title: "Bathroom Door — Eagle & Pine Design",
    summary:
      "Framed bathroom door manufactured by H.P. Smart Steel Door featuring a scenic eagle upper artwork panel and matching dark lower panel.",
    imageSrc: "/images/projects/bathroom-doors/bathroom-door-05.webp",
    imageAlt:
      "Bathroom door manufactured by H.P. Smart Steel Door featuring an eagle perched on a pine branch upper panel",
    width: 1200,
    height: 1600,
  },

];

/**
 * UNCLASSIFIED REAL COMPANY LORRY-BODY & WORKSHOP PHOTOGRAPHS (`category: null`).
 *
 * The 3 remaining files in `/public/images/projects/lorry-bodies/` (07, 12, 16) are kept here with
 * neutral, material-agnostic descriptions (no guessing between steel and aluminium). 13 others were
 * duplicates of the confirmed Steel Lorry Bodies set and were removed; 13 (readable registration plate)
 * is held in the git-ignored archive `asset-sources/lorry-bodies/private/plate-originals/`.
 * Once confirmed by the client, set `category` to `"steel-lorry-bodies"` or
 * `"aluminium-lorry-bodies"` and move into `categoryGalleryCatalog` (or change `category` right here—
 * any entry with a non-null official `category` is automatically included in the live gallery!).
 */
export const unclassifiedLorryPhotographs: readonly ProjectGallerySlot[] = [
  {
    id: "lorry-photo-07",
    slotCode: "UNCONFIRMED • 07",
    category: null,
    categoryLabel: "Unclassified",
    title: "Workshop Body Structure Staging",
    summary:
      "Lorry-body frame structures and subframes staged inside the workshop during fabrication.",
    imageSrc: "/images/projects/lorry-bodies/07-white-body-structures-workshop.webp",
    imageAlt:
      "Lorry-body structures staged inside the H.P. Smart Steel Door workshop",
    width: 1600,
    height: 1200,
  },
  {
    id: "lorry-photo-12",
    slotCode: "UNCONFIRMED • 12",
    category: null,
    categoryLabel: "Unclassified",
    title: "Main Workshop Production Aisle",
    summary:
      "Active cutting, grinding, and assembly operations inside the main workshop floor.",
    imageSrc: "/images/projects/lorry-bodies/12-workshop-interior.webp",
    imageAlt:
      "Main workshop aisle at H.P. Smart Steel Door with profile racks and active fabrication work",
    width: 1600,
    height: 1200,
  },
  {
    id: "lorry-photo-16",
    slotCode: "UNCONFIRMED • 16",
    category: null,
    categoryLabel: "Unclassified",
    title: "Corrugated Deck & Outrigger Sub-Assembly",
    summary:
      "In-progress lorry-body floor module showing corrugated sheeting and chassis outrigger brackets.",
    imageSrc: "/images/projects/lorry-bodies/16-white-fabricated-body-modules.webp",
    imageAlt:
      "Unpainted corrugated lorry-body deck module with outrigger brackets inside the workshop",
    width: 1200,
    height: 1600,
  },
];

/**
 * Active public gallery slots across the official categories.
 * Automatically includes any confirmed items (`category !== null`) and hides a category's
 * placeholder card as soon as at least one confirmed real photograph exists in that category.
 */
const allCandidateSlots: readonly ProjectGallerySlot[] = [
  ...categoryGalleryCatalog,
  ...steelLorryGallerySlots,
  ...unclassifiedLorryPhotographs,
];

/** Category placeholder cards (used by the CMS-driven gallery for categories with no published photos). */
export const categoryPlaceholderSlots = categoryGalleryCatalog.filter(
  (slot): slot is ProjectGallerySlot & { readonly category: OfficialCategoryKey } =>
    Boolean(slot.isPlaceholder) && slot.category !== null
);

export const projectGallerySlots: readonly (ProjectGallerySlot & {
  readonly category: OfficialCategoryKey;
})[] = allCandidateSlots
  .filter(
    (slot): slot is ProjectGallerySlot & { readonly category: OfficialCategoryKey } =>
      slot.category !== null
  )
  .filter((slot, _idx, confirmedList) => {
    if (!slot.isPlaceholder) return true;
    const hasConfirmedPhotoInCategory = confirmedList.some(
      (other) => other.category === slot.category && !other.isPlaceholder && Boolean(other.imageSrc)
    );
    return !hasConfirmedPhotoInCategory;
  });
