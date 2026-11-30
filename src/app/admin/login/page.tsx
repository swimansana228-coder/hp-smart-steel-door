import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/AuthCard";
import { LoginForm } from "@/components/admin/AuthForms";
import { getStaffSession } from "@/lib/cms/dal";
import { safeAdminPath } from "@/lib/cms/validation";
import { isCmsConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  if (!isCmsConfigured()) {
    return (
      <AuthCard title="CMS not connected" subtitle="The content management system has not been configured on this deployment yet.">
        <p className="text-sm leading-relaxed text-steel-300">
          An administrator must add the Supabase environment variables described in{" "}
          <code className="font-mono text-forge-300">docs/SUPABASE_SETUP.md</code>. No account data is
          available until then.
        </p>
      </AuthCard>
    );
  }

  if (await getStaffSession()) redirect("/admin");

  const next = safeAdminPath(params.next);
  const notice =
    params.signedOut === "1"
      ? "You have been signed out."
      : params.error === "link"
        ? "That link is invalid or has expired. Sign in or request a new reset email."
        : undefined;

  return (
    <AuthCard title="Sign in" subtitle="Manage the H.P. Smart Steel Door project portfolio.">
      <LoginForm next={next} notice={notice} />
    </AuthCard>
  );
}
