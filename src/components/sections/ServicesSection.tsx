"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Expand, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { LightboxImageItem, ServiceCategoryKey } from "@/types";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/Button";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  dispatchEnquiryServiceSelect,
  dispatchProjectCategorySelect,
} from "@/lib/events";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { ServiceShowcase } from "@/types";

/**
 * Dynamically renders all official manufacturing categories from `divisions`
 * ("01 — Steel Lorry Bodies", "02 — Aluminium Lorry Bodies", "03 — Bathroom Doors"):
 * - Quick-jump anchor pills for mobile & desktop
 * - Portrait studio triptych or live photo switcher when confirmed photos exist
 * - Architectural technical elevation placeholder when photos await confirmation
 */
export function ServicesSection({
  divisions: divisionsProp,
}: {
  readonly divisions?: readonly ServiceShowcase[];
} = {}) {
  const divisions = divisionsProp ?? siteConfig.divisions;
  const prefersReducedMotion = useReducedMotion();
  const [activePhotoByService, setActivePhotoByService] = useState<
    Record<string, number>
  >({});
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
    serviceKey: ServiceCategoryKey;
  } | null>(null);

  return (
    <section
      id="services"
      className="relative border-b border-white/10 bg-carbon-950 text-steel-50"
    >
      {/* Section Intro Header + Quick-Jump Category Bar */}
      <div className="border-b border-white/[0.08] bg-architectural-grid-dark pt-20 pb-10 sm:pt-24 sm:pb-12">
        <Container>
          <Reveal>
            <SectionHeader
              index="02"
              eyebrow="Our Services"
              title="Core Manufacturing Categories."
              description="Custom steel lorry bodies, aluminium lorry bodies and bathroom doors—built around practical everyday durability."
              theme="dark"
              align="split"
            />
          </Reveal>

          {/* Horizontal Quick-Jump Category Pills */}
          <Reveal delay={0.06}>
            <div className="no-scrollbar -mx-4 mt-10 flex items-center gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {divisions.map((division) => (
                <Link
                  key={division.id}
                  href={division.href}
                  onClick={(e) => handleSectionAnchorClick(e, division.href)}
                  className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm border border-white/12 bg-carbon-900/90 px-4 py-2.5 text-xs transition-all hover:border-forge-500/60 hover:bg-carbon-850"
                >
                  <span className="font-mono text-[11px] font-semibold text-forge-400">
                    {division.index}
                  </span>
                  <span className="font-display font-medium uppercase tracking-wider text-steel-100 group-hover:text-white">
                    {division.title}
                  </span>
                  <ArrowDownRight
                    className="h-3.5 w-3.5 text-steel-400 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-forge-400"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </Reveal>
        </Container>
      </div>

      {/* Alternating Editorial Service Chapters */}
      <div className="divide-y divide-white/10">
        {divisions.map((service, idx) => {
          const isEven = idx % 2 === 1;
          const hasConfirmedRealImage = Boolean(
            service.image && !service.image.isTemporaryVisual
          );
          const isPortraitShowcase =
            service.galleryLayout === "portrait-grid" &&
            hasConfirmedRealImage &&
            Boolean(service.featuredPhotos && service.featuredPhotos.length >= 3);

          const hasLandscapeSwitcher =
            !isPortraitShowcase &&
            hasConfirmedRealImage &&
            Boolean(service.featuredPhotos && service.featuredPhotos.length > 1);

          const lightboxItems: readonly LightboxImageItem[] =
            service.featuredPhotos ??
            (service.image
              ? [
                  {
                    id: service.id,
                    src: service.image.src,
                    alt: service.image.alt,
                    width: service.image.width,
                    height: service.image.height,
                    categoryLabel: service.title,
                    title: service.heading,
                  },
                ]
              : []);

          const selectedIdx = activePhotoByService[service.id] ?? 0;
          const activeStagePhoto = lightboxItems[selectedIdx] ?? lightboxItems[0];

          return (
            <article
              key={service.id}
              id={`service-${service.id}`}
              className={cn(
                "relative py-16 transition-colors sm:py-24",
                isEven ? "bg-carbon-900/45" : "bg-carbon-950"
              )}
            >
              <Container>
                <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                  {/* Visual Stage Column (7 cols, alternates side) */}
                  <Reveal
                    className={cn(
                      "lg:col-span-7",
                      isEven ? "lg:order-2" : "lg:order-1"
                    )}
                  >
                    <div className="overflow-hidden rounded-md bg-carbon-900 shadow-industrial-card ring-1 ring-white/15">
                      {/* Top Frame Metadata Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-carbon-950/90 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-steel-200">
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 bg-forge-500"
                          />
                          <span>{service.eyebrow}</span>
                        </span>
                        {hasConfirmedRealImage ? (
                          <span className="rounded-sm border border-forge-500/40 bg-forge-500/15 px-2.5 py-0.5 text-[10px] font-medium text-forge-400">
                            H.P. Smart Steel Door Work
                          </span>
                        ) : (
                          <span className="rounded-sm border border-white/12 bg-carbon-900 px-2 py-0.5 text-[10px] text-steel-300">
                            Category Overview
                          </span>
                        )}
                      </div>

                      {/* Case A: Portrait Triptych Showcase (Bathroom Doors) */}
                      {isPortraitShowcase && service.featuredPhotos ? (
                        <div className="bg-carbon-950 p-3 sm:p-4">
                          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                            {service.featuredPhotos
                              .slice(0, 3)
                              .map((photo, pIdx) => (
                                <button
                                  key={photo.id}
                                  type="button"
                                  onClick={() =>
                                    setLightboxState({
                                      items: lightboxItems,
                                      index: pIdx,
                                      serviceKey: service.categoryKey,
                                    })
                                  }
                                  aria-label={`Enlarge photograph: ${photo.title}`}
                                  className="group/door relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-sm border border-white/12 bg-carbon-900 transition-colors hover:border-forge-500/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forge-500"
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(max-width: 1024px) 32vw, 19vw"
                                    className="object-contain p-1 transition-transform duration-500 ease-out group-hover/door:scale-[1.03]"
                                  />
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-sm border border-white/20 bg-carbon-950/85 text-steel-100 opacity-90 transition-colors group-hover/door:border-forge-500 group-hover/door:text-white"
                                  >
                                    <Expand className="h-3.5 w-3.5 text-forge-400" />
                                  </span>
                                </button>
                              ))}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-1 pt-3">
                            <span className="font-mono text-[11px] text-steel-300">
                              Showing 3 of {service.featuredPhotos.length}{" "}
                              {service.title} Designs
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  items: lightboxItems,
                                  index: 0,
                                  serviceKey: service.categoryKey,
                                })
                              }
                              className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-forge-400 transition-colors hover:text-forge-300"
                            >
                              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                Browse All {service.featuredPhotos.length} in
                                Lightbox
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : hasConfirmedRealImage && activeStagePhoto ? (
                        /* Case B: Interactive Live Stage + Thumbnail Switcher (when confirmed lorry photos are assigned) */
                        <div className="bg-carbon-950">
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxState({
                                items: lightboxItems,
                                index: selectedIdx,
                                serviceKey: service.categoryKey,
                              })
                            }
                            aria-label={`Enlarge photograph: ${activeStagePhoto.title}`}
                            className="group relative block w-full overflow-hidden bg-carbon-950 text-left"
                          >
                            <div className="relative aspect-[4/3] w-full overflow-hidden">
                              <AnimatePresence mode="wait">
                                <motion.div
                                  key={activeStagePhoto.id}
                                  initial={
                                    prefersReducedMotion
                                      ? { opacity: 1 }
                                      : { opacity: 0 }
                                  }
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{
                                    duration: prefersReducedMotion ? 0 : 0.25,
                                  }}
                                  className="absolute inset-0"
                                >
                                  <Image
                                    src={activeStagePhoto.src}
                                    alt={activeStagePhoto.alt}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 58vw"
                                    className={cn(
                                      "transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                                      activeStagePhoto.height >
                                        activeStagePhoto.width
                                        ? "bg-carbon-950 object-contain p-2"
                                        : "object-cover object-center"
                                    )}
                                  />
                                </motion.div>
                              </AnimatePresence>

                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon-950/80 via-transparent to-transparent"
                              />

                              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 sm:p-4">
                                <p className="font-display text-xs font-semibold text-white drop-shadow sm:text-sm">
                                  {activeStagePhoto.title}
                                </p>
                                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-white/20 bg-carbon-950/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-steel-100 backdrop-blur-sm transition-colors group-hover:border-forge-500 group-hover:text-white">
                                  <Expand
                                    className="h-3.5 w-3.5 text-forge-400"
                                    aria-hidden="true"
                                  />
                                  <span>Full Screen</span>
                                </span>
                              </div>
                            </div>
                          </button>

                          {hasLandscapeSwitcher && service.featuredPhotos && (
                            <div className="grid grid-cols-4 gap-2 border-t border-white/10 bg-carbon-950 p-2 sm:gap-2.5 sm:p-2.5">
                              {service.featuredPhotos.map((photo, subIdx) => {
                                const isCurrent = selectedIdx === subIdx;
                                return (
                                  <button
                                    key={photo.id}
                                    type="button"
                                    onClick={() =>
                                      setActivePhotoByService((prev) => ({
                                        ...prev,
                                        [service.id]: subIdx,
                                      }))
                                    }
                                    aria-pressed={isCurrent}
                                    aria-label={`Preview build ${subIdx + 1}: ${photo.title}`}
                                    className={cn(
                                      "group/thumb relative aspect-[4/3] overflow-hidden rounded-sm border bg-carbon-900 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-forge-500",
                                      isCurrent
                                        ? "border-forge-500 ring-1 ring-forge-500"
                                        : "border-white/10 opacity-70 hover:border-white/30 hover:opacity-100"
                                    )}
                                  >
                                    <Image
                                      src={photo.src}
                                      alt={photo.alt}
                                      fill
                                      sizes="(max-width: 1024px) 24vw, 14vw"
                                      className="object-cover object-center"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : service.image ? (
                        /* Case C: Temporary Illustrative Visual */
                        <div className="group relative aspect-[16/10] w-full overflow-hidden">
                          <Image
                            src={service.image.src}
                            alt={`${service.image.alt} (illustrative category visual)`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 58vw"
                            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        </div>
                      ) : (
                        /* Case D: Architectural Technical Elevation (no guessing before material confirmation) */
                        <div className="group relative aspect-[16/10] w-full overflow-hidden">
                          <ProjectPlaceholderVisual
                            schematicType={service.schematicType}
                            slotCode={`${service.placeholderCodePrefix} • ${service.index}`}
                            categoryLabel={service.title}
                            statusLabel="Awaiting Confirmed Category Photography"
                          />
                        </div>
                      )}
                    </div>
                  </Reveal>

                  {/* Clean Sculptural Narrative Column (5 cols, alternates side) */}
                  <Reveal
                    delay={0.08}
                    className={cn(
                      "lg:col-span-5",
                      isEven ? "lg:order-1" : "lg:order-2"
                    )}
                  >
                    <div>
                      <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                        <span
                          aria-hidden="true"
                          className="text-stroke-steel select-none font-display text-5xl font-bold leading-none sm:text-6xl"
                        >
                          {service.index}
                        </span>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-industrial text-forge-400">
                            Category {service.index}
                          </p>
                          <h3 className="mt-0.5 font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                            {service.title}
                          </h3>
                        </div>
                      </div>

                      <h4 className="mt-6 font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                        {service.heading}
                      </h4>

                      <p className="mt-4 text-sm leading-relaxed text-steel-200 sm:text-base">
                        {service.description}
                      </p>

                      {/* Key Applications */}
                      <ul className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5">
                        {service.applications.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-steel-200"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-forge-500"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Service Navigation Actions */}
                      {/* Mobile: stacked, centred, equal width (~88%, max 24rem). sm+: original inline row. */}
                      <div className="mt-8 mb-2 flex flex-col items-center gap-3 sm:mb-0 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                        <Button
                          href="/#contact"
                          variant="primary"
                          size="md"
                          className="w-[88%] max-w-sm text-center sm:w-auto sm:max-w-none"
                          onClick={() =>
                            dispatchEnquiryServiceSelect(service.categoryKey)
                          }
                        >
                          <span>Enquire Now</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Button>

                        <Button
                          href="/#projects"
                          variant="metallic"
                          size="md"
                          className="w-[88%] max-w-sm text-center sm:w-auto sm:max-w-none"
                          onClick={() =>
                            dispatchProjectCategorySelect(service.categoryKey)
                          }
                        >
                          <Layers
                            className="h-3.5 w-3.5 text-steel-300"
                            aria-hidden="true"
                          />
                          {hasConfirmedRealImage ? (
                            <>
                              {/* Short label on phones keeps both buttons one line tall */}
                              <span className="sm:hidden">View Portfolio</span>
                              <span className="hidden sm:inline">
                                {`View ${service.title} Portfolio`}
                              </span>
                            </>
                          ) : (
                            <span>View in Gallery</span>
                          )}
                        </Button>
                      </div>
                    </div>
                  </Reveal>
                </div>
              </Container>
            </article>
          );
        })}
      </div>

      <ImageLightbox
        items={lightboxState?.items ?? []}
        currentIndex={lightboxState?.index ?? null}
        enquiryService={lightboxState?.serviceKey}
        onClose={() => setLightboxState(null)}
        onChangeIndex={(nextIndex) =>
          setLightboxState((prev) =>
            prev ? { ...prev, index: nextIndex } : null
          )
        }
      />
    </section>
  );
}
