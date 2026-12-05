import { officialCategories } from "@/config/categories";
import type { SiteConfig } from "@/types";

const OFFICIAL_MAPS_DESTINATION =
  "Smart Steel Door (Pvt) Ltd, Kurundugahahetekma, Batapola Road, Yakkatuwa 80360, Sri Lanka.";
const WHATSAPP_PREFILLED_MESSAGE =
  "Hello H.P. Smart Steel Door (Pvt) Ltd., I would like to enquire about your Steel Lorry Bodies, Aluminium Lorry Bodies or Bathroom Doors.";

/**
 * Authoritative customer-facing configuration for H.P. Smart Steel Door (Pvt) Ltd.
 *
 * PRIVACY RULE:
 * Never include Business Registration Numbers or personal contact-person names
 * anywhere in public configuration, content, metadata, or structured data.
 */
export const siteConfig: SiteConfig = {
  companyName: "H.P. Smart Steel Door (Pvt) Ltd.",
  shortBrandName: "H.P. Smart Steel Door",
  legalSuffix: "(Pvt) Ltd.",
  tagline: "Door Manufacturers & Steel Bending",
  country: "Sri Lanka",
  description:
    "H.P. Smart Steel Door (Pvt) Ltd. manufactures custom steel lorry bodies, aluminium lorry bodies and bathroom doors in Sri Lanka.",
  logo: {
    sourceAsset: "/images/logo-source.png",
    emblemPng: "/images/logo-emblem.png",
    emblemWebp: "/images/logo-emblem.webp",
    width: 597,
    height: 800,
    alt: "H.P. Smart Steel Door (Pvt) Ltd. official emblem",
  },
  hero: {
    eyebrow: "Kurundugahahetekma, Yakkatuwa · Sri Lanka",
    headline: "Custom lorry bodies and bathroom doors built in our workshop",
    supportingText:
      "H.P. Smart Steel Door (Pvt) Ltd. fabricates custom steel lorry bodies, aluminium lorry bodies, and framed bathroom doors with in-house metal bending and assembly.",
    primaryCta: {
      label: "Explore services",
      href: "/#services",
    },
    secondaryCta: {
      label: "Contact us",
      href: "/#contact",
    },
    image: {
      src: "/images/workshop-interior.png",
      alt: "Interior of the H.P. Smart Steel Door manufacturing workshop in Yakkatuwa showing forming machinery, metal profile racks, and technicians at work",
      isTemporaryVisual: false,
    },
  },
  navigation: [
    { index: "01", label: "Home", href: "/#home" },
    { index: "02", label: "About", href: "/#about" },
    { index: "03", label: "Services", href: "/#services" },
    { index: "04", label: "Projects", href: "/#projects" },
    { index: "05", label: "Process", href: "/#process" },
    { index: "06", label: "Contact", href: "/#contact" },
  ],
  divisions: officialCategories,
  contact: {
    telephone: "+94 77 073 0877",
    telephoneHref: "tel:+94770730877",
    whatsapp: "+94 77 073 0877",
    whatsappHref: `https://wa.me/94770730877?text=${encodeURIComponent(
      WHATSAPP_PREFILLED_MESSAGE
    )}`,
    email: "lakmalph@gmail.com",
    emailHref: "mailto:lakmalph@gmail.com",
    factoryAddress: OFFICIAL_MAPS_DESTINATION,
    mapDisplayName: "Smart Steel Door (Pvt) Ltd",
    streetAddress: "Kurundugahahetekma, Batapola Road, Yakkatuwa 80360, Sri Lanka.",
    // Official Google Maps embed supplied by the company. Use exactly as provided (no API key required).
    mapsEmbedSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.1075106115936!2d80.13384567447895!3d6.249561926287261!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae17f223d67738d%3A0x30b08d4df991b972!2sSmart%20Steel%20Door%20(Pvt)%20Ltd!5e0!3m2!1sen!2skr!4v1795926248758!5m2!1sen!2skr",
    shortLocation: "Kurundugahahetekma, Yakkatuwa",
    mapsDirectionsHref:
      "https://www.google.com/maps/dir/?api=1&destination=Smart+Steel+Door+Pvt+Ltd%2C+Kurundugahahetekma%2C+Batapola+Road%2C+Yakkatuwa+80360%2C+Sri+Lanka",
    facebookHref: "https://www.facebook.com/SmartSteelDoor",
    operatingHours: null,
    isFormBackendActive: false,
  },
};
