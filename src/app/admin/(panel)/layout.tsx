import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireStaffPage } from "@/lib/cms/dal";
import { can } from "@/lib/cms/permissions";
import { ADMIN_NAV } from "@/lib/cms/routes";

/** Every page in this group is server-verified (session + active staff row) before rendering. */
export default async function AdminPanelLayout({ children }: Readonly<{ children: ReactNode }>) {
  const session = await requireStaffPage();
  const items = ADMIN_NAV.filter((item) => can(session.role, item.permission)).map(({ href, label }) => ({ href, label }));
  return (
    <AdminShell items={items} email={session.email} role={session.role}>
      {children}
    </AdminShell>
  );
}
