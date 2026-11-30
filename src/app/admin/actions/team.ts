"use server";

import { revalidatePath } from "next/cache";
import { checkRateLimit, writeAudit } from "@/lib/cms/audit";
import { RATE_LIMITS, ROLE_LABELS } from "@/lib/cms/constants";
import { authorize } from "@/lib/cms/dal";
import { canInviteRole, canManageStaffMember, type StaffChange } from "@/lib/cms/permissions";
import { actionError, actionOk, type ActionResult, type StaffMemberRow } from "@/lib/cms/types";
import { isUuid, parseEmail, parseRole } from "@/lib/cms/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/supabase/env";

export interface InviteState {
  readonly error?: string;
  readonly message?: string;
}

/** Invitation-only account creation via the Supabase Auth Admin API (server-side only). */
export async function inviteStaffAction(_prev: InviteState, formData: FormData): Promise<InviteState> {
  const auth = await authorize("staff.invite");
  if (!auth.ok) return { error: auth.error };
  const email = parseEmail(formData.get("email"));
  const role = parseRole(formData.get("role"));
  if (!email.ok) return { error: email.error };
  if (!role.ok || !canInviteRole(auth.session.role, role.value)) {
    return { error: "You cannot invite staff with that role." };
  }

  const admin = createSupabaseAdminClient();
  const limit = await checkRateLimit(admin, auth.session.userId, RATE_LIMITS.invite);
  if (!limit.ok) return { error: limit.error };

  const { data: existing } = await admin
    .from("staff_members")
    .select("user_id")
    .eq("email", email.value)
    .maybeSingle();
  if (existing) return { error: "That email already belongs to a staff account." };

  const { data, error } = await admin.auth.admin.inviteUserByEmail(email.value, {
    redirectTo: `${getSiteUrl()}/admin/auth/confirm?next=/admin/reset-password`,
  });
  if (error || !data.user) {
    return { error: "The invitation could not be sent. Check SMTP settings or whether the email already has an account." };
  }

  const { error: insertError } = await admin.from("staff_members").insert({
    user_id: data.user.id,
    email: email.value,
    role: role.value,
    is_active: true,
    invited_by: auth.session.userId,
  });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id); // compensation: no orphan auth accounts
    return { error: "The staff record could not be created. The invitation was cancelled." };
  }

  await writeAudit(admin, auth.session, {
    action: "staff.invite",
    targetType: "staff",
    targetId: data.user.id,
    metadata: { email: email.value, role: role.value },
  });
  revalidatePath("/admin/team");
  return { message: `Invitation sent to ${email.value} as ${ROLE_LABELS[role.value]}.` };
}

async function applyStaffChange(targetUserId: string, change: StaffChange): Promise<ActionResult> {
  const auth = await authorize("staff.manage");
  if (!auth.ok) return actionError(auth.error);
  if (!isUuid(targetUserId)) return actionError("Invalid staff member.");

  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("staff_members").select("*").eq("user_id", targetUserId).maybeSingle();
  const target = data as StaffMemberRow | null;
  if (!target) return actionError("Staff member not found.");

  const decision = canManageStaffMember(
    { userId: auth.session.userId, role: auth.session.role },
    { userId: target.user_id, role: target.role, isProtectedOwner: target.is_protected_owner },
    change
  );
  if (!decision.ok) return actionError(decision.reason);

  let error: { message: string } | null = null;
  switch (change.kind) {
    case "role":
      ({ error } = await admin.from("staff_members").update({ role: change.newRole }).eq("user_id", target.user_id));
      break;
    case "deactivate":
      ({ error } = await admin.from("staff_members").update({ is_active: false }).eq("user_id", target.user_id));
      if (!error) await admin.auth.admin.updateUserById(target.user_id, { ban_duration: "876000h" });
      break;
    case "activate":
      ({ error } = await admin.from("staff_members").update({ is_active: true }).eq("user_id", target.user_id));
      if (!error) await admin.auth.admin.updateUserById(target.user_id, { ban_duration: "none" });
      break;
    case "remove":
      // Deleting the auth user cascades to staff_members (the DB trigger still protects the Owner).
      ({ error } = await admin.auth.admin.deleteUser(target.user_id));
      break;
  }
  if (error) return actionError("The change could not be applied.");

  await writeAudit(admin, auth.session, {
    action: `staff.${change.kind === "role" ? "role_change" : change.kind}`,
    targetType: "staff",
    targetId: target.user_id,
    metadata: {
      email: target.email,
      from: target.role,
      ...(change.kind === "role" ? { to: change.newRole } : {}),
    },
  });
  revalidatePath("/admin/team");
  return actionOk(null);
}

export async function changeStaffRoleAction(userId: string, role: string): Promise<ActionResult> {
  const parsed = parseRole(role);
  if (!parsed.ok) return actionError(parsed.error);
  return applyStaffChange(userId, { kind: "role", newRole: parsed.value });
}

export async function setStaffActiveAction(userId: string, active: boolean): Promise<ActionResult> {
  return applyStaffChange(userId, { kind: active ? "activate" : "deactivate" });
}

export async function removeStaffAction(userId: string): Promise<ActionResult> {
  return applyStaffChange(userId, { kind: "remove" });
}
