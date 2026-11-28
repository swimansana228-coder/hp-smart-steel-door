export interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly index: string;
}

export interface BusinessDivision {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly href: string;
}

export interface PlaceholderDetail {
  readonly label: string;
  readonly placeholderText: string;
  readonly isSupplied: false;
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
  readonly navigation: readonly NavItem[];
  readonly divisions: readonly BusinessDivision[];
  readonly pendingContactDetails: {
    readonly address: PlaceholderDetail;
    readonly phone: PlaceholderDetail;
    readonly whatsapp: PlaceholderDetail;
    readonly email: PlaceholderDetail;
    readonly hours: PlaceholderDetail;
  };
}
