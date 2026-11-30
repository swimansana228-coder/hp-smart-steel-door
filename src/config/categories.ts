import type { ServiceShowcase } from "@/types";
import { steelLorryFeaturedPhotos } from "@/config/steelLorryPhotos";

/**
 * Single authoritative registry of official H.P. Smart Steel Door categories.
 *
 * CURRENT OFFICIAL CATEGORIES:
 * 1. Steel Lorry Bodies
 * 2. Aluminium Lorry Bodies
 * 3. Bathroom Doors
 * 4. Room Doors & Windows
 *
 * EXTENSIBILITY:
 * Adding a new entry here (plus its slug in `OfficialCategoryKey` in `src/types/index.ts`)
 * automatically updates the Header utility bar, Hero stage rail, Services section,
 * Project Gallery filters & groups, Interactive Build Guide, Contact form chips, and Footer.
 *
 * PHOTOGRAPH RULE:
 * Do NOT assign lorry-body photographs to Steel Lorry Bodies or Aluminium Lorry Bodies
 * based on visual appearance alone. Only confirmed photographs are attached here.
 */
export const officialCategories: readonly ServiceShowcase[] = [
  {
    id: "steel-lorry-bodies",
    index: "01",
    categoryKey: "steel-lorry-bodies",
    title: "Steel Lorry Bodies",
    shortLabel: "Steel Lorry Bodies",
    placeholderCodePrefix: "SLB",
    schematicType: "steel-lorry",
    galleryLayout: "landscape-masonry",
    eyebrow: "Commercial Steel Body Manufacturing",
    heading: "Heavy-Duty Steel Lorry Bodies Built for Demanding Payloads.",
    shortDescription:
      "Custom-fabricated commercial steel lorry bodies built for rugged cargo transport and daily working durability.",
    description:
      "We fabricate custom steel lorry bodies structured around practical commercial transport requirements. Leveraging in-house steel bending, forming, and welding, each body is built for solid chassis fitment, convenient cargo loading, and dependable road service.",
    applications: [
      "Custom open, drop-side & enclosed steel cargo bodies",
      "Built to fit commercial lorry chassis configurations",
      "Formed steel side panels, cab-protection frames & tailgate hardware",
    ],
    href: "/#service-steel-lorry-bodies",
    image: {
      src: steelLorryFeaturedPhotos[0].src,
      alt: steelLorryFeaturedPhotos[0].alt,
      width: steelLorryFeaturedPhotos[0].width,
      height: steelLorryFeaturedPhotos[0].height,
      isTemporaryVisual: false,
    },
    featuredPhotos: steelLorryFeaturedPhotos,
    buildGuide: {
      tabLabel: "Steel Lorry Bodies",
      summary:
        "For transport operators, fleet owners, and businesses requiring a sturdy custom steel lorry body fabricated around daily payload demands.",
      workflowSteps: [
        "Review your vehicle chassis layout and cargo access needs",
        "In-house steel forming, bending, and structural body fabrication",
        "Surface preparation, priming, and chassis mounting at our workshop",
      ],
      helpfulToShare: [
        "Commercial vehicle make or chassis type",
        "Drop-side, open cargo, canopy frame, or enclosed preference",
        "Intended cargo use and approximate body size",
      ],
    },
  },
  {
    id: "aluminium-lorry-bodies",
    index: "02",
    categoryKey: "aluminium-lorry-bodies",
    title: "Aluminium Lorry Bodies",
    shortLabel: "Aluminium Lorry Bodies",
    placeholderCodePrefix: "ALB",
    schematicType: "aluminium-lorry",
    galleryLayout: "landscape-masonry",
    eyebrow: "Commercial Aluminium Body Manufacturing",
    heading: "Custom Aluminium Lorry Bodies for Clean Commercial Transport.",
    shortDescription:
      "Custom-built commercial aluminium lorry bodies designed for practical cargo protection and clean presentation.",
    description:
      "We manufacture custom aluminium lorry bodies tailored to commercial delivery, distribution, and transport vehicles. Built with neat panelling, clean joinery, and practical rear or side access, every build is tailored to your vehicle and operational workflow.",
    applications: [
      "Custom enclosed & commercial aluminium cargo bodies",
      "Tailored to light and medium commercial vehicle chassis",
      "Neat panel finishing, door hardware & practical cargo access",
    ],
    href: "/#service-aluminium-lorry-bodies",
    image: null,
    buildGuide: {
      tabLabel: "Aluminium Lorry Bodies",
      summary:
        "For commercial delivery vehicles and businesses looking for a custom-fabricated aluminium lorry body suited to protected cargo transport.",
      workflowSteps: [
        "Discuss your vehicle chassis model and loading configuration",
        "Custom body framing, aluminium panelling, and door assembly",
        "Hardware fitment and workshop chassis installation",
      ],
      helpfulToShare: [
        "Vehicle make or chassis model",
        "Rear door or side-access requirements",
        "Type of goods transported",
      ],
    },
  },
  {
    id: "bathroom-doors",
    index: "03",
    categoryKey: "bathroom-doors",
    title: "Bathroom Doors",
    shortLabel: "Bathroom Doors",
    placeholderCodePrefix: "BTD",
    schematicType: "bathroom-door",
    galleryLayout: "portrait-grid",
    eyebrow: "In-House Bathroom Door Manufacturing",
    heading: "Framed Bathroom Doors with Decorative Panels for Everyday Use.",
    shortDescription:
      "Custom-manufactured bathroom doors featuring decorative upper panels and neat, durable framing.",
    description:
      "We manufacture practical, neatly finished bathroom doors combining framed construction, decorative upper artwork panels, and dark wood-tone lower panels—built for reliable everyday residential and commercial washroom use.",
    applications: [
      "Custom-framed bathroom doors with decorative upper panels",
      "Choice of scenic upper panel motifs from our portfolio",
      "Practical washroom doors for homes, apartments & commercial spaces",
    ],
    href: "/#service-bathroom-doors",
    image: {
      src: "/images/projects/bathroom-doors/bathroom-door-02.webp",
      alt: "Bathroom door manufactured by H.P. Smart Steel Door featuring a decorative upper panel and dark lower panel",
      width: 1200,
      height: 1600,
      isTemporaryVisual: false,
    },
    featuredPhotos: [
      {
        id: "service-bathroom-feat-01",
        src: "/images/projects/bathroom-doors/bathroom-door-02.webp",
        alt: "Bathroom door manufactured by H.P. Smart Steel Door — zen stone and water motif panel",
        width: 1200,
        height: 1600,
        categoryLabel: "Bathroom Doors",
        title: "Bathroom Door — Zen Water & Stone Motif",
        summary:
          "Framed bathroom door manufactured by H.P. Smart Steel Door featuring a decorative upper panel and dark lower panel.",
      },
      {
        id: "service-bathroom-feat-02",
        src: "/images/projects/bathroom-doors/bathroom-door-03.webp",
        alt: "Bathroom door manufactured by H.P. Smart Steel Door — koi and lotus motif panel",
        width: 1200,
        height: 1600,
        categoryLabel: "Bathroom Doors",
        title: "Bathroom Door — Koi & Lotus Motif",
        summary:
          "Framed bathroom door manufactured by H.P. Smart Steel Door with a decorative floral and fish upper panel.",
      },
      {
        id: "service-bathroom-feat-03",
        src: "/images/projects/bathroom-doors/bathroom-door-01.webp",
        alt: "Bathroom door manufactured by H.P. Smart Steel Door — forest waterfall motif panel",
        width: 920,
        height: 1600,
        categoryLabel: "Bathroom Doors",
        title: "Bathroom Door — Cascade Waterfall Motif",
        summary:
          "Full-height framed bathroom door manufactured by H.P. Smart Steel Door featuring a scenic waterfall upper panel.",
      },
      {
        id: "service-bathroom-feat-04",
        src: "/images/projects/bathroom-doors/bathroom-door-05.webp",
        alt: "Bathroom door manufactured by H.P. Smart Steel Door — eagle and pine motif panel",
        width: 1200,
        height: 1600,
        categoryLabel: "Bathroom Doors",
        title: "Bathroom Door — Eagle & Pine Motif",
        summary:
          "Framed bathroom door manufactured by H.P. Smart Steel Door featuring a scenic eagle upper panel and dark lower panel.",
      },
    ],
    buildGuide: {
      tabLabel: "Bathroom Doors",
      summary:
        "For homeowners, contractors, and property developers looking for neatly finished framed bathroom doors with decorative upper panels.",
      workflowSteps: [
        "Select your preferred decorative upper panel design",
        "Confirm washroom doorway measurements with our team",
        "In-house door and frame assembly ready for installation",
      ],
      helpfulToShare: [
        "Washroom doorway width and height",
        "Preferred panel design from our Bathroom Doors gallery",
        "Quantity of doors required",
      ],
    },
  },
  {
    id: "room-doors-windows",
    index: "04",
    categoryKey: "room-doors-windows",
    title: "Room Doors & Windows",
    shortLabel: "Room Doors & Windows",
    placeholderCodePrefix: "RDW",
    schematicType: "room-doors-windows",
    galleryLayout: "landscape-masonry",
    eyebrow: "Door & Window Manufacturing",
    heading: "Custom Room Doors & Windows Built for Practical Spaces.",
    shortDescription:
      "Custom-manufactured interior room doors and window frames crafted for clean fitment in homes and buildings.",
    description:
      "We manufacture custom room doors and windows designed around actual building openings and practical everyday use. Built in-house with neat framing and dependable alignment, each assembly suits residential rooms, apartments, and commercial interiors.",
    applications: [
      "Custom-sized interior room doors and door frames",
      "Residential & commercial window frame fabrication",
      "Neat, hardware-ready assemblies tailored to building openings",
    ],
    href: "/#service-room-doors-windows",
    image: null,
    buildGuide: {
      tabLabel: "Room Doors & Windows",
      summary:
        "For homeowners, contractors, and building projects needing custom-sized room doors and window frames fabricated for neat site installation.",
      workflowSteps: [
        "Confirm doorway and window opening dimensions and quantities",
        "In-house forming, cutting, and welded frame fabrication at our workshop",
        "Clean surface finishing and hardware preparation ready for fitment",
      ],
      helpfulToShare: [
        "Opening width and height for each room door or window",
        "Number of doors and windows required",
        "Project location and approximate schedule",
      ],
    },
  },
];
