import type { Metadata } from "next";
import { TeamManager } from "@/components/admin/TeamManager";
import { PageHeader } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/cms/dal";
import { assignableRoles, can } from "@/lib/cms/permissions";
import { listStaff } from "@/lib/cms/queries";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const session = await requireStaffPage("staff.view");
  const staff = await listStaff();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Team"
        title="Staff accounts"
        description="Accounts are invitation-only. Administrators manage Editors; only the Owner manages Administrators. The protected Owner account cannot be removed or downgraded."
      />
      <TeamManager
        staff={staff}
        actor={{ userId: session.userId, role: session.role }}
        assignable={can(session.role, "staff.invite") ? assignableRoles(session.role) : []}
      />
    </div>
  );
}
