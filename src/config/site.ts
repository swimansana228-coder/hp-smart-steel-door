import type { SiteConfig } from "@/types";

/**
 * Authoritative brand & architectural configuration for H.P. Smart Steel Door (Pvt) Ltd.
 *
 * IMPORTANT RULE:
 * Do NOT invent company history, addresses, phone numbers, certifications, or testimonials.
 * Unsupplied operational details are explicitly flagged via `pendingContactDetails`.
 */
export const siteConfig: SiteConfig = {
  companyName: "H.P. Smart Steel Door (Pvt) Ltd.",
  shortBrandName: "H.P. Smart Steel Door",
  legalSuffix: "(Pvt) Ltd.",
  tagline: "Door Manufacturers & Steel Bending",
  country: "Sri Lanka",
  description:
    "H.P. Smart Steel Door (Pvt) Ltd. — Precision Custom Lorry Body Manufacturing, Steel Door Manufacturing, Aluminium Fabrication, and Bathroom Solutions in Sri Lanka.",
  logo: {
    sourceAsset: "/images/logo-source.png",
    emblemPng: "/images/logo-emblem.png",
    emblemWebp: "/images/logo-emblem.webp",
    width: 597,
    height: 800,
    alt: "H.P. Smart Steel Door (Pvt) Ltd. official emblem",
  },
  navigation: [
    { index: "01", label: "Home", href: "/#home" },
    { index: "02", label: "About Us", href: "/#about" },
    { index: "03", label: "Services", href: "/#services" },
    { index: "04", label: "Our Projects", href: "/#projects" },
    { index: "05", label: "Why Choose Us", href: "/#why-choose-us" },
    { index: "06", label: "Contact Us", href: "/#contact" },
  ],
  divisions: [
    {
      id: "lorry-body-manufacturing",
      index: "01",
      title: "Custom Lorry Body Manufacturing",
      shortDescription:
        "Heavy-duty custom commercial vehicle bodies engineered for structural strength and payload durability.",
      href: "/#services",
    },
    {
      id: "steel-door-manufacturing",
      index: "02",
      title: "Steel Door Manufacturing",
      shortDescription:
        "Precision-bent architectural and industrial steel doors crafted for security and refined aesthetics.",
      href: "/#services",
    },
    {
      id: "aluminium-fabrication",
      index: "03",
      title: "Aluminium Fabrication",
      shortDescription:
        "Bespoke architectural aluminium systems, partitions, windows, and precision structural glazing frames.",
      href: "/#services",
    },
    {
      id: "bathroom-solutions",
      index: "04",
      title: "Bathroom Solutions",
      shortDescription:
        "Modern fabricated enclosures, fittings, and durable architectural bathroom installations.",
      href: "/#services",
    },
  ],
  pendingContactDetails: {
    address: {
      label: "Factory & Office Location",
      placeholderText: "[Placeholder: Official Factory & Showroom Address to be supplied]",
      isSupplied: false,
    },
    phone: {
      label: "Primary Telephone",
      placeholderText: "[Placeholder: Official Telephone Number]",
      isSupplied: false,
    },
    whatsapp: {
      label: "Direct Enquiries / WhatsApp",
      placeholderText: "[Placeholder: Official Mobile / WhatsApp Number]",
      isSupplied: false,
    },
    email: {
      label: "Corporate Email",
      placeholderText: "[Placeholder: Official Email Address]",
      isSupplied: false,
    },
    hours: {
      label: "Operating Hours",
      placeholderText: "[Placeholder: Official Business Days & Hours]",
      isSupplied: false,
    },
  },
};
