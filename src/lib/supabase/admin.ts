import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { CmsNotConfiguredError, getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Service-role client. Bypasses RLS — use ONLY after `authorize()` has verified the staff
 * member's session and permission. Never import from a Client Component (`server-only` enforces it).
 */
export function createSupabaseAdminClient(): SupabaseClient {
  const env = getSupabasePublicEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceKey) throw new CmsNotConfiguredError();
  if (serviceKey.startsWith("sb_publishable_") || serviceKey === env.publishableKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is set to a public key. Use the secret service-role key.");
  }
  return createClient(env.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
