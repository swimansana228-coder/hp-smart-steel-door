import type { MetadataRoute } from "next";
import { SERVICE_PAGE_PATHS } from "@/lib/seo/structuredData";
import { getSiteUrl } from "@/lib/supabase/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date();

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}${SERVICE_PAGE_PATHS["steel-lorry-bodies"]}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}${SERVICE_PAGE_PATHS["aluminium-lorry-bodies"]}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}${SERVICE_PAGE_PATHS["bathroom-doors"]}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
