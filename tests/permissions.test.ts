import { describe, expect, it } from "vitest";
import { assignableRoles, can, canInviteRole, canManageStaffMember } from "@/lib/cms/permissions";

const owner = { userId: "owner-1", role: "owner" as const };
const admin = { userId: "admin-1", role: "administrator" as const };
const editor = { userId: "editor-1", role: "editor" as const };
const protectedOwner = { userId: "owner-1", role: "owner" as const, isProtectedOwner: true };

describe("role permission matrix", () => {
  it("Owner has full control", () => {
    for (const p of ["media.delete_permanent", "staff.manage", "settings.manage", "system.repair", "backup.export"] as const) {
      expect(can("owner", p)).toBe(true);
    }
  });

  it("Administrator manages media and editors but not system settings", () => {
    expect(can("administrator", "media.publish")).toBe(true);
    expect(can("administrator", "media.trash")).toBe(true);
    expect(can("administrator", "media.restore")).toBe(true);
    expect(can("administrator", "media.delete_permanent")).toBe(true);
    expect(can("administrator", "staff.invite")).toBe(true);
    expect(can("administrator", "settings.manage")).toBe(false);
    expect(can("administrator", "system.repair")).toBe(false);
  });

  it("Editor can upload, edit, categorise, reorder, feature, publish and preview", () => {
    for (const p of ["media.upload", "media.edit", "media.reorder", "media.feature", "media.publish", "media.preview"] as const) {
      expect(can("editor", p)).toBe(true);
    }
  });

  it("Editor cannot manage staff, settings, trash or permanently delete", () => {
    for (const p of ["staff.invite", "staff.manage", "staff.view", "settings.manage", "media.delete_permanent", "media.trash", "media.privacy_release", "backup.export"] as const) {
      expect(can("editor", p)).toBe(false);
    }
  });

  it("unknown / missing roles get nothing", () => {
    expect(can(null, "media.view")).toBe(false);
    expect(can(undefined, "media.view")).toBe(false);
    expect(can("superuser" as never, "media.view")).toBe(false);
  });
});

describe("staff invitations", () => {
  it("Editors cannot invite anyone", () => {
    expect(canInviteRole("editor", "editor")).toBe(false);
    expect(assignableRoles("editor")).toEqual([]);
  });
  it("Administrators can only invite Editors", () => {
    expect(canInviteRole("administrator", "editor")).toBe(true);
    expect(canInviteRole("administrator", "administrator")).toBe(false);
    expect(canInviteRole("administrator", "owner")).toBe(false);
  });
  it("Owner can invite every role", () => {
    expect(canInviteRole("owner", "administrator")).toBe(true);
    expect(canInviteRole("owner", "owner")).toBe(true);
  });
});

describe("staff management and Owner protection", () => {
  const editorTarget = { userId: "editor-1", role: "editor" as const, isProtectedOwner: false };
  const adminTarget = { userId: "admin-1", role: "administrator" as const, isProtectedOwner: false };

  it("nobody can remove, disable or downgrade the protected Owner", () => {
    for (const actor of [owner, admin, { userId: "owner-2", role: "owner" as const }]) {
      expect(canManageStaffMember(actor, protectedOwner, { kind: "remove" }).ok).toBe(false);
      expect(canManageStaffMember(actor, protectedOwner, { kind: "deactivate" }).ok).toBe(false);
      expect(canManageStaffMember(actor, protectedOwner, { kind: "role", newRole: "editor" }).ok).toBe(false);
    }
  });

  it("non-owners cannot remove an Owner", () => {
    const otherOwner = { userId: "owner-2", role: "owner" as const, isProtectedOwner: false };
    expect(canManageStaffMember(admin, otherOwner, { kind: "remove" }).ok).toBe(false);
    expect(canManageStaffMember(editor, otherOwner, { kind: "remove" }).ok).toBe(false);
  });

  it("Administrators manage Editors but cannot promote them", () => {
    expect(canManageStaffMember(admin, editorTarget, { kind: "deactivate" }).ok).toBe(true);
    expect(canManageStaffMember(admin, editorTarget, { kind: "remove" }).ok).toBe(true);
    expect(canManageStaffMember(admin, editorTarget, { kind: "role", newRole: "administrator" }).ok).toBe(false);
    expect(canManageStaffMember(admin, adminTarget, { kind: "deactivate" }).ok).toBe(false);
  });

  it("Editors cannot manage anyone", () => {
    expect(canManageStaffMember(editor, { ...editorTarget, userId: "editor-2" }, { kind: "remove" }).ok).toBe(false);
  });

  it("no one can change their own account (prevents self-escalation / lock-out)", () => {
    const self = { userId: "owner-1", role: "owner" as const, isProtectedOwner: false };
    expect(canManageStaffMember(owner, self, { kind: "role", newRole: "editor" }).ok).toBe(false);
    expect(canManageStaffMember(admin, { ...adminTarget }, { kind: "role", newRole: "owner" }).ok).toBe(false);
  });

  it("Owner can change Administrator roles", () => {
    expect(canManageStaffMember(owner, adminTarget, { kind: "role", newRole: "editor" }).ok).toBe(true);
  });
});
