import type { Metadata } from "next";
import { Mail, ShieldAlert } from "lucide-react";
import { EnquiriesInbox } from "@/components/admin/EnquiriesInbox";
import { PageHeader } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/cms/dal";
import { can } from "@/lib/cms/permissions";
import { isEnquiryEmailConfigured } from "@/lib/enquiries/mailer";
import { listAdminEnquiries } from "@/lib/enquiries/store";

export const metadata: Metadata = { title: "Customer Enquiries" };

export default async function AdminEnquiriesPage() {
  const session = await requireStaffPage("enquiries.view");
  const [{ rows, dedicatedTableActive, counts }, emailConfigured] = [
    await listAdminEnquiries(250),
    isEnquiryEmailConfigured(),
  ];

  const canManage = can(session.role, "enquiries.manage");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer Leads"
        title="Website enquiries"
        description="Review and track customer enquiries submitted for Steel Lorry Bodies, Aluminium Lorry Bodies, and Bathroom Doors."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-md border border-white/10 bg-carbon-900/70 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-steel-400">
            New enquiries
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-forge-400">
            {counts.newCount}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-carbon-900/70 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-steel-400">
            Contacted
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {counts.contactedCount}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-carbon-900/70 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-steel-400">
            Quoted
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-amber-300">
            {counts.quotedCount}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-carbon-900/70 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-steel-400">
            Total recorded
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {counts.total}
          </p>
        </div>
      </div>

      {!dedicatedTableActive && (
        <div className="flex items-start gap-3 rounded-sm border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            Running in compatibility storage mode (secure RLS-protected Supabase log storage). Run{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono">
              supabase/migrations/20261206120000_customer_enquiries.sql
            </code>{" "}
            in the Supabase SQL Editor to enable the dedicated{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono">
              customer_enquiries
            </code>{" "}
            table.
          </p>
        </div>
      )}

      {!emailConfigured && (
        <div className="flex items-start gap-3 rounded-sm border border-white/12 bg-carbon-900 px-4 py-3 text-xs leading-relaxed text-steel-300">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forge-400" aria-hidden="true" />
          <p>
            Outbound email notifications to <strong className="text-white">lakmalph@gmail.com</strong> are
            waiting for <code className="font-mono text-steel-200">RESEND_API_KEY</code> or{" "}
            <code className="font-mono text-steel-200">SMTP_HOST / SMTP_USER / SMTP_PASS</code> in
            Netlify environment variables (see <code className="font-mono text-steel-200">docs/ENQUIRY_SETUP.md</code>).
            All website enquiries are already stored securely here.
          </p>
        </div>
      )}

      <EnquiriesInbox enquiries={rows} canManage={canManage} />
    </div>
  );
}
