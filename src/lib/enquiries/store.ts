import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StaffSession } from "@/lib/cms/dal";
import { writeAudit } from "@/lib/cms/audit";
import type {
  CustomerEnquiryRecord,
  EmailNotificationStatus,
  EnquiryCategory,
  EnquiryStatus,
} from "@/lib/enquiries/types";
import type { ValidatedEnquiryPayload } from "@/lib/enquiries/validation";
import { generateEnquiryReference } from "@/lib/enquiries/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isCmsConfigured } from "@/lib/supabase/env";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_PER_IP = 5;
const DUPLICATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface DbEnquiryRow {
  id: string;
  reference_code: string;
  category: EnquiryCategory;
  customer_name: string;
  phone: string;
  email: string | null;
  location: string | null;
  message: string;
  source_path: string;
  status: EnquiryStatus;
  staff_notes: string | null;
  dedup_hash: string;
  ip_hash: string | null;
  email_notification_status: EmailNotificationStatus;
  email_notification_error: string | null;
  created_at: string;
  updated_at: string;
}

interface AuditLogLikeRow {
  id: string;
  action: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = error.message ?? "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    /customer_enquiries/i.test(msg) && /does not exist|schema cache/i.test(msg)
  );
}

function mapTableRow(row: DbEnquiryRow): CustomerEnquiryRecord {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    category: row.category,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    location: row.location,
    message: row.message,
    sourcePath: row.source_path,
    status: row.status,
    staffNotes: row.staff_notes,
    emailNotificationStatus: row.email_notification_status,
    emailNotificationError: row.email_notification_error,
    storageBackend: "table",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type CreateEnquiryOutcome =
  | { readonly ok: true; readonly record: CustomerEnquiryRecord }
  | { readonly ok: false; readonly reason: "duplicate"; readonly existingReferenceCode: string }
  | { readonly ok: false; readonly reason: "rate_limited" }
  | { readonly ok: false; readonly reason: "unavailable"; readonly error: string };

async function createViaDedicatedTable(
  admin: SupabaseClient,
  payload: ValidatedEnquiryPayload,
  ipHash: string | null
): Promise<CreateEnquiryOutcome | "table_missing"> {
  const now = Date.now();

  // 1. Check duplicate submission within 15 minutes
  const dupSince = new Date(now - DUPLICATE_WINDOW_MS).toISOString();
  const { data: dupRows, error: dupErr } = await admin
    .from("customer_enquiries")
    .select("reference_code")
    .eq("dedup_hash", payload.dedupHash)
    .gte("created_at", dupSince)
    .order("created_at", { ascending: false })
    .limit(1);

  if (dupErr) {
    if (isMissingTableError(dupErr)) return "table_missing";
    return { ok: false, reason: "unavailable", error: "Could not verify enquiry submission." };
  }

  if (dupRows && dupRows.length > 0) {
    return {
      ok: false,
      reason: "duplicate",
      existingReferenceCode: String(dupRows[0].reference_code),
    };
  }

  // 2. Sliding-window rate limit per IP hash
  if (ipHash) {
    const rateSince = new Date(now - RATE_LIMIT_WINDOW_MS).toISOString();
    const { count, error: rateErr } = await admin
      .from("customer_enquiries")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", rateSince);

    if (rateErr) {
      if (isMissingTableError(rateErr)) return "table_missing";
      return { ok: false, reason: "unavailable", error: "Could not verify rate limit." };
    }
    if ((count ?? 0) >= RATE_LIMIT_MAX_PER_IP) {
      return { ok: false, reason: "rate_limited" };
    }
  }

  const referenceCode = generateEnquiryReference(new Date(now));
  const { data: inserted, error: insertErr } = await admin
    .from("customer_enquiries")
    .insert({
      reference_code: referenceCode,
      category: payload.category,
      customer_name: payload.customerName,
      phone: payload.phone,
      email: payload.email,
      location: payload.location,
      message: payload.message,
      source_path: payload.sourcePath,
      dedup_hash: payload.dedupHash,
      ip_hash: ipHash,
      status: "new",
      email_notification_status: "not_configured",
    })
    .select("*")
    .single<DbEnquiryRow>();

  if (insertErr || !inserted) {
    if (isMissingTableError(insertErr)) return "table_missing";
    return { ok: false, reason: "unavailable", error: "Failed to save enquiry." };
  }

  return { ok: true, record: mapTableRow(inserted) };
}

/**
 * Fallback persistence inside the existing protected `audit_logs` table (which is
 * staff-read-only under RLS and immutable) until the owner runs
 * `supabase/migrations/20261206120000_customer_enquiries.sql`.
 */
async function createViaAuditFallback(
  admin: SupabaseClient,
  payload: ValidatedEnquiryPayload,
  ipHash: string | null
): Promise<CreateEnquiryOutcome> {
  const now = Date.now();
  const since = new Date(now - Math.max(RATE_LIMIT_WINDOW_MS, DUPLICATE_WINDOW_MS)).toISOString();

  const { data: recentLogs, error: queryErr } = await admin
    .from("audit_logs")
    .select("id, action, target_id, metadata, created_at")
    .eq("action", "enquiry.submitted")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(200);

  if (queryErr) {
    return { ok: false, reason: "unavailable", error: "Enquiry store temporarily unavailable." };
  }

  const rows = (recentLogs ?? []) as AuditLogLikeRow[];
  const dup = rows.find((r) => r.metadata?.dedup_hash === payload.dedupHash);
  if (dup) {
    return {
      ok: false,
      reason: "duplicate",
      existingReferenceCode: dup.target_id ?? String(dup.metadata?.reference_code ?? "ENQ"),
    };
  }

  if (ipHash) {
    const ipCount = rows.filter((r) => r.metadata?.ip_hash === ipHash).length;
    if (ipCount >= RATE_LIMIT_MAX_PER_IP) {
      return { ok: false, reason: "rate_limited" };
    }
  }

  const referenceCode = generateEnquiryReference(new Date(now));
  const createdAt = new Date(now).toISOString();

  const { data: inserted, error: insertErr } = await admin
    .from("audit_logs")
    .insert({
      actor_id: null,
      actor_email: payload.email ?? "public-enquiry",
      action: "enquiry.submitted",
      target_type: "system",
      target_id: referenceCode,
      metadata: {
        reference_code: referenceCode,
        category: payload.category,
        customer_name: payload.customerName,
        phone: payload.phone,
        email: payload.email,
        location: payload.location,
        message: payload.message,
        source_path: payload.sourcePath,
        dedup_hash: payload.dedupHash,
        ip_hash: ipHash,
        status: "new",
        email_notification_status: "not_configured",
      },
    })
    .select("id, created_at")
    .single<{ id: string; created_at: string }>();

  if (insertErr || !inserted) {
    return { ok: false, reason: "unavailable", error: "Failed to record customer enquiry." };
  }

  return {
    ok: true,
    record: {
      id: inserted.id,
      referenceCode,
      category: payload.category,
      customerName: payload.customerName,
      phone: payload.phone,
      email: payload.email,
      location: payload.location,
      message: payload.message,
      sourcePath: payload.sourcePath,
      status: "new",
      staffNotes: null,
      emailNotificationStatus: "not_configured",
      emailNotificationError: null,
      storageBackend: "audit_fallback",
      createdAt: inserted.created_at || createdAt,
      updatedAt: inserted.created_at || createdAt,
    },
  };
}

/**
 * Persists a validated customer enquiry securely using Supabase service-role access.
 */
export async function createCustomerEnquiry(
  payload: ValidatedEnquiryPayload,
  ipHash: string | null
): Promise<CreateEnquiryOutcome> {
  if (!isCmsConfigured()) {
    return {
      ok: false,
      reason: "unavailable",
      error: "Enquiry storage is not configured on this environment.",
    };
  }

  const admin = createSupabaseAdminClient();
  const tableOutcome = await createViaDedicatedTable(admin, payload, ipHash);
  if (tableOutcome !== "table_missing") {
    return tableOutcome;
  }

  return createViaAuditFallback(admin, payload, ipHash);
}

/**
 * Records outbound notification email status after creation.
 */
export async function recordEnquiryEmailStatus(
  record: CustomerEnquiryRecord,
  status: EmailNotificationStatus,
  errorText: string | null
): Promise<void> {
  if (!isCmsConfigured()) return;
  const admin = createSupabaseAdminClient();

  if (record.storageBackend === "table") {
    await admin
      .from("customer_enquiries")
      .update({
        email_notification_status: status,
        email_notification_error: errorText,
      })
      .eq("id", record.id);
    return;
  }

  // Append status event cleanly for audit-fallback records
  await admin.from("audit_logs").insert({
    actor_id: null,
    actor_email: "system",
    action: "enquiry.email_status",
    target_type: "system",
    target_id: record.referenceCode,
    metadata: {
      email_notification_status: status,
      email_notification_error: errorText,
    },
  });
}

export interface AdminEnquiriesResult {
  readonly rows: readonly CustomerEnquiryRecord[];
  readonly dedicatedTableActive: boolean;
  readonly counts: {
    readonly total: number;
    readonly newCount: number;
    readonly contactedCount: number;
    readonly quotedCount: number;
    readonly closedCount: number;
  };
}

function reconstructAuditEnquiries(logs: readonly AuditLogLikeRow[]): CustomerEnquiryRecord[] {
  const byRef = new Map<string, CustomerEnquiryRecord>();

  // Process oldest to newest so status/email updates override initial submission cleanly
  const chronological = [...logs].reverse();
  for (const log of chronological) {
    const ref = log.target_id ?? String(log.metadata?.reference_code ?? "");
    if (!ref) continue;

    if (log.action === "enquiry.submitted") {
      const m = log.metadata ?? {};
      byRef.set(ref, {
        id: log.id,
        referenceCode: ref,
        category: (m.category as EnquiryCategory) || "general",
        customerName: String(m.customer_name ?? "Unknown"),
        phone: String(m.phone ?? ""),
        email: typeof m.email === "string" && m.email ? m.email : null,
        location: typeof m.location === "string" && m.location ? m.location : null,
        message: String(m.message ?? ""),
        sourcePath: typeof m.source_path === "string" ? m.source_path : "/",
        status: (m.status as EnquiryStatus) || "new",
        staffNotes: typeof m.staff_notes === "string" ? m.staff_notes : null,
        emailNotificationStatus:
          (m.email_notification_status as EmailNotificationStatus) || "not_configured",
        emailNotificationError:
          typeof m.email_notification_error === "string" ? m.email_notification_error : null,
        storageBackend: "audit_fallback",
        createdAt: log.created_at,
        updatedAt: log.created_at,
      });
    } else if (log.action === "enquiry.status_updated") {
      const existing = byRef.get(ref);
      if (existing) {
        const m = log.metadata ?? {};
        byRef.set(ref, {
          ...existing,
          status: (m.status as EnquiryStatus) || existing.status,
          staffNotes:
            typeof m.staff_notes === "string" ? m.staff_notes : existing.staffNotes,
          updatedAt: log.created_at,
        });
      }
    } else if (log.action === "enquiry.email_status") {
      const existing = byRef.get(ref);
      if (existing) {
        const m = log.metadata ?? {};
        byRef.set(ref, {
          ...existing,
          emailNotificationStatus:
            (m.email_notification_status as EmailNotificationStatus) ||
            existing.emailNotificationStatus,
          emailNotificationError:
            typeof m.email_notification_error === "string"
              ? m.email_notification_error
              : existing.emailNotificationError,
        });
      }
    }
  }

  return Array.from(byRef.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Lists customer enquiries for the authenticated private /admin dashboard.
 * Caller MUST verify `requireStaffPage("enquiries.view")` first.
 */
export async function listAdminEnquiries(limit = 200): Promise<AdminEnquiriesResult> {
  if (!isCmsConfigured()) {
    return {
      rows: [],
      dedicatedTableActive: false,
      counts: { total: 0, newCount: 0, contactedCount: 0, quotedCount: 0, closedCount: 0 },
    };
  }

  const admin = createSupabaseAdminClient();
  let dedicatedTableActive = true;
  const combined = new Map<string, CustomerEnquiryRecord>();

  const { data: tableRows, error: tableErr } = await admin
    .from("customer_enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (tableErr) {
    if (isMissingTableError(tableErr)) {
      dedicatedTableActive = false;
    }
  } else {
    for (const row of (tableRows ?? []) as DbEnquiryRow[]) {
      const mapped = mapTableRow(row);
      combined.set(mapped.referenceCode, mapped);
    }
  }

  // Merge any compatibility fallback submissions so zero enquiries are ever lost across migration
  const { data: logRows } = await admin
    .from("audit_logs")
    .select("id, action, target_id, metadata, created_at")
    .in("action", ["enquiry.submitted", "enquiry.status_updated", "enquiry.email_status"])
    .order("created_at", { ascending: false })
    .limit(1000);

  if (logRows && logRows.length > 0) {
    for (const rec of reconstructAuditEnquiries(logRows as AuditLogLikeRow[])) {
      if (!combined.has(rec.referenceCode)) {
        combined.set(rec.referenceCode, rec);
      }
    }
  }

  const rows = Array.from(combined.values())
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  return {
    rows,
    dedicatedTableActive,
    counts: {
      total: rows.length,
      newCount: rows.filter((r) => r.status === "new").length,
      contactedCount: rows.filter((r) => r.status === "contacted").length,
      quotedCount: rows.filter((r) => r.status === "quoted").length,
      closedCount: rows.filter((r) => r.status === "closed").length,
    },
  };
}

/**
 * Updates status & internal staff notes for an enquiry from the authenticated admin panel.
 */
export async function updateAdminEnquiry(
  actor: StaffSession,
  input: {
    readonly referenceCode: string;
    readonly storageBackend: "table" | "audit_fallback";
    readonly status: EnquiryStatus;
    readonly staffNotes: string | null;
  }
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createSupabaseAdminClient();

  if (input.storageBackend === "table") {
    const { error } = await admin
      .from("customer_enquiries")
      .update({
        status: input.status,
        staff_notes: input.staffNotes,
        updated_by: actor.userId,
      })
      .eq("reference_code", input.referenceCode);

    if (error) {
      return { ok: false, error: "Could not update enquiry status." };
    }

    await writeAudit(admin, actor, {
      action: "enquiry.status_updated",
      targetType: "system",
      targetId: input.referenceCode,
      metadata: {
        status: input.status,
        hasNotes: Boolean(input.staffNotes),
      },
    });
    return { ok: true };
  }

  // Append status transition event for compatibility-mode records
  const { error } = await admin.from("audit_logs").insert({
    actor_id: actor.userId,
    actor_email: actor.email,
    action: "enquiry.status_updated",
    target_type: "system",
    target_id: input.referenceCode,
    metadata: {
      status: input.status,
      staff_notes: input.staffNotes ?? "",
    },
  });

  if (error) {
    return { ok: false, error: "Could not update enquiry status." };
  }

  return { ok: true };
}
