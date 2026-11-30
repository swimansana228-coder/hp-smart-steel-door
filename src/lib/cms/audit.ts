import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StaffSession } from "@/lib/cms/dal";

export interface AuditEntry {
  readonly action: string;
  readonly targetType: "image" | "staff" | "system";
  readonly targetId?: string | null;
  readonly metadata?: Record<string, unknown>;
}

/** Appends an immutable audit entry. Failures are logged server-side but never leak to clients. */
export async function writeAudit(
  admin: SupabaseClient,
  actor: Pick<StaffSession, "userId" | "email"> | null,
  entry: AuditEntry
): Promise<void> {
  const { error } = await admin.from("audit_logs").insert({
    actor_id: actor?.userId ?? null,
    actor_email: actor?.email ?? null,
    action: entry.action,
    target_type: entry.targetType,
    target_id: entry.targetId ?? null,
    metadata: entry.metadata ?? {},
  });
  if (error) {
    console.error("[cms] audit log write failed", entry.action, error.message);
  }
}

/** One audit row per affected item, in a single insert. */
export async function writeAuditBatch(
  admin: SupabaseClient,
  actor: Pick<StaffSession, "userId" | "email"> | null,
  entries: readonly AuditEntry[]
): Promise<void> {
  if (entries.length === 0) return;
  const { error } = await admin.from("audit_logs").insert(
    entries.map((entry) => ({
      actor_id: actor?.userId ?? null,
      actor_email: actor?.email ?? null,
      action: entry.action,
      target_type: entry.targetType,
      target_id: entry.targetId ?? null,
      metadata: entry.metadata ?? {},
    }))
  );
  if (error) console.error("[cms] audit batch write failed", error.message);
}

/**
 * Sliding-window rate limit per staff member, counted from audit_logs (works across
 * serverless instances without extra infrastructure).
 */
export async function checkRateLimit(
  admin: SupabaseClient,
  userId: string,
  limit: { readonly actionPrefix: string; readonly max: number; readonly windowSeconds: number },
  incoming = 1
): Promise<{ ok: true } | { ok: false; error: string }> {
  const since = new Date(Date.now() - limit.windowSeconds * 1000).toISOString();
  const { count, error } = await admin
    .from("audit_logs")
    .select("id", { count: "exact", head: true })
    .eq("actor_id", userId)
    .like("action", `${limit.actionPrefix}%`)
    .gte("created_at", since);
  if (error) {
    // Fail closed for safety.
    return { ok: false, error: "Rate limit check failed. Please try again shortly." };
  }
  if ((count ?? 0) + incoming > limit.max) {
    return { ok: false, error: "Too many requests. Please wait a while before trying again." };
  }
  return { ok: true };
}
