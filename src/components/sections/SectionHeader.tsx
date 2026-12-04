import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  readonly index?: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly theme?: "dark" | "light";
  readonly align?: "left" | "split";
  readonly className?: string;
}

/**
 * Editorial section header pairing a 2px industrial-orange hairline rule
 * with calm sentence-case typography on light or matte charcoal surfaces.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  theme = "light",
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        align === "split"
          ? "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10"
          : "max-w-3xl",
        className
      )}
    >
      <div className={cn(align === "split" && "lg:col-span-7")}>
        <div className="inline-flex items-center gap-3 text-sm font-medium">
          <span
            aria-hidden="true"
            className="h-[2px] w-6 shrink-0 bg-forge-500"
          />
          <span
            className={
              theme === "dark" ? "text-ink-dark-secondary" : "text-ink-secondary"
            }
          >
            {eyebrow}
          </span>
        </div>

        <h2
          className={cn(
            "mt-3 font-display text-3xl font-medium leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.625rem]",
            theme === "dark" ? "text-ink-dark-primary" : "text-ink-primary"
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
            theme === "dark" ? "text-ink-dark-secondary" : "text-ink-secondary"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
