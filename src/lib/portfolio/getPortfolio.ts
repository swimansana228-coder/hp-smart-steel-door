import "server-only";
import { officialCategories } from "@/config/categories";
import { categoryPlaceholderSlots, projectGallerySlots } from "@/config/projects";
import { publicObjectUrl } from "@/lib/cms/storagePaths";
import type { PublishedImageRow } from "@/lib/cms/types";
import { applyPortfolioToDivisions, mapPublishedRows, type GallerySlot } from "@/lib/portfolio/mapCms";
import { getPortfolioSource, getSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import type { ServiceShowcase } from "@/types";

export interface PortfolioData {
  readonly source: "static" | "cms";
  readonly slots: readonly GallerySlot[];
  readonly divisions: readonly ServiceShowcase[];
}

function withPlaceholders(slots: readonly GallerySlot[]): GallerySlot[] {
  const covered = new Set(slots.map((s) => s.category));
  return [...slots, ...categoryPlaceholderSlots.filter((p) => !covered.has(p.category))];
}

/**
 * Public portfolio data for the homepage.
 * - `PORTFOLIO_SOURCE=static` (default): the original repository photographs (safe fallback).
 * - `PORTFOLIO_SOURCE=cms`: published CMS images only, via the safe public RPC. On failure the
 *   gallery shows empty states rather than stale static files.
 */
export async function getPortfolio(): Promise<PortfolioData> {
  if (getPortfolioSource() !== "cms") {
    return { source: "static", slots: projectGallerySlots, divisions: officialCategories };
  }

  const env = getSupabasePublicEnv();
  let cmsSlots: GallerySlot[] = [];
  if (env) {
    try {
      const { data, error } = await createSupabasePublicClient().rpc("list_published_project_images");
      if (error) throw error;
      cmsSlots = mapPublishedRows((data ?? []) as PublishedImageRow[], officialCategories, (path) =>
        publicObjectUrl(env.url, path)
      );
    } catch (error) {
      console.error("[portfolio] CMS query failed; showing empty categories", error);
    }
  }
  return {
    source: "cms",
    slots: withPlaceholders(cmsSlots),
    divisions: applyPortfolioToDivisions(officialCategories, cmsSlots),
  };
}
