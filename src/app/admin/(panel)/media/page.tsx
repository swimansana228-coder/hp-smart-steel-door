import type { Metadata } from "next";
import { MediaLibrary, type MediaFilters } from "@/components/admin/MediaLibrary";
import { PageHeader } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/cms/dal";
import { can } from "@/lib/cms/permissions";
import { listLibraryImages } from "@/lib/cms/queries";

export const metadata: Metadata = { title: "Media library" };

const SORTS = new Set(["manual", "newest", "oldest", "title"]);

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireStaffPage("media.view");
  const params = await searchParams;
  const items = await listLibraryImages();
  const str = (v: unknown, fallback: string) => (typeof v === "string" && v.length < 64 ? v : fallback);

  const filters: MediaFilters = {
    category: str(params.category, "all"),
    status: str(params.status, "all"),
    q: str(params.q, ""),
    sort: (SORTS.has(str(params.sort, "manual")) ? str(params.sort, "manual") : "manual") as MediaFilters["sort"],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Media library"
        title="Project photographs"
        description="Upload, describe, categorise, order and publish photographs. Drafts and originals stay private; only published images appear on the website."
      />
      <MediaLibrary
        items={items}
        initialFilters={filters}
        permissions={{
          canEdit: can(session.role, "media.edit"),
          canPublish: can(session.role, "media.publish"),
          canFeature: can(session.role, "media.feature"),
          canReorder: can(session.role, "media.reorder"),
          canTrash: can(session.role, "media.trash"),
          canRestore: can(session.role, "media.restore"),
          canPrivacyRelease: can(session.role, "media.privacy_release"),
          canUpload: can(session.role, "media.upload"),
        }}
      />
    </div>
  );
}
