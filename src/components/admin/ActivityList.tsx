import { EmptyState, formatDateTime } from "@/components/admin/ui";
import type { AuditLogRow } from "@/lib/cms/types";

const ACTION_LABELS: Record<string, string> = {
  "auth.sign_in": "signed in",
  "auth.sign_out": "signed out",
  "auth.sign_in_denied": "sign-in denied",
  "auth.password_set": "set a new password",
  "image.upload": "uploaded",
  "image.upload_rejected": "upload rejected",
  "image.update": "edited",
  "image.publish": "published",
  "image.publish_failed": "publish failed",
  "image.unpublish": "unpublished",
  "image.archive": "archived",
  "image.unarchive": "restored to draft",
  "image.category_change": "changed category",
  "image.feature": "featured",
  "image.unfeature": "unfeatured",
  "image.reorder": "reordered",
  "image.trash": "moved to Trash",
  "image.restore": "restored",
  "image.delete_permanent": "permanently deleted",
  "image.migrate": "imported (migration)",
  "staff.invite": "invited",
  "staff.role_change": "changed role",
  "staff.deactivate": "disabled",
  "staff.activate": "re-enabled",
  "staff.remove": "removed",
  "staff.bootstrap_owner": "bootstrapped the Owner",
  "storage.cleanup_failed": "storage cleanup failed",
  "storage.orphans_removed": "removed orphaned files",
  "backup.export_metadata": "exported metadata",
};

function describe(row: AuditLogRow): string {
  const label = ACTION_LABELS[row.action] ?? row.action;
  const meta = row.metadata ?? {};
  const subject =
    typeof meta.title === "string"
      ? `“${meta.title}”`
      : typeof meta.email === "string"
        ? (meta.email as string)
        : typeof meta.count === "number"
          ? `${meta.count} item(s)`
          : "";
  return subject ? `${label} ${subject}` : label;
}

export function ActivityList({ rows, compact = false }: { rows: readonly AuditLogRow[]; compact?: boolean }) {
  if (rows.length === 0) return <EmptyState title="No activity recorded yet" />;
  return (
    <ol className="divide-y divide-white/[0.06]">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <p className="min-w-0 text-sm text-steel-100">
            <span className="text-white">{row.actor_email ?? "System"}</span>{" "}
            <span className="text-steel-300">{describe(row)}</span>
            {!compact && row.action.endsWith("_failed") && (
              <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-red-300">needs attention</span>
            )}
          </p>
          <time dateTime={row.created_at} className="shrink-0 font-mono text-[11px] text-steel-500">
            {formatDateTime(row.created_at)}
          </time>
        </li>
      ))}
    </ol>
  );
}
