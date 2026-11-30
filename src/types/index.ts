/**
 * Official active service & project category keys.
 * To add a new category in the future:
 * 1. Add its slug key to `OfficialCategoryKey` below.
 * 2. Append its configuration entry to `officialCategories` in `src/config/categories.ts`.
 * All navigation rails, service showcases, gallery filters, interactive guides,
 * contact chips, and footer links update automatically.
 */
export type OfficialCategoryKey =
  | "steel-lorry-bodies"
  | "aluminium-lorry-bodies"
  | "bathroom-doors"
  | "room-doors-windows";

export type ServiceCategoryKey = OfficialCategoryKey;
export type GalleryCategoryKey = OfficialCategoryKey;
export type ProjectFilterKey = "all" | OfficialCategoryKey;

export type PlaceholderSchematicType =
  | "steel-lorry"
  | "aluminium-lorry"
  | "bathroom-door"
  | "room-doors-windows"
  | "generic";

export type CategoryLayoutStyle = "landscape-masonry" | "portrait-grid";

/** Distinguishes completed-body photographs from workshop / fabrication-process photographs. */
export type SteelLorryPhotoStage = "completed" | "fabrication";

export interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly index: string;
}

export interface LightboxImageItem {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly categoryLabel: string;
  readonly title: string;
  readonly summary?: string;
}

export interface CategoryBuildGuide {
  readonly tabLabel: string;
  readonly summary: string;
  readonly workflowSteps: readonly string[];
  readonly helpfulToShare: readonly string[];
}

export interface ServiceShowcase {
  readonly id: string;
  readonly index: string;
  readonly categoryKey: OfficialCategoryKey;
  readonly title: string;
  readonly shortLabel: string;
  readonly placeholderCodePrefix: string;
  readonly schematicType: PlaceholderSchematicType;
  readonly galleryLayout: CategoryLayoutStyle;
  readonly eyebrow: string;
  readonly heading: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly applications: readonly string[];
  readonly href: string;
  readonly image: {
    readonly src: string;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
    readonly isTemporaryVisual: boolean;
  } | null;
  readonly featuredPhotos?: readonly LightboxImageItem[];
  readonly buildGuide: CategoryBuildGuide;
}

export interface ProjectGallerySlot {
  readonly id: string;
  readonly slotCode: string;
  /**
   * Assigned official category, or `null` when a real photograph's material/category
   * is uncertain and left unclassified until confirmed.
   */
  readonly category: OfficialCategoryKey | null;
  readonly categoryLabel: string;
  readonly schematicType?: PlaceholderSchematicType;
  readonly title: string;
  readonly summary: string;
  readonly imageSrc: string | null;
  readonly imageAlt: string;
  readonly width?: number;
  readonly height?: number;
  /** Completed body vs workshop / fabrication-process photograph (Steel Lorry Bodies). */
  readonly stage?: SteelLorryPhotoStage;
  /** True for placeholder cards automatically hidden once confirmed photos exist */
  readonly isPlaceholder?: boolean;
}

export interface ContactDetailsConfig {
  readonly telephone: string;
  readonly telephoneHref: string;
  readonly whatsapp: string;
  readonly whatsappHref: string;
  readonly email: string;
  readonly emailHref: string;
  readonly factoryAddress: string;
  readonly mapDisplayName: string;
  readonly streetAddress: string;
  /** Official Google Maps embed iframe `src` (keyless). Loaded only after visitor consent. */
  readonly mapsEmbedSrc: string;
  readonly shortLocation: string;
  readonly mapsDirectionsHref: string;
  readonly operatingHours: string | null;
  /** Set `true` only once a tested server/email form backend is active */
  readonly isFormBackendActive: boolean;
}

export interface SiteConfig {
  readonly companyName: string;
  readonly shortBrandName: string;
  readonly legalSuffix: string;
  readonly tagline: string;
  readonly country: string;
  readonly description: string;
  readonly logo: {
    readonly sourceAsset: string;
    readonly emblemPng: string;
    readonly emblemWebp: string;
    readonly width: number;
    readonly height: number;
    readonly alt: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly supportingText: string;
    readonly primaryCta: {
      readonly label: string;
      readonly href: string;
    };
    readonly secondaryCta: {
      readonly label: string;
      readonly href: string;
    };
    readonly image: {
      readonly src: string;
      readonly alt: string;
      readonly isTemporaryVisual: boolean;
    };
  };
  readonly navigation: readonly NavItem[];
  readonly divisions: readonly ServiceShowcase[];
  readonly contact: ContactDetailsConfig;
}
