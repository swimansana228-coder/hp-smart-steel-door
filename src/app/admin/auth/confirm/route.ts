import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeAdminPath } from "@/lib/cms/validation";
import { isCmsConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: readonly EmailOtpType[] = ["invite", "recovery", "email", "magiclink"];

/**
 * Handles Supabase email links (staff invitations and password recovery).
 * Email templates must point here: /admin/auth/confirm?token_hash={{ .TokenHash }}&type=<type>&next=/admin/reset-password
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = safeAdminPath(url.searchParams.get("next"), "/admin/reset-password");

  const code = url.searchParams.get("code");

  if (isCmsConfigured() && tokenHash && type && ALLOWED_TYPES.includes(type)) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  } else if (isCmsConfigured() && code) {
    // PKCE flow (password reset requested from this site).
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  } else if (isCmsConfigured() && !url.searchParams.get("error")) {
    // Default Supabase templates put the session in the URL fragment, which browsers keep
    // across this redirect; the client callback page reads it.
    const callback = new URL("/admin/auth/callback", request.url);
    callback.searchParams.set("next", next);
    return NextResponse.redirect(callback);
  }
  return NextResponse.redirect(new URL("/admin/login?error=link", request.url));
}
