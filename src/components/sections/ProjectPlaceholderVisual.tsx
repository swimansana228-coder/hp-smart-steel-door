import type { PlaceholderSchematicType } from "@/types";

interface ProjectPlaceholderVisualProps {
  readonly schematicType?: PlaceholderSchematicType;
  readonly slotCode: string;
  readonly categoryLabel: string;
  readonly statusLabel?: string;
}

const categoryNotes: Record<PlaceholderSchematicType, string> = {
  "aluminium-lorry":
    "Custom enclosed and commercial aluminium cargo bodies fabricated to vehicle chassis dimensions. Photographs are being added to our catalogue.",
  "steel-lorry":
    "Custom commercial steel lorry bodies fabricated with in-house forming and welding.",
  "bathroom-door":
    "Custom-framed bathroom doors with decorative upper panels manufactured in our workshop.",
  generic:
    "Custom workshop fabrication tailored to practical commercial or building requirements.",
};

/**
 * Dignified architectural specification plate displayed only when a category
 * does not yet have published photographs in the CMS. Automatically replaced
 * once real photographs are published.
 */
export function ProjectPlaceholderVisual({
  schematicType = "generic",
  slotCode,
  categoryLabel,
  statusLabel = "Photographs coming soon",
}: ProjectPlaceholderVisualProps) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-workshop-plate p-6 text-ink-primary sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-workshop-rule pb-4">
        <span className="inline-flex items-center gap-2.5 text-xs font-medium text-ink-secondary">
          <span aria-hidden="true" className="h-[2px] w-5 bg-forge-500" />
          <span>{statusLabel}</span>
        </span>
        <span className="font-mono text-xs tabular-nums text-ink-muted">
          {slotCode}
        </span>
      </div>

      <div className="my-auto py-6">
        <p className="font-display text-xl font-medium tracking-tight text-ink-primary sm:text-2xl">
          {categoryLabel}
        </p>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-secondary">
          {categoryNotes[schematicType]}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-workshop-rule pt-4 text-xs text-ink-muted">
        <span>H.P. Smart Steel Door · Yakkatuwa workshop</span>
        <span>Built to order</span>
      </div>
    </div>
  );
}
