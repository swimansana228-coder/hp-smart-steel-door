"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Expand, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { LightboxImageItem } from "@/types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { cn } from "@/lib/utils";

interface WorkshopHotspot {
  readonly id: string;
  readonly index: string;
  readonly xPercent: number;
  readonly yPercent: number;
  readonly title: string;
  readonly detail: string;
}

const workshopHotspots: readonly WorkshopHotspot[] = [
  {
    id: "hotspot-profiles",
    index: "01",
    xPercent: 16,
    yPercent: 44,
    title: "Material Racks & Forming Rollers",
    detail:
      "Organized metal profile storage racks alongside mechanical roller-forming equipment.",
  },
  {
    id: "hotspot-machinery",
    index: "02",
    xPercent: 46,
    yPercent: 39,
    title: "Sheet Metal Forming & Cutting Bay",
    detail:
      "Heavy industrial press and cutting machinery positioned along the main workshop floor.",
  },
  {
    id: "hotspot-assembly",
    index: "03",
    xPercent: 64,
    yPercent: 52,
    title: "Active Welding & Frame Assembly",
    detail:
      "Hands-on welding, grinding, and body/door frame assembly by our workshop team.",
  },
];

const focusPillars = [
  {
    index: "01",
    title: "Steel & Aluminium Lorry Bodies",
    description:
      "Custom commercial steel and aluminium lorry bodies built for durable chassis fitment and practical transport.",
  },
  {
    index: "02",
    title: "Bathroom Doors",
    description:
      "Neatly framed bathroom doors manufactured in-house with decorative upper artwork panels.",
  },
  {
    index: "03",
    title: "Room Doors & Windows",
    description:
      "Custom-sized interior room doors and window frames fabricated for residential and commercial openings.",
  },
  {
    index: "04",
    title: "In-House Metal Bending",
    description:
      "Dedicated forming, cutting, and assembly equipment in our Kurundugahahetekma, Yakkatuwa workshop.",
  },
] as const;

const workshopLightboxItem: readonly LightboxImageItem[] = [
  {
    id: "about-workshop-photo",
    src: "/images/workshop-interior.png",
    alt: "Interior view of the H.P. Smart Steel Door (Pvt) Ltd. manufacturing workshop showing forming machinery, profile storage racks, frame assemblies, and technicians at work",
    width: 1672,
    height: 941,
    categoryLabel: "Inside Our Workshop",
    title: "H.P. Smart Steel Door — Main Workshop Floor",
    summary:
      "Active metal forming, cutting, and assembly operations inside our Kurundugahahetekma, Yakkatuwa manufacturing facility.",
  },
];

/**
 * Clean White Editorial About section featuring an interactive "Inside Our Workshop"
 * floor explorer + click-to-lightbox, aligned strictly to the official categories.
 */
export function AboutSection() {
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const activeHotspot =
    workshopHotspots.find((h) => h.id === activeHotspotId) ?? null;

  return (
    <section
      id="about"
      className="relative border-b border-carbon-950/10 bg-white bg-architectural-grid-light py-20 text-carbon-950 sm:py-28 lg:py-32"
    >
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Section Header, Company Introduction & Brand Identity Strip */}
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeader
                index="01"
                eyebrow="About Us"
                title="Practical Metalwork & Fabrication Built to Last."
                theme="light"
              />

              <p className="mt-7 font-display text-xl font-semibold leading-snug tracking-tight text-carbon-950 sm:text-2xl">
                {siteConfig.companyName} is a Sri Lankan manufacturing company
                delivering custom commercial lorry bodies, bathroom doors, and
                room doors &amp; windows.
              </p>

              <div className="mt-5 space-y-4 text-base leading-relaxed text-steel-600">
                <p>
                  Operating from our workshop in Kurundugahahetekma, Yakkatuwa,
                  we focus on four core product lines: custom{" "}
                  <strong className="font-semibold text-carbon-950">
                    Steel Lorry Bodies
                  </strong>
                  , custom{" "}
                  <strong className="font-semibold text-carbon-950">
                    Aluminium Lorry Bodies
                  </strong>
                  , manufactured{" "}
                  <strong className="font-semibold text-carbon-950">
                    Bathroom Doors
                  </strong>
                  , and custom{" "}
                  <strong className="font-semibold text-carbon-950">
                    Room Doors &amp; Windows
                  </strong>
                  .
                </p>
                <p>
                  Backed by in-house metal bending, cutting, and assembly
                  equipment, our team builds practical products tailored to
                  commercial vehicle chassis and residential or commercial
                  doorway and window openings.
                </p>
              </div>

              {/* Compact Official Brand Identity Plate */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-md border border-carbon-950/12 bg-steel-50 px-5 py-4">
                <BrandLogo
                  theme="light"
                  layout="horizontal"
                  size="sm"
                  asLink={false}
                />
                <div className="border-l border-carbon-950/12 pl-4">
                  <p className="font-mono text-[10px] uppercase tracking-industrial text-steel-500">
                    Workshop Location
                  </p>
                  <a
                    href={siteConfig.contact.mapsDirectionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center font-display text-xs font-semibold uppercase tracking-wider text-carbon-950 transition-colors hover:text-forge-600"
                  >
                    {siteConfig.contact.shortLocation}, {siteConfig.country}
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Prominent Framed Workshop Photograph with Interactive Floor Hotspots */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2.5 -top-2.5 hidden h-6 w-6 border-r-2 border-t-2 border-forge-500 sm:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2.5 -left-2.5 hidden h-6 w-6 border-b-2 border-l-2 border-carbon-950/30 sm:block"
                />

                <figure className="overflow-hidden rounded-md border border-carbon-950/15 bg-carbon-950 p-2 shadow-[0_24px_54px_-16px_rgba(9,10,12,0.28)]">
                  {/* Top Interactive Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowHotspots((prev) => !prev);
                        setActiveHotspotId(null);
                      }}
                      aria-pressed={showHotspots}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-white/12 bg-carbon-900 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-steel-200 transition-colors hover:border-forge-400 hover:text-white"
                    >
                      <Sparkles
                        className="h-3 w-3 text-forge-400"
                        aria-hidden="true"
                      />
                      <span>
                        {showHotspots
                          ? "Tap Markers to Inspect Floor"
                          : "Show Floor Markers"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-white/12 bg-carbon-900 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-steel-200 transition-colors hover:border-forge-400 hover:text-white"
                    >
                      <Expand
                        className="h-3 w-3 text-forge-400"
                        aria-hidden="true"
                      />
                      <span>Full Screen</span>
                    </button>
                  </div>

                  {/* Native 1672x941 Workshop Image + Interactive Markers */}
                  <div className="relative overflow-hidden rounded-[4px] bg-carbon-900">
                    <Image
                      src="/images/workshop-interior.png"
                      alt="Interior view of the H.P. Smart Steel Door (Pvt) Ltd. manufacturing workshop showing steel forming machinery, profile storage racks, frame assemblies, and technicians at work"
                      width={1672}
                      height={941}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="block h-auto w-full object-contain"
                    />

                    {showHotspots &&
                      workshopHotspots.map((spot) => {
                        const isSelected = activeHotspotId === spot.id;
                        return (
                          <button
                            key={spot.id}
                            type="button"
                            style={{
                              left: `${spot.xPercent}%`,
                              top: `${spot.yPercent}%`,
                            }}
                            onClick={() =>
                              setActiveHotspotId((prev) =>
                                prev === spot.id ? null : spot.id
                              )
                            }
                            aria-expanded={isSelected}
                            aria-label={`Workshop point ${spot.index}: ${spot.title}`}
                            className={cn(
                              "absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-mono text-xs font-bold shadow-lg transition-all duration-200 lg:h-9 lg:w-9",
                              isSelected
                                ? "scale-110 border-white bg-forge-500 text-white ring-4 ring-forge-500/35"
                                : "border-white/90 bg-carbon-950/90 text-white hover:scale-110 hover:border-forge-400 hover:bg-forge-500"
                            )}
                          >
                            <span>{spot.index}</span>
                          </button>
                        );
                      })}
                  </div>

                  {/* Active Hotspot Detail Drawer */}
                  <AnimatePresence initial={false}>
                    {activeHotspot && (
                      <motion.div
                        key={activeHotspot.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, height: 0 }
                        }
                        animate={{ opacity: 1, height: "auto" }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, height: 0 }
                        }
                        transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 flex items-start justify-between gap-4 rounded-sm border border-forge-500/35 bg-carbon-900 px-4 py-3 text-left">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-industrial text-forge-400">
                              Zone {activeHotspot.index} • Workshop Floor
                            </p>
                            <p className="mt-0.5 font-display text-sm font-bold text-white">
                              {activeHotspot.title}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-steel-300">
                              {activeHotspot.detail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveHotspotId(null)}
                            className="-mr-2 -mt-2 inline-flex min-h-10 shrink-0 items-center px-2 font-mono text-[10px] uppercase tracking-wider text-steel-400 hover:text-white"
                          >
                            Close
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Required Caption: "Inside Our Workshop" */}
                  <figcaption className="flex items-center justify-between gap-4 px-3 py-3 sm:px-4 sm:py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 bg-forge-500"
                      />
                      <span className="font-display text-sm font-semibold tracking-wide text-white sm:text-base">
                        Inside Our Workshop
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-industrial text-steel-400">
                      {siteConfig.shortBrandName}
                    </span>
                  </figcaption>
                </figure>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Bottom Row: 4 Clean Architectural Focus Pillars */}
        <Reveal delay={0.12}>
          <div className="mt-16 grid grid-cols-1 border-l border-t border-carbon-950/12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {focusPillars.map((pillar) => (
              <div
                key={pillar.index}
                className="group border-b border-r border-carbon-950/12 bg-white/95 p-6 transition-colors hover:bg-steel-50 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-forge-600">
                    {pillar.index}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 bg-carbon-950/20 transition-colors group-hover:bg-forge-500"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-carbon-950">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-steel-600">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </Container>

      <ImageLightbox
        items={workshopLightboxItem}
        currentIndex={isLightboxOpen ? 0 : null}
        onClose={() => setIsLightboxOpen(false)}
        onChangeIndex={() => undefined}
      />
    </section>
  );
}
