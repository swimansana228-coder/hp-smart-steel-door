import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { StaffRole } from "@/lib/cms/constants";
import { can, type Permission } from "@/lib/cms/permissions";
import type { StaffMemberRow } from "@/lib/cms/types";
import { isCmsConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface StaffSession {
  readonly userId: string;
  readonly email: string;
  readonly role: StaffRole;
  readonly isProtectedOwner: boolean;
}

/**
 * Data Access Layer: the authoritative session check.
 * - `auth.getUser()` validates the JWT with the Supabase Auth server, so revoked sessions
 *   (logout, ban, deleted user) fail immediately.
 * - The staff row is read with the user's own JWT (RLS) and must be active.
 * Memoised per request.
 */
export const getStaffSession = cache(async (): Promise<StaffSession | null> => {
  if (!isCmsConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    const { data: staff } = await supabase
      .from("staff_members")
      .select("user_id, email, role, is_active, is_protected_owner")
      .eq("user_id", data.user.id)
      .maybeSingle<Pick<StaffMemberRow, "user_id" | "email" | "role" | "is_active" | "is_protected_owner">>();

    if (!staff || !staff.is_active) return null;
    return {
      userId: staff.user_id,
      email: staff.email,
      role: staff.role,
      isProtectedOwner: staff.is_protected_owner,
    };
  } catch {
    return null;
  }
});

/** For admin pages: redirect anonymous / non-staff visitors to the login page. */
export async function requireStaffPage(permission?: Permission): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (permission && !can(session.role, permission)) redirect("/admin?denied=1");
  return session;
}

export type Authorization =
  | { readonly ok: true; readonly session: StaffSession }
  | { readonly ok: false; readonly error: string };

/** For Server Actions and Route Handlers: verify session + permission, never redirect. */
export async function authorize(permission: Permission): Promise<Authorization> {
  const session = await getStaffSession();
  if (!session) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (!can(session.role, permission)) {
    return { ok: false, error: "You do not have permission to perform this action." };
  }
  return { ok: true, session };
}
