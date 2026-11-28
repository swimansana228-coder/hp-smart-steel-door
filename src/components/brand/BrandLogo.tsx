import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  readonly theme?: "dark" | "light";
  readonly layout?: "horizontal" | "stacked";
  readonly size?: "sm" | "md" | "lg";
  readonly showTagline?: boolean;
  readonly asLink?: boolean;
  readonly priority?: boolean;
  readonly className?: string;
}

const emblemSizes: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-10 w-auto",
  md: "h-12 sm:h-14 w-auto",
  lg: "h-16 sm:h-20 w-auto",
};

const titleSizes: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "text-sm sm:text-base",
  md: "text-base sm:text-lg",
  lg: "text-lg sm:text-xl",
};

/**
 * Renders the official H.P. Smart Steel Door (Pvt) Ltd. emblem with 100% geometric
 * and visual fidelity alongside separate architectural typography for the company name and tagline.
 */
export function BrandLogo({
  theme = "dark",
  layout = "horizontal",
  size = "md",
  showTagline = true,
  asLink = true,
  priority = false,
  className,
}: BrandLogoProps) {
  const content = (
    <div
      className={cn(
        "group inline-flex items-center",
        layout === "stacked" ? "flex-col text-center gap-3.5" : "flex-row gap-3.5 sm:gap-4",
        className
      )}
    >
      {/* Official company emblem — exact aspect ratio preserved, never cropped or redesigned */}
      <div className="relative shrink-0 flex items-center justify-center">
        <Image
          src={siteConfig.logo.emblemPng}
          alt={siteConfig.logo.alt}
          width={siteConfig.logo.width}
          height={siteConfig.logo.height}
          priority={priority}
          className={cn(
            "object-contain select-none transition-transform duration-300 group-hover:scale-[1.02]",
            theme === "dark" && "drop-shadow-[0_0_1px_rgba(255,255,255,0.22)]",
            emblemSizes[size]
          )}
        />
      </div>

      {/* Architectural divider on horizontal lockup */}
      {layout === "horizontal" && (
        <span
          aria-hidden="true"
          className={cn(
            "hidden xs:block h-9 w-px shrink-0",
            theme === "dark" ? "bg-white/15" : "bg-carbon-950/15"
          )}
        />
      )}

      {/* Separate typographic lockup for company name & official tagline */}
      <div
        className={cn(
          "flex flex-col justify-center",
          layout === "stacked" ? "items-center" : "items-start"
        )}
      >
        <div
          className={cn(
            "font-display font-bold uppercase tracking-tight leading-none",
            theme === "dark" ? "text-steel-50" : "text-carbon-950",
            titleSizes[size]
          )}
        >
          <span>{siteConfig.shortBrandName}</span>{" "}
          <span
            className={cn(
              "font-medium text-[0.78em]",
              theme === "dark" ? "text-steel-300" : "text-steel-500"
            )}
          >
            {siteConfig.legalSuffix}
          </span>
        </div>

        {showTagline && (
          <p
            className={cn(
              "mt-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] leading-none",
              theme === "dark" ? "text-steel-400" : "text-steel-500"
            )}
          >
            <span
              aria-hidden="true"
              className="mr-1.5 inline-block h-1.5 w-1.5 align-middle bg-forge-500"
            />
            {siteConfig.tagline}
          </p>
        )}
      </div>
    </div>
  );

  if (!asLink) {
    return content;
  }

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.companyName} — Home`}
      className="inline-flex rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forge-500"
    >
      {content}
    </Link>
  );
}
