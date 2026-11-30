import type {
  LightboxImageItem,
  ProjectGallerySlot,
  SteelLorryPhotoStage,
} from "@/types";

/**
 * STEEL LORRY BODIES — OFFICIAL PHOTOGRAPH MANIFEST
 *
 * 79 real H.P. Smart Steel Door photographs supplied by the company as Steel Lorry Bodies work.
 * Public files: `/public/images/projects/steel-lorry-bodies/steel-lorry-NNN.webp`.
 * Internal source manifest (original filenames): `asset-sources/steel-lorry-bodies/manifest.json`
 * (NOT served by the website).
 *
 * RULES
 * - Titles describe only what is visible. No customer names, dates, locations or specifications.
 * - `stage` keeps completed bodies apart from workshop / fabrication-process photographs.
 * - `publish: false` photographs are NOT in `/public` at all; they live in the git-ignored
 *   archive `asset-sources/steel-lorry-bodies/private/held/` until the owner confirms them.
 * - `PLATE_REDACTED` photographs show customer registration plates. Only plate-redacted copies
 *   (`steel-lorry-NNN-plate-redacted.webp`) are public; originals are in
 *   `asset-sources/steel-lorry-bodies/private/plate-originals/`. Keep them off the homepage.
 * - Array order = public display order (strongest completed bodies first).
 */

const PHOTO_DIR = "/images/projects/steel-lorry-bodies";

type Orientation = "L" | "P"; // L = 1600×1200, P = 1200×1600

interface SteelLorryPhotoEntry {
  readonly n: number;
  readonly o: Orientation;
  readonly stage: SteelLorryPhotoStage;
  readonly title: string;
  readonly publish: boolean;
  readonly holdReason?: string;
}

const completed = (n: number, o: Orientation, title: string): SteelLorryPhotoEntry => ({
  n,
  o,
  stage: "completed",
  title,
  publish: true,
});

const fabrication = (n: number, o: Orientation, title: string): SteelLorryPhotoEntry => ({
  n,
  o,
  stage: "fabrication",
  title,
  publish: true,
});

const held = (n: number, o: Orientation, title: string, holdReason: string): SteelLorryPhotoEntry => ({
  n,
  o,
  stage: "fabrication",
  title,
  publish: false,
  holdReason,
});

export const steelLorryPhotoManifest: readonly SteelLorryPhotoEntry[] = [
  // ── Completed bodies ────────────────────────────────────────────────────────
  completed(31, "L", "Red Body with Checker-Plate Floor & Headboard Rack"),
  completed(30, "L", "White Drop-Side Body on Crane Lorry"),
  completed(13, "L", "Red Cargo Body on Compact Truck"),
  completed(26, "L", "White Body with Slatted Headboard Frame"),
  completed(33, "L", "Checker-Plate Cargo Deck & Headboard Rack"),
  completed(32, "P", "Mounted Red Body — Side Panels & Latches"),
  completed(28, "L", "White Drop-Side Body — Tailgate View"),
  completed(10, "L", "Red Cargo Body Fitment on Pickup"),
  completed(17, "L", "Red Cargo Body — Rear View"),
  completed(35, "P", "Red Body with Headboard Rack — Three-Quarter View"),
  completed(29, "P", "White Body — Tailgate & Hinge Detail"),
  completed(11, "L", "Red Cargo Body on Pickup — Side Profile"),
  completed(14, "L", "Red Cargo Body on Compact Truck — Alternate View"),

  // ── Workshop & fabrication process ──────────────────────────────────────────
  fabrication(36, "L", "Primed Body Floors Laid Out for Fabrication"),
  fabrication(40, "L", "Welding & Grinding a Body Frame"),
  fabrication(73, "L", "Fabricated Drop-Side Body Tub Before Painting"),
  fabrication(52, "L", "Primed Body Panels Staged Under Cover"),
  fabrication(5, "L", "Body Floor Frame with Corrugated Deck"),
  fabrication(27, "L", "Primed Front & Side Panels"),
  fabrication(39, "L", "Primed Underframe with Mounting Brackets"),
  fabrication(76, "L", "Drop-Side Body Tub — Front View"),
  fabrication(3, "L", "Primed Side Panels & Frame Members"),
  fabrication(47, "L", "Press-Brake & Forming Area"),
  fabrication(24, "L", "Primed Enclosed-Body Panels"),
  fabrication(65, "L", "Primed Body Sections in the Workshop"),
  fabrication(1, "L", "Primed Body Floor Assembly"),
  fabrication(56, "L", "Primed Panels Awaiting Assembly"),
  fabrication(45, "L", "Corrugated Body Deck & Side Walls"),
  fabrication(71, "L", "Primed Body Sections Staged"),
  fabrication(9, "L", "Workshop Bay with Body Frames"),
  fabrication(75, "P", "Drop-Side Body Tub — Corner View"),
  fabrication(6, "L", "Body Frame in the Workshop Aisle"),
  fabrication(79, "P", "Drop-Side Body Tub — Front Elevation"),
  fabrication(54, "L", "Primed Enclosed-Body Sections in the Yard"),
  fabrication(63, "P", "Primed Panels Staged Outdoors"),
  fabrication(8, "P", "Body Tub in the Workshop Aisle"),
  fabrication(57, "L", "Enclosed-Body Side Panel with Window Opening"),
  fabrication(59, "P", "Enclosed-Body Panel Frame"),
  fabrication(43, "L", "Primed Underframe — Alternate View"),
  fabrication(60, "P", "Enclosed-Body Wall Assembly"),
  fabrication(21, "P", "Enclosed-Body Panel with Opening"),
  fabrication(7, "L", "Enclosed-Body Panels Staged"),
  fabrication(15, "P", "Enclosed-Body Front Panel Assembly"),
  fabrication(16, "P", "Enclosed-Body Section — Corner View"),
  fabrication(55, "L", "Enclosed-Body Sections in the Workshop"),
  fabrication(19, "P", "Corrugated Panel & Base Detail"),
  fabrication(20, "P", "Corrugated Wall — Corner Detail"),
  fabrication(2, "L", "Primed Body Floor Assembly — Alternate View"),
  fabrication(22, "P", "Enclosed-Body Wall Opening Detail"),
  fabrication(18, "P", "Corrugated Panel Rivet Detail"),
  fabrication(4, "L", "Primed Floor Frames Stacked"),
  fabrication(74, "P", "Enclosed-Body Corner & Hinge Detail"),
  fabrication(23, "P", "Primed Panels Stacked Upright"),
  fabrication(49, "L", "Tailgate Corner & Latch Detail"),
  fabrication(25, "P", "Primed Panels in the Workshop"),
  fabrication(38, "P", "Primed Floor Frames with Mounting Brackets"),
  fabrication(53, "L", "Side Panel Cut-Outs & Hinges"),
  fabrication(34, "P", "Primed Side Panel & Bracket Detail"),
  fabrication(37, "P", "Body Section Under Fabrication"),
  fabrication(50, "L", "Tailgate Corner & Latch — Alternate View"),
  fabrication(42, "P", "Primed Frame Members — Detail"),
  fabrication(44, "P", "Primed Panel Cut-Out Detail"),
  fabrication(46, "P", "Primed Frame Members Stacked"),
  fabrication(48, "P", "Side Rail & Hinge Fabrication"),
  fabrication(51, "P", "Formed Side Panels Stacked"),
  fabrication(58, "P", "Primed Body Sections at the Workshop Entrance"),
  fabrication(62, "P", "Primed Door Panel Detail"),
  fabrication(64, "P", "Primed Panel with Latch Hardware"),
  fabrication(67, "P", "Primed Side Rail Detail"),
  fabrication(68, "P", "Primed Frame Section — Detail"),
  fabrication(69, "P", "Primed Frame & Bracket Detail"),
  fabrication(70, "P", "Panel Hinge & Latch Hardware"),
  fabrication(72, "P", "Unpainted Side Panel with Latch"),
  fabrication(77, "P", "Drop-Side Deck & Side Wall"),
  fabrication(78, "P", "Side Wall Profile — Exterior"),

  // ── Kept in assets, NOT shown publicly until the owner confirms ──────────────
  held(12, "P", "Weighing Scale Display", "Instrument close-up (same scale as 041) — awaiting confirmation"),
  held(41, "P", "Meter / Instrument Close-Up", "Meter/instrument close-up — awaiting owner confirmation"),
  held(61, "P", "Meter / Instrument Close-Up", "Meter/instrument close-up — awaiting owner confirmation"),
  held(66, "P", "Primed Panel (Motion-Blurred)", "Heavy motion blur — below portfolio quality"),
];

export const steelLorryStageLabels: Record<SteelLorryPhotoStage, string> = {
  completed: "Completed Body",
  fabrication: "Workshop & Fabrication",
};

const stageSummaries: Record<SteelLorryPhotoStage, string> = {
  completed: "Completed steel lorry body by H.P. Smart Steel Door.",
  fabrication: "Steel lorry body fabrication at the H.P. Smart Steel Door workshop.",
};

const pad = (n: number) => String(n).padStart(3, "0");

/** Photographs showing customer registration plates — only redacted copies are published. */
const PLATE_REDACTED: ReadonlySet<number> = new Set([17, 26, 28, 29, 30]);

export const steelLorryPhotoSrc = (n: number) =>
  `${PHOTO_DIR}/steel-lorry-${pad(n)}${PLATE_REDACTED.has(n) ? "-plate-redacted" : ""}.webp`;

/** Public gallery slots (held photographs excluded), in display order. */
export const steelLorryGallerySlots: readonly ProjectGallerySlot[] = steelLorryPhotoManifest
  .filter((p) => p.publish)
  .map((p) => ({
    id: `steel-lorry-${pad(p.n)}`,
    slotCode: `SLB • ${pad(p.n)}`,
    category: "steel-lorry-bodies",
    categoryLabel: "Steel Lorry Bodies",
    schematicType: "steel-lorry",
    stage: p.stage,
    title: p.title,
    summary: stageSummaries[p.stage],
    imageSrc: steelLorryPhotoSrc(p.n),
    imageAlt: `${p.title} — steel lorry body work by H.P. Smart Steel Door`,
    width: p.o === "L" ? 1600 : 1200,
    height: p.o === "L" ? 1200 : 1600,
  }));

/** Homepage showcase picks — strong, landscape, completed bodies with no registration plates. */
const HOMEPAGE_FEATURED = [31, 13, 33, 10] as const;

export const steelLorryFeaturedPhotos: readonly LightboxImageItem[] = HOMEPAGE_FEATURED.map((n) => {
  const slot = steelLorryGallerySlots.find((s) => s.id === `steel-lorry-${pad(n)}`);
  if (!slot || !slot.imageSrc || PLATE_REDACTED.has(n)) {
    throw new Error(`Featured steel lorry photo ${n} is not published or shows a registration plate`);
  }
  return {
    id: `service-steel-feat-${pad(n)}`,
    src: slot.imageSrc,
    alt: slot.imageAlt,
    width: slot.width ?? 1600,
    height: slot.height ?? 1200,
    categoryLabel: "Steel Lorry Bodies",
    title: slot.title,
    summary: slot.summary,
  };
});
