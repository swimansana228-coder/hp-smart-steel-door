import { siteConfig } from "@/config/site";
import { getSiteUrl } from "@/lib/supabase/env";
import type { OfficialCategoryKey, ServiceShowcase } from "@/types";

export const SERVICE_PAGE_PATHS: Record<OfficialCategoryKey, string> = {
  "steel-lorry-bodies": "/steel-lorry-bodies",
  "aluminium-lorry-bodies": "/aluminium-lorry-bodies",
  "bathroom-doors": "/bathroom-doors",
};

/**
 * Verified LocalBusiness JSON-LD using strictly factual company information.
 * Never fabricates operating hours, customer ratings, founding year, or BR numbers.
 */
export function buildLocalBusinessJsonLd() {
  const baseUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${baseUrl}/#organization`,
    name: siteConfig.companyName,
    alternateName: siteConfig.shortBrandName,
    description: siteConfig.description,
    url: baseUrl,
    telephone: siteConfig.contact.telephone,
    email: siteConfig.contact.email,
    logo: `${baseUrl}${siteConfig.logo.emblemPng}`,
    image: `${baseUrl}/opengraph-image`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Kurundugahahetekma, Batapola Road",
      addressLocality: "Yakkatuwa",
      postalCode: "80360",
      addressCountry: "LK",
    },
    areaServed: {
      "@type": "Country",
      name: "Sri Lanka",
    },
    sameAs: siteConfig.contact.facebookHref
      ? [siteConfig.contact.facebookHref]
      : undefined,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Manufacturing Divisions",
      itemListElement: siteConfig.divisions.map((division, idx) => ({
        "@type": "Offer",
        position: idx + 1,
        itemOffered: {
          "@type": "Service",
          name: division.title,
          description: division.shortDescription,
          url: `${baseUrl}${SERVICE_PAGE_PATHS[division.categoryKey]}`,
        },
      })),
    },
  };
}

export function buildServicePageJsonLd(division: ServiceShowcase) {
  const baseUrl = getSiteUrl();
  const pageUrl = `${baseUrl}${SERVICE_PAGE_PATHS[division.categoryKey]}`;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: division.title,
    serviceType: division.title,
    description: division.description,
    url: pageUrl,
    provider: {
      "@type": "LocalBusiness",
      "@id": `${baseUrl}/#organization`,
      name: siteConfig.companyName,
      telephone: siteConfig.contact.telephone,
      url: baseUrl,
    },
    areaServed: {
      "@type": "Country",
      name: "Sri Lanka",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: readonly { readonly name: string; readonly path: string }[]
) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path === "/" ? "" : item.path}`,
    })),
  };
}
