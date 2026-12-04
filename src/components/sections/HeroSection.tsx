"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { Button } from "@/components/ui/Button";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { ServiceShowcase } from "@/types";

export interface HeroFeaturePhoto {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly caption: string;
}

const FALLBACK_WORKSHOP_PHOTO: HeroFeaturePhoto = {
  src: "/images/workshop-interior.png",
  alt: "Interior of the H.P. Smart Steel Door manufacturing workshop in Kurundugahahetekma, Yakkatuwa",
  width: 1672,
  height: 941,
  title: "Kurundugahahetekma manufacturing workshop",
  caption: "Inside our workshop · Yakkatuwa, Sri Lanka",
};

/**
 * Bright workshop-concrete editorial hero leading with authentic company
 * photography (best suitable published Steel Lorry Body from Supabase CMS,
 * falling back to `workshop-interior.png`) and an interactive category index.
 */
export function HeroSection({
  divisions: divisionsProp,
  heroPhoto,
}: {
  readonly divisions?: readonly ServiceShowcase[];
  readonly heroPhoto?: HeroFeaturePhoto | null;
} = {}) {
  const prefersReducedMotion = useReducedMotion();
  const { hero, contact } = siteConfig;
  const divisions = divisionsProp ?? siteConfig.divisions;

  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const defaultPhoto =
    heroPhoto && !heroImageFailed ? heroPhoto : FALLBACK_WORKSHOP_PHOTO;
  const activeDivision =
    activeStageIndex !== null ? divisions[activeStageIndex] : null;

  const railGridCols =
    divisions.length === 3
      ? "sm:grid-cols-3"
      : divisions.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  const activeIsPortrait = Boolean(
    activeDivision?.image &&
      activeDivision.image.height > activeDivision.image.width
  );

  const isWorkshopFallback = !activeDivision && defaultPhoto.src === FALLBACK_WORKSHOP_PHOTO.src;

  return (
    <section
      id="home"
      className="border-b border-workshop-rule bg-workshop-concrete"
    >
      <Container className="py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.36,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-secondary">
              <span
                aria-hidden="true"
                className="h-[2px] w-6 shrink-0 bg-forge-500"
              />
              <span>{hero.eyebrow}</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-medium leading-[1.1] tracking-tight text-ink-primary sm:text-5xl lg:text-[3.25rem]">
              {hero.headline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {hero.supportingText}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3 xs:flex-row sm:items-center">
              <Button href={hero.primaryCta.href} variant="primary" size="lg">
                <span>{hero.primaryCta.label}</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Button>
              <Button href={hero.secondaryCta.href} variant="secondary" size="lg">
                <span>{hero.secondaryCta.label}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>

            {/* Quiet Workshop Datum Strip */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-workshop-rule pt-6 text-sm text-ink-secondary">
              <span className="font-medium text-ink-primary">
                {siteConfig.tagline}
              </span>
              <a
                href={contact.telephoneHref}
                className="inline-flex min-h-10 items-center gap-2 tabular-nums text-ink-secondary transition-colors duration-150 hover:text-ink-primary"
              >
                <Phone className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                <span>{contact.telephone}</span>
              </a>
              <a
                href={contact.mapsDirectionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 text-ink-secondary transition-colors duration-150 hover:text-ink-primary"
              >
                <MapPin className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                <span>{contact.shortLocation}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Authentic Company Photography Frame */}
          <div className="min-w-0 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-white p-2">
              <div
                className={cn(
                  "relative w-full overflow-hidden rounded-lg bg-workshop-plate",
                  isWorkshopFallback ? "aspect-[16/9]" : "aspect-[4/3]"
                )}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDivision ? activeDivision.id : defaultPhoto.src}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                    className="absolute inset-0"
                  >
                    {activeDivision ? (
                      activeDivision.image ? (
                        <Image
                          src={activeDivision.image.src}
                          alt={activeDivision.image.alt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 48vw"
                          className={cn(
                            activeIsPortrait
                              ? "bg-charcoal-950 object-contain p-3"
                              : "object-contain bg-charcoal-950 sm:object-cover sm:object-center"
                          )}
                        />
                      ) : (
                        <ProjectPlaceholderVisual
                          schematicType={activeDivision.schematicType}
                          slotCode={activeDivision.placeholderCodePrefix}
                          categoryLabel={activeDivision.title}
                          statusLabel="Custom built to vehicle chassis"
                        />
                      )
                    ) : (
                      <Image
                        src={defaultPhoto.src}
                        alt={defaultPhoto.alt}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 48vw"
                        onError={() => {
                          if (heroPhoto && !heroImageFailed) {
                            setHeroImageFailed(true);
                          }
                        }}
                        className="object-cover object-center"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Clean Caption Bar Below Photo (no overlays obscuring the photograph) */}
              <div className="flex items-center justify-between gap-4 px-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-primary">
                    {activeDivision ? activeDivision.title : defaultPhoto.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {activeDivision
                      ? activeDivision.eyebrow
                      : defaultPhoto.caption}
                  </p>
                </div>

                {activeStageIndex !== null && (
                  <button
                    type="button"
                    onClick={() => setActiveStageIndex(null)}
                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-workshop-rule px-3 text-xs font-medium text-ink-secondary transition-colors duration-150 hover:border-workshop-rule-strong hover:text-ink-primary"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Bottom Official Category Index Strip */}
      <div
        onMouseLeave={() => setActiveStageIndex(null)}
        className="border-t border-workshop-rule bg-workshop-white"
      >
        <Container className="px-0 sm:px-6 lg:px-10">
          <div
            className={cn(
              "grid grid-cols-1 divide-y divide-workshop-rule sm:divide-x sm:divide-y-0",
              railGridCols
            )}
          >
            {divisions.map((division, idx) => {
              const isSelected = activeStageIndex === idx;

              return (
                <Link
                  key={division.id}
                  href={division.href}
                  onMouseEnter={() => setActiveStageIndex(idx)}
                  onFocus={() => setActiveStageIndex(idx)}
                  onClick={(e) => handleSectionAnchorClick(e, division.href)}
                  className={cn(
                    "group relative flex flex-col justify-between px-5 py-5 transition-colors duration-150 sm:px-6 sm:py-6",
                    isSelected ? "bg-workshop-concrete" : "hover:bg-workshop-concrete/70"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 top-0 h-[2px] bg-forge-500 transition-opacity duration-150",
                      isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display text-base font-medium text-ink-primary">
                      {division.title}
                    </p>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink-muted transition-colors duration-150 group-hover:text-ink-primary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                    {division.shortDescription}
                  </p>
                </Link>
              );
            })}
          </div>
        </Container>
      </div>
    </section>
  );
}
