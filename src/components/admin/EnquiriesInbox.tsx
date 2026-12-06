"use client";

import { useMemo, useState, useTransition } from "react";
import {
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";
import { updateEnquiryAction } from "@/app/admin/actions/enquiries";
import { AdminButton, EmptyState, formatDateTime } from "@/components/admin/ui";
import {
  ENQUIRY_CATEGORY_LABELS,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_STATUSES,
  type CustomerEnquiryRecord,
  type EnquiryCategory,
  type EnquiryStatus,
} from "@/lib/enquiries/types";
import { cn } from "@/lib/utils";

const STATUS_BADGE_STYLES: Record<EnquiryStatus, string> = {
  new: "border-forge-500/50 bg-forge-500/15 text-forge-300",
  contacted: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  quoted: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  closed: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  spam: "border-white/10 bg-white/[0.03] text-steel-400",
};

function buildWhatsAppReplyHref(enquiry: CustomerEnquiryRecord): string {
  const digits = enquiry.phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0")
    ? `94${digits.slice(1)}`
    : digits;
  const text = `Hello ${enquiry.customerName}, thank you for contacting H.P. Smart Steel Door (Pvt) Ltd. regarding ${ENQUIRY_CATEGORY_LABELS[enquiry.category]} (Ref: ${enquiry.referenceCode}).`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

function EnquiryRowCard({
  enquiry,
  canManage,
}: {
  readonly enquiry: CustomerEnquiryRecord;
  readonly canManage: boolean;
}) {
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [notes, setNotes] = useState(enquiry.staffNotes ?? "");
  const [savedFlag, setSavedFlag] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const dirty =
    status !== enquiry.status ||
    notes.trim() !== (enquiry.staffNotes ?? "").trim();

  const handleSave = () => {
    setErrorMsg(null);
    setSavedFlag(false);
    startTransition(async () => {
      const res = await updateEnquiryAction({
        referenceCode: enquiry.referenceCode,
        storageBackend: enquiry.storageBackend,
        status,
        staffNotes: notes,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSavedFlag(true);
      window.setTimeout(() => setSavedFlag(false), 3000);
    });
  };

  return (
    <article className="rounded-md border border-white/10 bg-carbon-900/75 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-forge-400">
              {enquiry.referenceCode}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                STATUS_BADGE_STYLES[status]
              )}
            >
              {ENQUIRY_STATUS_LABELS[status]}
            </span>
            <span className="rounded-sm border border-white/10 bg-carbon-950 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-steel-300">
              {ENQUIRY_CATEGORY_LABELS[enquiry.category]}
            </span>
          </div>

          <h3 className="mt-2 font-display text-lg font-semibold text-white">
            {enquiry.customerName}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-steel-300">
            <a
              href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex items-center gap-1.5 tabular-nums hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-steel-400" aria-hidden="true" />
              {enquiry.phone}
            </a>
            {enquiry.email && (
              <a
                href={`mailto:${enquiry.email}`}
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 text-steel-400" aria-hidden="true" />
                {enquiry.email}
              </a>
            )}
            {enquiry.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-steel-400" aria-hidden="true" />
                {enquiry.location}
              </span>
            )}
          </div>
        </div>

        <div className="text-right font-mono text-[11px] text-steel-400">
          <p>{formatDateTime(enquiry.createdAt)}</p>
          <p className="mt-0.5 text-[10px] text-steel-500">
            Source: {enquiry.sourcePath} · Email:{" "}
            {enquiry.emailNotificationStatus === "sent"
              ? "Notified"
              : enquiry.emailNotificationStatus === "failed"
                ? "Failed"
                : "Not configured"}
          </p>
        </div>
      </div>

      {/* Customer Requirement Details */}
      <div className="mt-3.5 rounded-sm border border-white/[0.07] bg-carbon-950/90 p-3.5">
        <p className="font-mono text-[10px] uppercase tracking-wider text-steel-400">
          Requirement details
        </p>
        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-steel-100">
          {enquiry.message}
        </p>
      </div>

      {/* Quick Contact Reply Actions + Status Management */}
      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-white/15 bg-carbon-950 px-3 text-xs font-medium text-steel-100 hover:border-white/35 hover:text-white"
          >
            <Phone className="h-3.5 w-3.5 text-steel-400" aria-hidden="true" />
            Call customer
          </a>
          <a
            href={buildWhatsAppReplyHref(enquiry)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm bg-forge-600 px-3 text-xs font-medium text-white hover:bg-forge-500"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Reply on WhatsApp
          </a>
          {enquiry.email && (
            <a
              href={`mailto:${enquiry.email}?subject=${encodeURIComponent(
                `Re: ${enquiry.referenceCode} — H.P. Smart Steel Door`
              )}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-white/15 bg-carbon-950 px-3 text-xs font-medium text-steel-100 hover:border-white/35 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-steel-400" aria-hidden="true" />
              Email customer
            </a>
          )}
        </div>

        {canManage && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div>
              <label
                htmlFor={`status-${enquiry.referenceCode}`}
                className="block font-mono text-[10px] uppercase tracking-wider text-steel-400"
              >
                Status
              </label>
              <select
                id={`status-${enquiry.referenceCode}`}
                value={status}
                onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
                className="mt-1 min-h-9 rounded-sm border border-white/15 bg-carbon-950 px-2.5 text-xs text-white focus:border-forge-500 focus:outline-none"
              >
                {ENQUIRY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {ENQUIRY_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0 flex-1 sm:w-64">
              <label
                htmlFor={`notes-${enquiry.referenceCode}`}
                className="block font-mono text-[10px] uppercase tracking-wider text-steel-400"
              >
                Internal staff notes
              </label>
              <input
                id={`notes-${enquiry.referenceCode}`}
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Quote sent, callback scheduled..."
                className="mt-1 min-h-9 w-full rounded-sm border border-white/15 bg-carbon-950 px-3 text-xs text-white placeholder:text-steel-500 focus:border-forge-500 focus:outline-none"
              />
            </div>

            <AdminButton
              variant="primary"
              disabled={!dirty || isPending}
              onClick={handleSave}
              className="min-h-9"
            >
              {savedFlag ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Saved
                </>
              ) : isPending ? (
                "Saving..."
              ) : (
                "Update"
              )}
            </AdminButton>
          </div>
        )}
      </div>

      {errorMsg && (
        <p role="alert" className="mt-2.5 text-xs text-red-300">
          {errorMsg}
        </p>
      )}
    </article>
  );
}

export function EnquiriesInbox({
  enquiries,
  canManage,
}: {
  readonly enquiries: readonly CustomerEnquiryRecord[];
  readonly canManage: boolean;
}) {
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<EnquiryCategory | "all">(
    "all"
  );
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.customerName.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        (item.location ?? "").toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, categoryFilter, query]);

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-md border border-white/10 bg-carbon-900/70 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", ...ENQUIRY_STATUSES] as const).map((st) => {
            const active = statusFilter === st;
            const count =
              st === "all"
                ? enquiries.length
                : enquiries.filter((e) => e.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                aria-pressed={active}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-3 font-mono text-[11px] uppercase tracking-wider transition-colors",
                  active
                    ? "border-forge-500 bg-forge-500/15 text-white"
                    : "border-white/10 bg-carbon-950 text-steel-300 hover:border-white/25 hover:text-white"
                )}
              >
                <span>{st === "all" ? "All" : ENQUIRY_STATUS_LABELS[st]}</span>
                <span className="text-steel-400">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by product category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as EnquiryCategory | "all")
            }
            className="min-h-10 rounded-sm border border-white/15 bg-carbon-950 px-3 text-xs text-white focus:border-forge-500 focus:outline-none"
          >
            <option value="all">All categories</option>
            {Object.entries(ENQUIRY_CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-steel-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, ref..."
              className="min-h-10 w-full rounded-sm border border-white/15 bg-carbon-950 pl-9 pr-3 text-xs text-white placeholder:text-steel-500 focus:border-forge-500 focus:outline-none sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState title="No matching enquiries">
          {enquiries.length === 0
            ? "Customer enquiries submitted through the website will appear here automatically."
            : "Adjust the status, category, or search filters to view other enquiries."}
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <EnquiryRowCard
              key={item.referenceCode}
              enquiry={item}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
