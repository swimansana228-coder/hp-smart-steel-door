"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/cms/audit";
import { getStaffSession } from "@/lib/cms/dal";
import { parseEmail, safeAdminPath } from "@/lib/cms/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl, isCmsConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface FormState {
  readonly error?: string;
  readonly message?: string;
}

const GENERIC_LOGIN_ERROR = "Invalid email or password.";

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isCmsConfigured()) return { error: "The CMS is not configured yet." };

  const email = parseEmail(formData.get("email"));
  const password = formData.get("password");
  if (!email.ok || typeof password !== "string" || password.length < 8 || password.length > 128) {
    return { error: GENERIC_LOGIN_ERROR };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password,
  });
  if (error || !data.user) return { error: GENERIC_LOGIN_ERROR };

  const admin = createSupabaseAdminClient();
  const { data: staff } = await admin
    .from("staff_members")
    .select("is_active, email")
    .eq("user_id", data.user.id)
    .maybeSingle<{ is_active: boolean; email: string }>();

  if (!staff || !staff.is_active) {
    await supabase.auth.signOut({ scope: "global" });
    await writeAudit(admin, { userId: data.user.id, email: email.value }, {
      action: "auth.sign_in_denied",
      targetType: "staff",
      targetId: data.user.id,
      metadata: { reason: staff ? "disabled" : "not_staff" },
    });
    return { error: "This account does not have access to the CMS." };
  }

  await writeAudit(admin, { userId: data.user.id, email: staff.email }, {
    action: "auth.sign_in",
    targetType: "staff",
    targetId: data.user.id,
  });
  redirect(safeAdminPath(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  if (isCmsConfigured()) {
    const session = await getStaffSession();
    const supabase = await createSupabaseServerClient();
    // Global scope revokes every refresh token for this user.
    await supabase.auth.signOut({ scope: "global" });
    if (session) {
      await writeAudit(createSupabaseAdminClient(), session, {
        action: "auth.sign_out",
        targetType: "staff",
        targetId: session.userId,
      });
    }
  }
  redirect("/admin/login?signedOut=1");
}

export async function requestPasswordResetAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const neutral = {
    message: "If that email belongs to a staff account, a password reset link has been sent.",
  };
  if (!isCmsConfigured()) return { error: "The CMS is not configured yet." };
  const email = parseEmail(formData.get("email"));
  if (!email.ok) return neutral;

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(email.value, {
    redirectTo: `${getSiteUrl()}/admin/auth/confirm?next=/admin/reset-password`,
  });
  // Same response whether or not the account exists (no account enumeration).
  return neutral;
}

export async function updatePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isCmsConfigured()) return { error: "The CMS is not configured yet." };
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    return { error: "Use a password of at least 12 characters." };
  }
  if (password !== confirm) return { error: "The passwords do not match." };

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "This link has expired. Request a new password reset email." };
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "The password could not be updated. Try a stronger password." };

  await writeAudit(createSupabaseAdminClient(), { userId: userData.user.id, email: userData.user.email ?? "" }, {
    action: "auth.password_set",
    targetType: "staff",
    targetId: userData.user.id,
  });
  redirect("/admin");
}
