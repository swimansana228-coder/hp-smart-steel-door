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
  readonly compactMobile?: boolean;
  readonly asLink?: boolean;
  readonly priority?: boolean;
  readonly className?: string;
}

const emblemSizes: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-9 w-auto",
  md: "h-11 w-auto",
  lg: "h-14 sm:h-16 w-auto",
};

const darkPlatePadding: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "px-2 py-1.5",
  md: "px-2.5 py-2",
  lg: "px-3 py-2.5",
};

const titleSizes: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg sm:text-xl",
};

/**
 * Renders the official H.P. Smart Steel Door (Pvt) Ltd. emblem with exact original
 * geometry and proportions. On light surfaces the emblem sits directly on the canvas;
 * on dark surfaces it rests on a flat solid white mounting plate for contrast.
 */
export function BrandLogo({
  theme = "light",
  layout = "horizontal",
  size = "md",
  showTagline = true,
  compactMobile = false,
  asLink = true,
  priority = false,
  className,
}: BrandLogoProps) {
  const content = (
    <div
      className={cn(
        "inline-flex min-w-0 items-center",
        layout === "stacked"
          ? "flex-col gap-4 text-center"
          : compactMobile
            ? "flex-row gap-2.5 sm:gap-3"
            : "flex-row gap-3",
        className
      )}
    >
      {/* Official company emblem — exact aspect ratio and artwork preserved */}
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center",
          theme === "dark" &&
            cn("rounded-lg bg-white ring-1 ring-white/15", darkPlatePadding[size])
        )}
      >
        <Image
          src={siteConfig.logo.emblemPng}
          alt={siteConfig.logo.alt}
          width={siteConfig.logo.width}
          height={siteConfig.logo.height}
          priority={priority}
          className={cn(
            "select-none object-contain",
            compactMobile ? "h-8 w-auto sm:h-9" : emblemSizes[size]
          )}
        />
      </div>

      {/* Company name & official tagline */}
      <div
        className={cn(
          "flex min-w-0 flex-col justify-center",
          layout === "stacked" ? "items-center" : "items-start"
        )}
      >
        <div
          className={cn(
            "truncate font-display font-semibold leading-tight tracking-tight",
            theme === "dark" ? "text-ink-dark-primary" : "text-ink-primary",
            titleSizes[size]
          )}
        >
          <span>{siteConfig.shortBrandName}</span>
          <span
            className={cn(
              "ml-1 font-normal text-[0.85em]",
              compactMobile ? "hidden sm:inline-block" : "inline-block",
              theme === "dark" ? "text-ink-dark-muted" : "text-ink-muted"
            )}
          >
            {siteConfig.legalSuffix}
          </span>
        </div>

        {showTagline && (
          <p
            className={cn(
              "mt-0.5 text-xs leading-snug",
              theme === "dark" ? "text-ink-dark-secondary" : "text-ink-secondary"
            )}
          >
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
      className="inline-flex min-w-0 rounded-lg py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forge-500"
    >
      {content}
    </Link>
  );
}
