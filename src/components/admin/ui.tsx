import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CATEGORY_LABELS, NEEDS_CLASSIFICATION_LABEL, type ImageStatus } from "@/lib/cms/constants";
import { cn } from "@/lib/utils";
import type { OfficialCategoryKey } from "@/types";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-forge-500 text-white hover:bg-forge-400 disabled:bg-forge-500/40",
  secondary: "border border-white/15 bg-carbon-900 text-steel-100 hover:border-steel-300/60 hover:text-white",
  ghost: "text-steel-300 hover:bg-white/[0.06] hover:text-white",
  danger: "border border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20",
};

export function AdminButton({
  variant = "secondary",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-sm px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 disabled:cursor-not-allowed disabled:opacity-60",
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

const STATUS_STYLES: Record<ImageStatus, string> = {
  published: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  draft: "border-steel-300/30 bg-white/[0.04] text-steel-200",
  archived: "border-white/10 bg-white/[0.02] text-steel-400",
};

export function StatusBadge({ status }: { status: ImageStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
        STATUS_STYLES[status]
      )}
    >
      {status}
    </span>
  );
}

export function categoryLabel(category: OfficialCategoryKey | null): string {
  return category ? CATEGORY_LABELS[category] : NEEDS_CLASSIFICATION_LABEL;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-industrial text-forge-400">{eyebrow}</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-steel-300">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-md border border-white/10 bg-carbon-900/70", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <h2 className="font-mono text-[11px] uppercase tracking-industrial text-steel-200">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-white/15 px-6 py-10 text-center">
      <p className="font-display text-base font-semibold text-white">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-steel-400">{children}</div>}
    </div>
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}
