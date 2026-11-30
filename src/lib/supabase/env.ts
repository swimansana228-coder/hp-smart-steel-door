/**
 * Supabase configuration. Public values may reach the browser; the service-role key must not.
 * The service-role key is read only in `src/lib/supabase/admin.ts` (server-only).
 */
export interface SupabasePublicEnv {
  readonly url: string;
  readonly publishableKey: string;
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !publishableKey || !/^https:\/\/[a-z0-9.-]+$/i.test(url.replace(/\/+$/, ""))) {
    return null;
  }
  return { url: url.replace(/\/+$/, ""), publishableKey };
}

/** True when the CMS can run (server-side check: includes the secret key). */
export function isCmsConfigured(): boolean {
  return Boolean(getSupabasePublicEnv() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/** Where the public portfolio comes from: `static` (default, safe fallback) or `cms`. */
export function getPortfolioSource(): "static" | "cms" {
  return process.env.PORTFOLIO_SOURCE === "cms" ? "cms" : "static";
}

export function getSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.URL?.trim() || // Netlify production URL
    "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

export class CmsNotConfiguredError extends Error {
  constructor() {
    super("The CMS is not configured: Supabase environment variables are missing.");
    this.name = "CmsNotConfiguredError";
  }
}
