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
 * ("Steel Lorry Bodies", "Aluminium Lorry Bodies", "Bathroom Doors", "Room Doors & Windows")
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
 * - Lorry-body photographs (`/images/projects/lorry-bodies/01..17`): Material (steel vs aluminium)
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
    slotCode: "SLB • 01",
    category: "steel-lorry-bodies",
    categoryLabel: "Steel Lorry Bodies",
    schematicType: "steel-lorry",
    title: "Steel Lorry Bodies Portfolio",
    summary:
      "Prepared for confirmed H.P. Smart Steel Door steel lorry-body photographs once material classification is verified.",
    imageSrc: null,
    imageAlt: "Steel lorry bodies manufactured by H.P. Smart Steel Door",
    isPlaceholder: true,
  },

  // ============================================================================
  // 2. ALUMINIUM LORRY BODIES — PLACEHOLDER UNTIL SPECIFIC PHOTOS ARE CONFIRMED ALUMINIUM
  // ============================================================================
  {
    id: "placeholder-aluminium-lorry-01",
    slotCode: "ALB • 01",
    category: "aluminium-lorry-bodies",
    categoryLabel: "Aluminium Lorry Bodies",
    schematicType: "aluminium-lorry",
    title: "Aluminium Lorry Bodies Portfolio",
    summary:
      "Prepared for confirmed H.P. Smart Steel Door aluminium lorry-body photographs once material classification is verified.",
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

  // ============================================================================
  // 4. ROOM DOORS & WINDOWS — PLACEHOLDER UNTIL COMPANY PHOTOGRAPHS ARE SUPPLIED
  // ============================================================================
  {
    id: "placeholder-room-doors-windows-01",
    slotCode: "RDW • 01",
    category: "room-doors-windows",
    categoryLabel: "Room Doors & Windows",
    schematicType: "room-doors-windows",
    title: "Room Doors & Windows Portfolio",
    summary:
      "Prepared for official H.P. Smart Steel Door photographs of manufactured room doors and windows.",
    imageSrc: null,
    imageAlt: "Room doors and windows manufactured by H.P. Smart Steel Door",
    isPlaceholder: true,
  },
];

/**
 * UNCLASSIFIED REAL COMPANY LORRY-BODY & WORKSHOP PHOTOGRAPHS (`category: null`).
 *
 * All 17 files in `/public/images/projects/lorry-bodies/` are preserved here with
 * neutral, material-agnostic descriptions (no guessing between steel and aluminium).
 * Once confirmed by the client, set `category` to `"steel-lorry-bodies"` or
 * `"aluminium-lorry-bodies"` and move into `categoryGalleryCatalog` (or change `category` right here—
 * any entry with a non-null official `category` is automatically included in the live gallery!).
 */
export const unclassifiedLorryPhotographs: readonly ProjectGallerySlot[] = [
  {
    id: "lorry-photo-01",
    slotCode: "UNCONFIRMED • 01",
    category: null,
    categoryLabel: "Unclassified",
    title: "Formed Side Rail, Hinge & Latch Detail",
    summary:
      "Close-up view of fabricated lorry-body side rails, hinges, and locking latch hardware.",
    imageSrc: "/images/projects/lorry-bodies/01-red-fabricated-body-detail.webp",
    imageAlt:
      "Close-up detail of primed lorry-body side rail, hinges, and latch hardware by H.P. Smart Steel Door",
    width: 1200,
    height: 1600,
  },
  {
    id: "lorry-photo-02",
    slotCode: "UNCONFIRMED • 02",
    category: null,
    categoryLabel: "Unclassified",
    title: "In-Workshop Underframe & Bracket Assembly",
    summary:
      "Technicians fabricating lorry-body underframes and chassis mounting brackets inside the workshop.",
    imageSrc: "/images/projects/lorry-bodies/02-red-body-assemblies.webp",
    imageAlt:
      "Technicians working on lorry-body underframes and mounting brackets inside the H.P. Smart Steel Door workshop",
    width: 1086,
    height: 1448,
  },
  {
    id: "lorry-photo-03",
    slotCode: "UNCONFIRMED • 03",
    category: null,
    categoryLabel: "Unclassified",
    title: "Custom Lorry Cargo Body Assemblies",
    summary:
      "Finished primed lorry cargo bodies with corrugated flooring and chassis mounting brackets.",
    imageSrc: "/images/projects/lorry-bodies/03-red-fabricated-structures.webp",
    imageAlt:
      "Lineup of finished red-primed lorry cargo bodies manufactured by H.P. Smart Steel Door",
    width: 1448,
    height: 1086,
  },
  {
    id: "lorry-photo-04",
    slotCode: "UNCONFIRMED • 04",
    category: null,
    categoryLabel: "Unclassified",
    title: "Finished White Lorry Body & Tailgate Detail",
    summary:
      "Completed white-finished lorry body showing tailgate panelling, latch pin, and rear bar.",
    imageSrc: "/images/projects/lorry-bodies/04-white-lorry-body.webp",
    imageAlt:
      "Rear-side detail of a finished white lorry body manufactured by H.P. Smart Steel Door",
    width: 1200,
    height: 1600,
  },
  {
    id: "lorry-photo-05",
    slotCode: "UNCONFIRMED • 05",
    category: null,
    categoryLabel: "Unclassified",
    title: "Mounted White Drop-Side Lorry Body",
    summary:
      "Custom white drop-side cargo body with front headboard rack mounted onto a commercial chassis.",
    imageSrc: "/images/projects/lorry-bodies/05-white-body-frame-assembly.webp",
    imageAlt:
      "White drop-side lorry body with cab-protection rack mounted onto a commercial vehicle chassis",
    width: 1600,
    height: 1200,
  },
  {
    id: "lorry-photo-06",
    slotCode: "UNCONFIRMED • 06",
    category: null,
    categoryLabel: "Unclassified",
    title: "Corrugated Floor Cargo Body Structures",
    summary:
      "Primed lorry-body decks and side structures built with corrugated flooring and perimeter framing.",
    imageSrc: "/images/projects/lorry-bodies/06-red-enclosed-body-panels.webp",
    imageAlt:
      "Primed corrugated lorry-body structures manufactured by H.P. Smart Steel Door",
    width: 1600,
    height: 1200,
  },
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
    id: "lorry-photo-08",
    slotCode: "UNCONFIRMED • 08",
    category: null,
    categoryLabel: "Unclassified",
    title: "Fitted Cargo Body & Cab Guard",
    summary:
      "Vehicle-mounted cargo body featuring formed side panels, cab-protection grille, and tailgate latches.",
    imageSrc: "/images/projects/lorry-bodies/08-red-cargo-body.webp",
    imageAlt:
      "Primed cargo body with cab-protection grille and tailgate latches mounted on a vehicle",
    width: 1200,
    height: 1600,
  },
  {
    id: "lorry-photo-09",
    slotCode: "UNCONFIRMED • 09",
    category: null,
    categoryLabel: "Unclassified",
    title: "Workshop Forming & Shearing Machinery",
    summary:
      "Press-brake and shearing equipment inside the H.P. Smart Steel Door fabrication area.",
    imageSrc: "/images/projects/lorry-bodies/09-workshop-fabrication-area.webp",
    imageAlt:
      "Sheet-metal press-brake and shearing machinery inside the H.P. Smart Steel Door workshop",
    width: 1600,
    height: 1200,
  },
  {
    id: "lorry-photo-10",
    slotCode: "UNCONFIRMED • 10",
    category: null,
    categoryLabel: "Unclassified",
    title: "Enclosed Body Modules in Workshop",
    summary:
      "Fabricated lorry-body modules assembled and staged inside the workshop prior to finishing.",
    imageSrc: "/images/projects/lorry-bodies/10-white-steel-body-frames.webp",
    imageAlt:
      "Fabricated lorry-body modules staged inside the H.P. Smart Steel Door workshop",
    width: 1600,
    height: 1200,
  },
  {
    id: "lorry-photo-11",
    slotCode: "UNCONFIRMED • 11",
    category: null,
    categoryLabel: "Unclassified",
    title: "Multi-Unit Lorry Body Production",
    summary:
      "Completed primed lorry-body structures featuring reinforced cross-members and side panelling.",
    imageSrc: "/images/projects/lorry-bodies/11-red-enclosed-steel-body.webp",
    imageAlt:
      "Multiple primed lorry-body structures staged at H.P. Smart Steel Door",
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
    id: "lorry-photo-13",
    slotCode: "UNCONFIRMED • 13",
    category: null,
    categoryLabel: "Unclassified",
    title: "Vehicle-Mounted Cargo Body with Canopy Frame",
    summary:
      "Completed drop-side cargo body with overhead canopy framing fitted onto a commercial vehicle.",
    imageSrc: "/images/projects/lorry-bodies/13-red-body-on-vehicle.webp",
    imageAlt:
      "Completed drop-side cargo body with canopy frame mounted on a commercial vehicle",
    width: 1600,
    height: 1200,
  },
  {
    id: "lorry-photo-14",
    slotCode: "UNCONFIRMED • 14",
    category: null,
    categoryLabel: "Unclassified",
    title: "Hinge & Panel Cutout Fabrication Detail",
    summary:
      "In-shop metalwork detail showing heavy-duty hinges and channel joinery prior to painting.",
    imageSrc: "/images/projects/lorry-bodies/14-white-panel-hardware-detail.webp",
    imageAlt:
      "Unpainted hinge and panel cutout fabrication detail on a lorry-body section",
    width: 1200,
    height: 1600,
  },
  {
    id: "lorry-photo-15",
    slotCode: "UNCONFIRMED • 15",
    category: null,
    categoryLabel: "Unclassified",
    title: "Primed Lorry Body Units Ready for Mounting",
    summary:
      "Finished primed lorry-body assemblies staged and ready for commercial chassis installation.",
    imageSrc: "/images/projects/lorry-bodies/15-red-body-panels.webp",
    imageAlt:
      "Upright primed lorry-body assemblies ready for vehicle chassis mounting",
    width: 1200,
    height: 1600,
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
  {
    id: "lorry-photo-17",
    slotCode: "UNCONFIRMED • 17",
    category: null,
    categoryLabel: "Unclassified",
    title: "Formed Side-Panel & Hinge Detail",
    summary:
      "Formed drop-side panel profile and hinge hardware photographed on the workshop floor.",
    imageSrc: "/images/projects/lorry-bodies/17-metal-side-panel-detail.webp",
    imageAlt:
      "Formed drop-side lorry panel profile and hinge hardware inside the fabrication workshop",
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
