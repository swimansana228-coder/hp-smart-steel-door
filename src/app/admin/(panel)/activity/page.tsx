import type { Metadata } from "next";
import Link from "next/link";
import { ActivityList } from "@/components/admin/ActivityList";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/cms/dal";
import { listActivity } from "@/lib/cms/queries";

export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaffPage("activity.view");
  const params = await searchParams;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(String(params.page ?? "1"), 10) || 1));
  const { rows, hasMore } = await listActivity(page, 50);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Activity"
        title="Staff activity history"
        description="Every sign-in, upload, edit, publication change, deletion and staff change is recorded. Entries cannot be edited or deleted."
      />
      <Panel>
        <ActivityList rows={rows} />
        <div className="mt-4 flex justify-between gap-3">
          {page > 1 ? (
            <Link href={`/admin/activity?page=${page - 1}`} className="inline-flex min-h-10 items-center font-display text-xs font-semibold uppercase tracking-wider text-steel-300 hover:text-white">← Newer</Link>
          ) : <span />}
          {hasMore && (
            <Link href={`/admin/activity?page=${page + 1}`} className="inline-flex min-h-10 items-center font-display text-xs font-semibold uppercase tracking-wider text-forge-400 hover:text-forge-300">Older →</Link>
          )}
        </div>
      </Panel>
    </div>
  );
}
