import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/ui";
import { officialCategories } from "@/config/categories";
import { requireStaffPage } from "@/lib/cms/dal";
import { getDashboardStats } from "@/lib/cms/queries";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireStaffPage("media.view");
  const stats = await getDashboardStats();
  const queue = stats.perCategory["needs-classification"]?.total ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Categories"
        title="Official public categories"
        description="The website has exactly three public product categories. New public categories cannot be created here; changes require the company owner's approval in code and the database constraint."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {officialCategories.map((cat) => {
          const c = stats.perCategory[cat.categoryKey] ?? { published: 0, total: 0 };
          return (
            <Panel key={cat.categoryKey}>
              <p className="font-mono text-[11px] uppercase tracking-industrial text-forge-400">Category {cat.index}</p>
              <h2 className="mt-1 font-display text-xl font-bold text-white">{cat.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-steel-300">{cat.shortDescription}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-white/10 p-3">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-steel-400">Published</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-forge-400">{c.published}</dd>
                </div>
                <div className="rounded-sm border border-white/10 p-3">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-steel-400">Total</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-white">{c.total}</dd>
                </div>
              </dl>
              {c.total === 0 && (
                <p className="mt-3 text-sm text-steel-400">
                  No confirmed photographs yet. The public section shows an &ldquo;awaiting confirmed photography&rdquo; message.
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href={`/admin/media?category=${cat.categoryKey}`} className="inline-flex min-h-10 items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wider text-forge-400 hover:text-forge-300">
                  Manage &amp; reorder <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href={`/admin/media?category=${cat.categoryKey}&status=published`} className="inline-flex min-h-10 items-center font-display text-xs font-semibold uppercase tracking-wider text-steel-300 hover:text-white">
                  Published only
                </Link>
              </div>
            </Panel>
          );
        })}
      </div>

      <Panel title="Internal review queue">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-steel-300">
              <strong className="text-white">Needs Classification</strong> holds photographs whose material (steel or
              aluminium) is not confirmed. They are never shown publicly. An Owner or Administrator confirms the category.
            </p>
          </div>
          <Link href="/admin/media?category=needs-classification" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-sm border border-amber-400/40 px-4 font-display text-xs font-semibold uppercase tracking-wider text-amber-200 hover:bg-amber-400/10">
            Review {queue} photograph(s)
          </Link>
        </div>
      </Panel>
    </div>
  );
}
