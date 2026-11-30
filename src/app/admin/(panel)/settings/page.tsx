import type { Metadata } from "next";
import { Download } from "lucide-react";
import { StorageHealthPanel } from "@/components/admin/StorageHealthPanel";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/cms/dal";
import { can } from "@/lib/cms/permissions";
import { getPortfolioSource } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Settings & backup" };

const linkClass =
  "inline-flex min-h-10 items-center gap-2 rounded-sm border border-white/15 bg-carbon-900 px-4 font-display text-xs font-semibold uppercase tracking-wider text-steel-100 hover:border-forge-500 hover:text-white";

export default async function SettingsPage() {
  const session = await requireStaffPage("backup.export");
  const isOwner = can(session.role, "system.repair");

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Backup & system" description="Export metadata, check storage consistency and review backup limitations." />

      <Panel title="Metadata export">
        <p className="text-sm leading-relaxed text-steel-300">
          Downloads every photograph record (including Trash, private paths and original filenames) for safekeeping.
          Treat the file as confidential.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/admin/api/export?format=json" className={linkClass}><Download className="h-4 w-4" aria-hidden="true" /> JSON</a>
          <a href="/admin/api/export?format=csv" className={linkClass}><Download className="h-4 w-4" aria-hidden="true" /> CSV</a>
        </div>
      </Panel>

      <Panel title="Full media backup">
        <div className="space-y-2 text-sm leading-relaxed text-steel-300">
          <p>
            Originals and published copies are backed up with <code className="font-mono text-forge-300">npm run cms:backup</code>,
            run from a trusted computer that has the server key in <code className="font-mono text-forge-300">.env.local</code>.
            It writes every original, every published WebP, the metadata and SHA-256 checksums into a dated folder.
          </p>
          <p className="rounded-sm border border-amber-400/30 bg-amber-400/[0.06] p-3 text-amber-100">
            Supabase Free plan: there are no restorable automatic database backups or point-in-time recovery, and storage
            files are never included in database backups. This CMS does not perform automatic backups — run the backup
            command on a schedule (for example weekly) and keep copies off-site.
          </p>
        </div>
      </Panel>

      <Panel title="Public website source">
        <p className="text-sm text-steel-300">
          Current source: <strong className="text-white">{getPortfolioSource() === "cms" ? "CMS (live database)" : "Static repository photos (fallback)"}</strong>.
          Switching is controlled by the <code className="font-mono text-forge-300">PORTFOLIO_SOURCE</code> environment variable after the verified migration.
        </p>
      </Panel>

      {isOwner && (
        <Panel title="Storage consistency (Owner)">
          <StorageHealthPanel />
        </Panel>
      )}
    </div>
  );
}
