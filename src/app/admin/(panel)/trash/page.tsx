import type { Metadata } from "next";
import { TrashList } from "@/components/admin/TrashList";
import { PageHeader } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/cms/dal";
import { can } from "@/lib/cms/permissions";
import { listLibraryImages } from "@/lib/cms/queries";

export const metadata: Metadata = { title: "Trash" };

export default async function TrashPage() {
  const session = await requireStaffPage("media.restore");
  const items = await listLibraryImages({ trash: true });
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trash"
        title="Deleted photographs"
        description="Items in Trash are hidden from the website and can be restored as drafts. Permanent deletion removes the private original and cannot be undone."
      />
      <TrashList items={items} canDeletePermanently={can(session.role, "media.delete_permanent")} />
    </div>
  );
}
