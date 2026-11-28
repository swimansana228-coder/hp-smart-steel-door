import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  readonly index: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly theme?: "dark" | "light";
  readonly align?: "left" | "split";
  readonly className?: string;
}

/**
 * Reusable editorial section header establishing architectural hierarchy
 * across dark charcoal and clean white sections.
 */
export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  theme = "dark",
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        align === "split"
          ? "grid gap-6 lg:grid-cols-12 lg:items-end"
          : "max-w-3xl",
        className
      )}
    >
      <div className={cn(align === "split" && "lg:col-span-7")}>
        <div className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-industrial">
          <span className="text-forge-500">{index}</span>
          <span
            aria-hidden="true"
            className={cn(
              "h-px w-6",
              theme === "dark" ? "bg-white/20" : "bg-carbon-950/20"
            )}
          />
          <span
            className={
              theme === "dark" ? "text-steel-300" : "text-steel-600"
            }
          >
            {eyebrow}
          </span>
        </div>

        <h2
          className={cn(
            "mt-3 font-display text-3xl font-bold tracking-editorial sm:text-4xl lg:text-5xl",
            theme === "dark" ? "text-white" : "text-carbon-950"
          )}
        >
          {title}
        </h2>
      </div>

      {description && (
        <p
          className={cn(
            "text-base leading-relaxed",
            align === "split" ? "lg:col-span-5" : "mt-4",
            theme === "dark" ? "text-steel-400" : "text-steel-500"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
