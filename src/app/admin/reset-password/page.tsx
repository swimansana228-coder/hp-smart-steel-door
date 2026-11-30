import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/AuthCard";
import { ResetPasswordForm } from "@/components/admin/AuthForms";
import { isCmsConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Set password" };

/** Reached from an invitation or password-recovery email (session created by /admin/auth/confirm). */
export default async function ResetPasswordPage() {
  if (!isCmsConfigured()) redirect("/admin/login");
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login?error=link");

  return (
    <AuthCard title="Set your password" subtitle={`Signed in as ${data.user.email ?? "staff member"}. Choose a strong password of at least 12 characters.`}>
      <ResetPasswordForm />
    </AuthCard>
  );
}
