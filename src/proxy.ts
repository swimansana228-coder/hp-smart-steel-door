import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPublicAdminPath } from "@/lib/cms/routes";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

const ADMIN_SECURITY_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "private, no-store, max-age=0",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function withSecurityHeaders(response: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(ADMIN_SECURITY_HEADERS)) response.headers.set(key, value);
  return response;
}

/**
 * Admin proxy (Next.js 16 replacement for middleware):
 * 1. refreshes Supabase auth cookies, 2. optimistic redirect of anonymous users to /admin/login,
 * 3. adds noindex / no-store / anti-framing headers.
 * Real authorisation happens again in every page and server action (src/lib/cms/dal.ts).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const env = getSupabasePublicEnv();

  if (!env) {
    if (isPublicAdminPath(pathname)) return withSecurityHeaders(NextResponse.next());
    return withSecurityHeaders(NextResponse.redirect(new URL("/admin/login", request.url)));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Verifies the JWT (signature / Auth server) and refreshes the session cookie when needed.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && !isPublicAdminPath(pathname)) {
    const login = new URL("/admin/login", request.url);
    login.searchParams.set("next", `${pathname}${search}`);
    const redirect = NextResponse.redirect(login);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return withSecurityHeaders(redirect);
  }

  return withSecurityHeaders(response);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
