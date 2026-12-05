import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  readonly index?: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly theme?: "dark" | "light";
  readonly align?: "left" | "split" | "editorial";
  readonly className?: string;
}

/**
 * Editorial section header supporting standard left, balanced split, and
 * asymmetric agency editorial (`left cue / right display headline`) layouts.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  theme = "light",
  align = "left",
  className,
}: SectionHeaderProps) {
  if (align === "editorial") {
    return (
      <div
        className={cn(
          "grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-10",
          className
        )}
      >
        <div
          data-gsap="heading"
          className="inline-flex items-center gap-3 pt-1 text-sm font-medium lg:col-span-4"
        >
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

        <div className="lg:col-span-8">
          <h2
            data-gsap="heading"
            className={cn(
              "font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]",
              theme === "dark" ? "text-ink-dark-primary" : "text-ink-primary"
            )}
          >
            {title}
          </h2>
          {description && (
            <p
              data-gsap="heading"
              className={cn(
                "mt-4 max-w-2xl text-base leading-relaxed sm:text-[17px]",
                theme === "dark"
                  ? "text-ink-dark-secondary"
                  : "text-ink-secondary"
              )}
            >
              {description}
            </p>
          )}
        </div>
      </div>
    );
  }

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
        <div
          data-gsap="heading"
          className="inline-flex items-center gap-3 text-sm font-medium"
        >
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
          data-gsap="heading"
          className={cn(
            "mt-3 font-display text-3xl font-medium leading-[1.13] tracking-[-0.025em] sm:text-4xl lg:text-[2.65rem]",
            theme === "dark" ? "text-ink-dark-primary" : "text-ink-primary"
          )}
        >
          {title}
        </h2>
      </div>

      {description && (
        <p
          data-gsap="heading"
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
