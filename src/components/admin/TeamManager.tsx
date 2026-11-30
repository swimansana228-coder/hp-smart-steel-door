"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import {
  changeStaffRoleAction,
  inviteStaffAction,
  removeStaffAction,
  setStaffActiveAction,
} from "@/app/admin/actions/team";
import { inputClass, labelClass } from "@/components/admin/AuthCard";
import { AdminButton, formatDateTime } from "@/components/admin/ui";
import { ROLE_LABELS, type StaffRole } from "@/lib/cms/constants";
import { canManageStaffMember } from "@/lib/cms/permissions";
import type { StaffMemberRow } from "@/lib/cms/types";

export function TeamManager({
  staff,
  actor,
  assignable,
}: {
  staff: StaffMemberRow[];
  actor: { userId: string; role: StaffRole };
  assignable: readonly StaffRole[];
}) {
  const router = useRouter();
  const [inviteState, inviteAction, invitePending] = useActionState(inviteStaffAction, {});
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    startTransition(async () => {
      const result = await task();
      setMessage(result.ok ? success : result.error ?? "Failed.");
      setConfirmRemove(null);
      router.refresh();
    });

  return (
    <div className="space-y-6">
      {assignable.length > 0 && (
        <form action={inviteAction} className="grid gap-4 rounded-md border border-white/10 bg-carbon-900/70 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-end sm:p-5">
          <div>
            <label htmlFor="invite-email" className={labelClass}>Invite by email</label>
            <input id="invite-email" name="email" type="email" required autoComplete="off" className={inputClass} />
          </div>
          <div>
            <label htmlFor="invite-role" className={labelClass}>Role</label>
            <select id="invite-role" name="role" className={inputClass} defaultValue={assignable.includes("editor") ? "editor" : assignable[0]}>
              {assignable.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>
          <AdminButton type="submit" variant="primary" disabled={invitePending}>
            {invitePending ? "Sending…" : "Send invitation"}
          </AdminButton>
          {(inviteState.error || inviteState.message) && (
            <p role={inviteState.error ? "alert" : "status"} className={inviteState.error ? "text-sm text-red-300 sm:col-span-3" : "text-sm text-emerald-300 sm:col-span-3"}>
              {inviteState.error ?? inviteState.message}
            </p>
          )}
        </form>
      )}

      {message && <p role="status" className="rounded-sm border border-white/12 bg-carbon-900 px-3 py-2 text-sm text-steel-200">{message}</p>}

      <ul className="divide-y divide-white/[0.06] rounded-md border border-white/10">
        {staff.map((member) => {
          const target = { userId: member.user_id, role: member.role, isProtectedOwner: member.is_protected_owner };
          const manageable = canManageStaffMember(actor, target, { kind: member.is_active ? "deactivate" : "activate" }).ok;
          return (
            <li key={member.user_id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="flex items-center gap-2 truncate text-sm text-white">
                  {member.email}
                  {member.is_protected_owner && <ShieldCheck className="h-4 w-4 shrink-0 text-forge-400" aria-label="Protected Owner" />}
                </p>
                <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-steel-400">
                  {ROLE_LABELS[member.role]} · {member.is_active ? "Active" : "Disabled"} · since {formatDateTime(member.created_at)}
                </p>
              </div>
              {manageable && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Role for ${member.email}`}
                    value={member.role}
                    disabled={pending || assignable.length <= 1}
                    onChange={(e) => run(() => changeStaffRoleAction(member.user_id, e.target.value), "Role updated.")}
                    className="min-h-10 rounded-sm border border-white/15 bg-carbon-950 px-3 text-sm text-white"
                  >
                    {[...new Set([member.role, ...assignable])].map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                  <AdminButton disabled={pending} onClick={() => run(() => setStaffActiveAction(member.user_id, !member.is_active), member.is_active ? "Account disabled." : "Account re-enabled.")}>
                    {member.is_active ? "Disable" : "Enable"}
                  </AdminButton>
                  {confirmRemove === member.user_id ? (
                    <>
                      <AdminButton variant="danger" disabled={pending} onClick={() => run(() => removeStaffAction(member.user_id), "Staff account removed.")}>
                        Confirm removal
                      </AdminButton>
                      <AdminButton variant="ghost" onClick={() => setConfirmRemove(null)}>Cancel</AdminButton>
                    </>
                  ) : (
                    <AdminButton variant="danger" disabled={pending} onClick={() => setConfirmRemove(member.user_id)}>Remove</AdminButton>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
