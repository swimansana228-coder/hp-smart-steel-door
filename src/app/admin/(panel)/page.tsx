import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { ActivityList } from "@/components/admin/ActivityList";
import { categoryLabel, EmptyState, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { CATEGORY_LABELS, CMS_CATEGORIES } from "@/lib/cms/constants";
import { requireStaffPage } from "@/lib/cms/dal";
import { getDashboardStats, listActivity, listAwaitingReview, listRecentImages } from "@/lib/cms/queries";
import { ENQUIRY_CATEGORY_LABELS } from "@/lib/enquiries/types";
import { listAdminEnquiries } from "@/lib/enquiries/store";
import { getPortfolioSource } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Dashboard" };

function Stat({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "accent" | "warn" }) {
  return (
    <div className="rounded-md border border-white/10 bg-carbon-900/70 p-4">
      <p className="font-mono text-[11px] uppercase tracking-wider text-steel-400">{label}</p>
      <p
        className={
          tone === "accent"
            ? "mt-2 font-display text-3xl font-bold text-forge-400"
            : tone === "warn"
              ? "mt-2 font-display text-3xl font-bold text-amber-300"
              : "mt-2 font-display text-3xl font-bold text-white"
        }
      >
        {value}
      </p>
    </div>
  );
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireStaffPage("media.view");
  const params = await searchParams;
  const [stats, recent, review, activity, enquiries] = await Promise.all([
    getDashboardStats(),
    listRecentImages(8),
    listAwaitingReview(8),
    listActivity(1, 8),
    listAdminEnquiries(5),
  ]);
  const cmsLive = getPortfolioSource() === "cms";

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Portfolio dashboard"
        description="Manage project photographs for Steel Lorry Bodies, Aluminium Lorry Bodies and Bathroom Doors."
        actions={
          <Link
            href="/admin/media"
            className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-forge-500 px-4 font-display text-xs font-semibold uppercase tracking-wider text-white hover:bg-forge-400"
          >
            Open media library <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      {params.denied === "1" && (
        <p role="alert" className="rounded-sm border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          Your role ({session.role}) does not have access to that page.
        </p>
      )}

      {!cmsLive && (
        <p className="flex items-start gap-3 rounded-sm border border-white/12 bg-carbon-900 px-4 py-3 text-sm text-steel-300">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-forge-400" aria-hidden="true" />
          The public website is still showing the original static portfolio (PORTFOLIO_SOURCE is not
          &quot;cms&quot;). Changes made here go live after the verified cut-over described in the setup guide.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <Stat label="New enquiries" value={enquiries.counts.newCount} tone="accent" />
        <Stat label="Total photographs" value={stats.total} />
        <Stat label="Published" value={stats.published} />
        <Stat label="Drafts" value={stats.drafts} />
        <Stat label="Awaiting review" value={stats.needsClassification + stats.privacyHolds} tone="warn" />
      </div>

      {enquiries.rows.length > 0 && (
        <Panel
          title="Latest customer enquiries"
          action={
            <Link
              href="/admin/enquiries"
              className="font-mono text-[11px] uppercase tracking-wider text-forge-400 hover:text-forge-300"
            >
              Open inbox ({enquiries.counts.total})
            </Link>
          }
        >
          <ul className="divide-y divide-white/[0.06]">
            {enquiries.rows.slice(0, 4).map((enq) => (
              <li
                key={enq.referenceCode}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs text-forge-400">
                    {enq.referenceCode}
                  </span>{" "}
                  <span className="text-sm font-medium text-white">
                    {enq.customerName}
                  </span>{" "}
                  <span className="text-xs text-steel-400">({enq.phone})</span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
                  {ENQUIRY_CATEGORY_LABELS[enq.category]} · {enq.status}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Photographs per category" className="xl:col-span-1">
          <ul className="divide-y divide-white/[0.06]">
            {CMS_CATEGORIES.map((key) => {
              const c = stats.perCategory[key] ?? { published: 0, total: 0 };
              return (
                <li key={key} className="flex items-center justify-between gap-3 py-3">
                  <Link href={`/admin/media?category=${key}`} className="text-sm text-steel-100 hover:text-white">
                    {CATEGORY_LABELS[key]}
                  </Link>
                  <span className="font-mono text-xs text-steel-300">
                    <span className="text-forge-400">{c.published}</span> / {c.total}
                  </span>
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-3 py-3">
              <Link href="/admin/media?category=needs-classification" className="text-sm text-amber-200 hover:text-amber-100">
                Needs Classification (internal)
              </Link>
              <span className="font-mono text-xs text-amber-200">{stats.needsClassification}</span>
            </li>
          </ul>
          <p className="mt-3 font-mono text-[11px] text-steel-500">Published / total (excluding Trash: {stats.inTrash})</p>
        </Panel>

        <Panel title="Recently added" className="xl:col-span-2">
          {recent.length === 0 ? (
            <EmptyState title="No photographs yet">Upload photographs from the media library or run the migration.</EmptyState>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {recent.map((item) => (
                <li key={item.id} className="overflow-hidden rounded-sm border border-white/10 bg-carbon-950">
                  <div className="relative aspect-[4/3] bg-carbon-950">
                    {item.previewUrl && (
                      <Image src={item.previewUrl} alt={item.altText} fill sizes="200px" unoptimized className="object-contain" />
                    )}
                  </div>
                  <div className="space-y-1 p-2">
                    <p className="truncate text-xs text-steel-100" title={item.title}>{item.title}</p>
                    <StatusBadge status={item.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title="Awaiting review"
          action={<Link href="/admin/media?status=review" className="font-mono text-[11px] uppercase tracking-wider text-forge-400 hover:text-forge-300">View all</Link>}
        >
          {review.length === 0 ? (
            <EmptyState title="Nothing awaiting review" />
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {review.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate text-sm text-steel-100">{item.title}</span>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-amber-200">
                    {item.privacyReviewRequired ? "Privacy hold" : categoryLabel(item.category)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel
          title="Recent staff activity"
          action={<Link href="/admin/activity" className="font-mono text-[11px] uppercase tracking-wider text-forge-400 hover:text-forge-300">Full history</Link>}
        >
          <ActivityList rows={activity.rows} compact />
        </Panel>
      </div>
    </div>
  );
}
