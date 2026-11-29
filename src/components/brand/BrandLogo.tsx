"use client";

import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { handleSectionAnchorClick } from "@/lib/navigation";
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
  sm: "h-9 sm:h-10 w-auto",
  md: "h-11 sm:h-12 w-auto",
  lg: "h-16 sm:h-20 w-auto",
};

const badgePadding: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "px-2 py-1.5",
  md: "px-2.5 py-1.5 sm:px-3 sm:py-2",
  lg: "px-3.5 py-2.5 sm:px-4 sm:py-3",
};

const titleSizes: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "text-xs sm:text-sm",
  md: "text-[13px] sm:text-base lg:text-[17px]",
  lg: "text-lg sm:text-xl",
};

/**
 * Renders the official H.P. Smart Steel Door (Pvt) Ltd. emblem with 100% geometric
 * and visual fidelity—never modified in shape or proportions—paired with a crisp
 * brushed-platinum mounting plate on dark surfaces so the original black border
 * and negative-space doorway cutouts stand out with maximum clarity.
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
        "group inline-flex min-w-0 items-center",
        layout === "stacked"
          ? "flex-col text-center gap-4"
          : "flex-row gap-3 sm:gap-4",
        className
      )}
    >
      {/* Official company emblem — exact aspect ratio preserved, framed cleanly for contrast */}
      <div
        className={cn(
          "relative shrink-0 flex items-center justify-center rounded-sm transition-all duration-300",
          theme === "dark"
            ? cn(
                "bg-gradient-to-b from-white via-steel-50 to-steel-200 ring-1 ring-white/30 shadow-[0_4px_18px_rgba(0,0,0,0.45)] group-hover:ring-forge-400/70",
                badgePadding[size]
              )
            : "p-0.5"
        )}
      >
        <Image
          src={siteConfig.logo.emblemPng}
          alt={siteConfig.logo.alt}
          width={siteConfig.logo.width}
          height={siteConfig.logo.height}
          priority={priority}
          className={cn(
            "object-contain select-none transition-transform duration-300 group-hover:scale-[1.02]",
            emblemSizes[size]
          )}
        />
      </div>

      {/* Architectural divider on horizontal lockup */}
      {layout === "horizontal" && (
        <span
          aria-hidden="true"
          className={cn(
            "hidden sm:block h-10 w-px shrink-0",
            theme === "dark" ? "bg-white/15" : "bg-carbon-950/15"
          )}
        />
      )}

      {/* Separate typographic lockup for company name & official tagline */}
      <div
        className={cn(
          "flex min-w-0 flex-col justify-center",
          layout === "stacked" ? "items-center" : "items-start"
        )}
      >
        <div
          className={cn(
            "font-display font-bold uppercase tracking-tight leading-tight",
            theme === "dark" ? "text-white" : "text-carbon-950",
            titleSizes[size]
          )}
        >
          <span>{siteConfig.shortBrandName}</span>{" "}
          <span
            className={cn(
              "inline-block font-semibold text-[0.78em]",
              theme === "dark" ? "text-steel-300" : "text-steel-500"
            )}
          >
            {siteConfig.legalSuffix}
          </span>
        </div>

        {showTagline && (
          <p
            className={cn(
              "mt-1 font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.13em] leading-snug",
              theme === "dark" ? "text-steel-300" : "text-steel-600"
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
      href="/#home"
      onClick={(e) => handleSectionAnchorClick(e, "/#home")}
      aria-label={`${siteConfig.companyName} — Home`}
      className="inline-flex min-w-0 rounded-sm py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forge-500"
    >
      {content}
    </Link>
  );
}
