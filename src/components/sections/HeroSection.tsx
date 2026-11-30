"use client";

import { type MouseEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { Button } from "@/components/ui/Button";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { ServiceShowcase } from "@/types";

/**
 * Cinematic Creative Industrial Luxury Hero with an interactive Live Category Stage:
 * Hovering or focusing any official category along the bottom architectural rail
 * previews that category on the hero stage, adapting automatically as categories grow.
 */
export function HeroSection({
  divisions: divisionsProp,
}: {
  readonly divisions?: readonly ServiceShowcase[];
} = {}) {
  const prefersReducedMotion = useReducedMotion();
  const { hero } = siteConfig;
  const divisions = divisionsProp ?? siteConfig.divisions;

  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });

  const activeDivision =
    activeStageIndex !== null ? divisions[activeStageIndex] : null;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setSpotlightPos({ x, y });
  };

  const railGridCols =
    divisions.length === 3
      ? "sm:grid-cols-3"
      : divisions.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden border-b border-white/10 bg-carbon-950 bg-architectural-grid-dark"
    >
      {/* Subtle interactive ambient forge-and-steel spotlight on desktop */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(640px circle at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(234, 88, 12, 0.11), transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 hidden transition-opacity duration-500 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/4 h-[460px] w-[460px] rounded-full bg-forge-glow blur-3xl opacity-75 lg:opacity-45"
      />

      <Container className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column (Cols 1-7) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 lg:col-span-7"
          >
            {/* Location & Company Eyebrow */}
            <div className="inline-flex max-w-full items-center gap-2.5 rounded-sm border border-white/15 bg-carbon-900/90 px-3.5 py-1.5 backdrop-blur-sm">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-forge-500" />
              <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-[0.12em] text-steel-200 sm:text-[11px] sm:tracking-industrial">
                {hero.eyebrow}
              </span>
            </div>

            {/* Primary Headline */}
            <h1 className="mt-6 font-display text-3xl font-bold leading-[1.06] tracking-editorial text-white sm:mt-7 sm:text-5xl lg:text-[3.6rem] xl:text-[4.2rem]">
              <span className="text-metallic">Steel &amp; Aluminium Solutions</span>{" "}
              <span className="mt-1.5 block text-white">
                Built for Real-World Needs
                <span className="text-forge-500">.</span>
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-steel-200 sm:mt-6 sm:text-lg sm:leading-relaxed">
              {hero.supportingText}
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-8 flex flex-col flex-wrap items-stretch gap-3.5 xs:flex-row sm:mt-9 sm:items-center sm:gap-4">
              <Button href={hero.primaryCta.href} variant="primary" size="lg">
                <span>{hero.primaryCta.label}</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href={hero.secondaryCta.href} variant="metallic" size="lg">
                <span>{hero.secondaryCta.label}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            {/* Clean Trust & Workshop Strip */}
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 text-xs text-steel-300 sm:mt-11">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-px w-5 bg-forge-500" />
                <span className="font-mono uppercase tracking-wider text-steel-100">
                  {siteConfig.tagline}
                </span>
              </div>
              <span className="hidden text-white/20 sm:inline" aria-hidden="true">
                •
              </span>
              <a
                href={siteConfig.contact.mapsDirectionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 text-steel-300 transition-colors hover:text-white"
              >
                <MapPin
                  className="h-3.5 w-3.5 shrink-0 text-forge-500"
                  aria-hidden="true"
                />
                <span>Kurundugahahetekma, Batapola Road, Yakkatuwa</span>
              </a>
            </div>
          </motion.div>

          {/* Right Interactive Manufacturing Visual Stage (Cols 8-12) */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98, y: 18 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.7,
              delay: prefersReducedMotion ? 0 : 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 hidden rounded-md border border-white/[0.08] sm:block"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-2.5 -top-2.5 hidden h-5 w-5 border-l-2 border-t-2 border-forge-500 sm:block"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 hidden h-5 w-5 border-b-2 border-r-2 border-steel-400/50 sm:block"
              />

              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-carbon-900 shadow-industrial-card ring-1 ring-white/15 sm:aspect-[16/10] lg:aspect-[4/5]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDivision ? activeDivision.id : "hero-default"}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                    className="absolute inset-0"
                  >
                    {activeDivision ? (
                      activeDivision.image ? (
                        <Image
                          src={activeDivision.image.src}
                          alt={activeDivision.image.alt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 44vw"
                          className={cn(
                            "transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                            activeDivision.image.height > activeDivision.image.width
                              ? "bg-carbon-950 object-contain p-3 pb-20"
                              : "object-cover object-center"
                          )}
                        />
                      ) : (
                        <div className="h-full w-full pb-16">
                          <ProjectPlaceholderVisual
                            schematicType={activeDivision.schematicType}
                            slotCode={`${activeDivision.placeholderCodePrefix} • ${activeDivision.index}`}
                            categoryLabel={activeDivision.title}
                            statusLabel="Category Elevation"
                          />
                        </div>
                      )
                    ) : (
                      <Image
                        src={hero.image.src}
                        alt={`${hero.image.alt} (illustrative manufacturing visual)`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 44vw"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon-950/92 via-carbon-950/15 to-transparent"
                />

                {activeStageIndex !== null && (
                  <button
                    type="button"
                    onClick={() => setActiveStageIndex(null)}
                    className="absolute left-3.5 top-3.5 z-20 rounded-sm border border-white/20 bg-carbon-950/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-steel-200 backdrop-blur-sm transition-colors hover:border-forge-400 hover:text-white"
                  >
                    Reset Preview
                  </button>
                )}

                {/* Bottom Stage Caption Bar */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-3 border-t border-white/12 bg-carbon-950/88 px-4 py-3.5 backdrop-blur-md sm:px-5 sm:py-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-industrial text-forge-400">
                      {activeDivision
                        ? `${activeDivision.index} — ${activeDivision.eyebrow}`
                        : "Steel & Aluminium Craft"}
                    </p>
                    <p className="mt-1 truncate font-display text-sm font-semibold text-white">
                      {activeDivision
                        ? activeDivision.title
                        : "Lorry Bodies & Bathroom Doors"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider",
                      activeDivision &&
                        activeDivision.image &&
                        !activeDivision.image.isTemporaryVisual
                        ? "border-forge-500/40 bg-forge-500/15 text-forge-400"
                        : "border-white/15 bg-carbon-900/90 text-steel-300"
                    )}
                  >
                    {activeDivision
                      ? activeDivision.image &&
                        !activeDivision.image.isTemporaryVisual
                        ? "Our Actual Work"
                        : "Category Preview"
                      : "Illustrative Visual"}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>

      {/* Bottom Interactive Official Category Rail */}
      <div
        onMouseLeave={() => setActiveStageIndex(null)}
        className="border-t border-white/10 bg-carbon-900/70"
      >
        <Container className="px-0 sm:px-6 lg:px-10">
          <div
            className={cn(
              "grid grid-cols-1 divide-y divide-white/[0.08] sm:divide-x sm:divide-y-0",
              railGridCols
            )}
          >
            {divisions.map((division, idx) => {
              const isSelected = activeStageIndex === idx;
              const hasRealPhotos = Boolean(
                division.image && !division.image.isTemporaryVisual
              );

              return (
                <Link
                  key={division.id}
                  href={division.href}
                  onMouseEnter={() => setActiveStageIndex(idx)}
                  onFocus={() => setActiveStageIndex(idx)}
                  onClick={(e) => handleSectionAnchorClick(e, division.href)}
                  className={cn(
                    "group relative flex flex-col justify-between px-5 py-5 transition-colors sm:px-6 sm:py-6",
                    isSelected ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 top-0 h-[2px] origin-left bg-forge-500 transition-transform duration-300",
                      isSelected
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-forge-400">
                      <span>{division.index}</span>
                      {hasRealPhotos && (
                        <span className="rounded-sm bg-forge-500/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-forge-400">
                          Real Photos
                        </span>
                      )}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-steel-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forge-400"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold uppercase tracking-wide text-steel-100 group-hover:text-white">
                    {division.title}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-steel-300">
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
