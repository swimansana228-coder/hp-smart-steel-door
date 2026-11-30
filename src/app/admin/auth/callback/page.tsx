"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { AuthCard } from "@/components/admin/AuthCard";

/**
 * Landing page for Supabase's default email links (invite / recovery), which deliver the
 * session in the URL fragment (#access_token=...) — fragments never reach the server.
 * Stores the session in cookies, removes the tokens from the address bar, then continues.
 */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) {
    return "/admin/reset-password";
  }
  return value;
}

export default function AuthCallbackPage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const next = safeNext(query.get("next"));
    window.history.replaceState(null, "", window.location.pathname);

    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!accessToken || !refreshToken || !url || !key || hash.get("error")) {
      setFailed(true);
      return;
    }
    createBrowserClient(url, key)
      .auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => {
        if (error) setFailed(true);
        else window.location.replace(next);
      });
  }, []);

  return (
    <AuthCard
      title={failed ? "Link invalid or expired" : "Signing you in…"}
      subtitle={
        failed
          ? "Ask the Owner to send a new invitation, or request a new password reset email."
          : "Please wait a moment."
      }
    >
      {failed && (
        <a href="/admin/login" className="text-sm text-forge-400 underline underline-offset-4">
          Back to sign in
        </a>
      )}
    </AuthCard>
  );
}
