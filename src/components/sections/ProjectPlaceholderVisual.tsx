import { cn } from "@/lib/utils";
import type { PlaceholderSchematicType } from "@/types";

interface ProjectPlaceholderVisualProps {
  readonly schematicType?: PlaceholderSchematicType;
  readonly slotCode: string;
  readonly categoryLabel: string;
  readonly statusLabel?: string;
  readonly theme?: "light" | "dark";
}

const categorySpecs: Record<
  PlaceholderSchematicType,
  {
    readonly summary: string;
    readonly highlights: readonly string[];
  }
> = {
  "aluminium-lorry": {
    summary:
      "Custom enclosed and commercial aluminium cargo bodies built to light and medium vehicle chassis with neat panelling and practical loading access.",
    highlights: [
      "Tailored to vehicle chassis model",
      "Neat panel joinery & rear/side doors",
      "Photographs currently being added to our catalogue",
    ],
  },
  "steel-lorry": {
    summary:
      "Custom commercial steel lorry bodies fabricated with in-house forming and welding.",
    highlights: [
      "Open, drop-side & enclosed cargo configurations",
      "In-house sheet steel forming & welding",
      "Built at our Yakkatuwa workshop",
    ],
  },
  "bathroom-door": {
    summary:
      "Custom-framed bathroom doors combining decorative upper artwork panels and dark lower panels.",
    highlights: [
      "Custom doorway frame assembly",
      "Choice of decorative upper panel motifs",
      "Residential & commercial washroom fitment",
    ],
  },
  generic: {
    summary:
      "Custom workshop fabrication tailored to practical commercial or building requirements.",
    highlights: [
      "In-house forming and assembly",
      "Measured to fit actual installation requirements",
    ],
  },
};

/**
 * Honest architectural specification plate rendered only when a category does
 * not yet have published CMS photographs. Automatically replaced by real
 * photography once images are published in `/admin`.
 */
export function ProjectPlaceholderVisual({
  schematicType = "generic",
  slotCode,
  categoryLabel,
  statusLabel = "Photographs coming soon",
  theme = "light",
}: ProjectPlaceholderVisualProps) {
  const spec = categorySpecs[schematicType];
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col justify-between p-6 sm:p-8",
        isDark
          ? "bg-charcoal-900 text-ink-dark-primary"
          : "bg-workshop-plate text-ink-primary"
      )}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-b pb-4",
          isDark ? "border-white/10" : "border-workshop-rule"
        )}
      >
        <span
          className={cn(
            "inline-flex items-center gap-2.5 text-xs font-medium",
            isDark ? "text-ink-dark-secondary" : "text-ink-secondary"
          )}
        >
          <span aria-hidden="true" className="h-[2px] w-5 bg-forge-500" />
          <span>{statusLabel}</span>
        </span>
        <span
          className={cn(
            "font-mono text-xs tabular-nums",
            isDark ? "text-ink-dark-muted" : "text-ink-muted"
          )}
        >
          {slotCode}
        </span>
      </div>

      <div className="my-auto py-6">
        <p
          className={cn(
            "font-display text-xl font-medium tracking-tight sm:text-2xl",
            isDark ? "text-white" : "text-ink-primary"
          )}
        >
          {categoryLabel}
        </p>
        <p
          className={cn(
            "mt-2.5 max-w-lg text-sm leading-relaxed",
            isDark ? "text-ink-dark-secondary" : "text-ink-secondary"
          )}
        >
          {spec.summary}
        </p>

        <ul
          className={cn(
            "mt-5 divide-y border-t",
            isDark
              ? "divide-white/10 border-white/10"
              : "divide-workshop-rule border-workshop-rule"
          )}
        >
          {spec.highlights.map((item) => (
            <li
              key={item}
              className={cn(
                "py-2.5 text-xs sm:text-sm",
                isDark ? "text-ink-dark-secondary" : "text-ink-secondary"
              )}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs",
          isDark
            ? "border-white/10 text-ink-dark-muted"
            : "border-workshop-rule text-ink-muted"
        )}
      >
        <span>H.P. Smart Steel Door · Yakkatuwa workshop</span>
        <span>Built to order</span>
      </div>
    </div>
  );
}
