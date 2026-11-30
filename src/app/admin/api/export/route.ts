import { NextResponse, type NextRequest } from "next/server";
import { writeAudit } from "@/lib/cms/audit";
import { authorize } from "@/lib/cms/dal";
import type { CmsImageRow } from "@/lib/cms/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const EXPORT_COLUMNS = [
  "id", "title", "description", "alt_text", "category", "status", "project_stage",
  "private_storage_path", "preview_storage_path", "public_storage_path", "original_filename",
  "mime_type", "file_size", "width", "height", "public_width", "public_height", "content_hash",
  "source_key", "sort_order", "is_featured", "privacy_review_required", "hold_reason",
  "created_at", "updated_at", "published_at", "deleted_at",
] as const satisfies readonly (keyof CmsImageRow)[];

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  // Neutralise spreadsheet formula injection.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Owner / Administrator metadata backup (JSON or CSV). Includes Trash items. */
export async function GET(request: NextRequest) {
  const auth = await authorize("backup.export");
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 403 });

  const format = request.nextUrl.searchParams.get("format") === "csv" ? "csv" : "json";
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("project_images")
    .select(EXPORT_COLUMNS.join(","))
    .order("category", { ascending: true, nullsFirst: true })
    .order("sort_order", { ascending: true });
  if (error) return NextResponse.json({ error: "Export failed." }, { status: 500 });

  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  await writeAudit(admin, auth.session, {
    action: "backup.export_metadata",
    targetType: "system",
    metadata: { format, rows: rows.length },
  });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const headers = {
    "Cache-Control": "private, no-store",
    "Content-Disposition": `attachment; filename="hp-smart-steel-door-cms-${stamp}.${format}"`,
  };
  if (format === "csv") {
    const csv = [EXPORT_COLUMNS.join(","), ...rows.map((r) => EXPORT_COLUMNS.map((c) => csvCell(r[c])).join(","))].join("\r\n");
    return new NextResponse(csv, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
  }
  return new NextResponse(
    JSON.stringify({ exportedAt: new Date().toISOString(), count: rows.length, images: rows }, null, 2),
    { headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } }
  );
}
