/** Admin paths reachable without a session (everything else under /admin requires one). */
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/auth/confirm", "/admin/auth/callback"] as const;

export function isPublicAdminPath(pathname: string): boolean {
  return PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", permission: "media.view" },
  { href: "/admin/enquiries", label: "Enquiries", permission: "enquiries.view" },
  { href: "/admin/media", label: "Media Library", permission: "media.view" },
  { href: "/admin/categories", label: "Categories", permission: "media.view" },
  { href: "/admin/team", label: "Team", permission: "staff.view" },
  { href: "/admin/trash", label: "Trash", permission: "media.restore" },
  { href: "/admin/activity", label: "Activity", permission: "activity.view" },
  { href: "/admin/settings", label: "Settings & Backup", permission: "backup.export" },
] as const;
