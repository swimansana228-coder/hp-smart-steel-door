import type { StaffRole } from "@/lib/cms/constants";

/**
 * Single source of truth for CMS authorisation. Every server action checks this matrix
 * against the role loaded server-side from `staff_members` — never against browser input.
 */
export type Permission =
  | "media.view"
  | "media.upload"
  | "media.edit"
  | "media.reorder"
  | "media.feature"
  | "media.publish"
  | "media.preview"
  | "media.trash"
  | "media.restore"
  | "media.delete_permanent"
  | "media.privacy_release"
  | "staff.view"
  | "staff.invite"
  | "staff.manage"
  | "enquiries.view"
  | "enquiries.manage"
  | "activity.view"
  | "backup.export"
  | "settings.manage"
  | "system.repair";

const EDITOR: readonly Permission[] = [
  "media.view",
  "media.upload",
  "media.edit",
  "media.reorder",
  "media.feature",
  "media.publish",
  "media.preview",
  "enquiries.view",
  "activity.view",
];

const ADMINISTRATOR: readonly Permission[] = [
  ...EDITOR,
  "media.trash",
  "media.restore",
  "media.delete_permanent",
  "media.privacy_release",
  "enquiries.manage",
  "staff.view",
  "staff.invite",
  "staff.manage",
  "backup.export",
];

const OWNER: readonly Permission[] = [
  ...ADMINISTRATOR,
  "settings.manage",
  "system.repair",
];

const MATRIX: Record<StaffRole, ReadonlySet<Permission>> = {
  owner: new Set(OWNER),
  administrator: new Set(ADMINISTRATOR),
  editor: new Set(EDITOR),
};

export function can(role: StaffRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return MATRIX[role]?.has(permission) ?? false;
}

/** Roles an actor may grant when inviting or changing a staff member. */
export function assignableRoles(actorRole: StaffRole): readonly StaffRole[] {
  switch (actorRole) {
    case "owner":
      return ["owner", "administrator", "editor"];
    case "administrator":
      return ["editor"];
    default:
      return [];
  }
}

export interface StaffActor {
  readonly userId: string;
  readonly role: StaffRole;
}

export interface StaffTarget {
  readonly userId: string;
  readonly role: StaffRole;
  readonly isProtectedOwner: boolean;
}

export type StaffChange =
  | { readonly kind: "role"; readonly newRole: StaffRole }
  | { readonly kind: "deactivate" }
  | { readonly kind: "activate" }
  | { readonly kind: "remove" };

export type Decision = { readonly ok: true } | { readonly ok: false; readonly reason: string };

/**
 * Decides whether `actor` may apply `change` to `target`. Pure, unit-tested.
 * The database independently blocks changes to the protected Owner.
 */
export function canManageStaffMember(
  actor: StaffActor,
  target: StaffTarget,
  change: StaffChange
): Decision {
  if (!can(actor.role, "staff.manage")) {
    return { ok: false, reason: "You do not have permission to manage staff accounts." };
  }
  if (target.isProtectedOwner) {
    return { ok: false, reason: "The protected Owner account cannot be changed, disabled or removed." };
  }
  if (actor.userId === target.userId) {
    return { ok: false, reason: "You cannot change, disable or remove your own account." };
  }

  if (actor.role === "owner") {
    if (change.kind === "role" && !assignableRoles("owner").includes(change.newRole)) {
      return { ok: false, reason: "That role cannot be assigned." };
    }
    return { ok: true };
  }

  // Administrators may only manage Editors and may never promote anyone.
  if (target.role !== "editor") {
    return { ok: false, reason: "Administrators can only manage Editor accounts." };
  }
  if (change.kind === "role" && change.newRole !== "editor") {
    return { ok: false, reason: "Only the Owner can grant Administrator or Owner roles." };
  }
  return { ok: true };
}

export function canInviteRole(actorRole: StaffRole, requested: StaffRole): boolean {
  return can(actorRole, "staff.invite") && assignableRoles(actorRole).includes(requested);
}
