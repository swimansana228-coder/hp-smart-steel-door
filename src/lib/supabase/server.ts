import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { CmsNotConfiguredError, getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Cookie-based, user-scoped Supabase client for Server Components, Server Actions and
 * Route Handlers. Queries run with the signed-in staff member's JWT, so PostgreSQL RLS applies.
 */
export async function createSupabaseServerClient() {
  const env = getSupabasePublicEnv();
  if (!env) throw new CmsNotConfiguredError();
  const cookieStore = await cookies();

  return createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are refreshed by proxy.ts instead.
        }
      },
    },
  });
}

/** Anonymous client (publishable key, no session) for the public published-images RPC. */
export function createSupabasePublicClient() {
  const env = getSupabasePublicEnv();
  if (!env) throw new CmsNotConfiguredError();
  return createClient(env.url, env.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
