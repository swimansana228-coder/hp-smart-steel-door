"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Check, Expand, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import type {
  LightboxImageItem,
  ServiceCategoryKey,
  ServiceShowcase,
} from "@/types";
import { Container } from "@/components/layout/Container";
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

/**
 * Editorial Services showcase rendering the three official manufacturing categories
 * (Steel Lorry Bodies, Aluminium Lorry Bodies, Bathroom Doors) with aspect-faithful
 * CMS photography and clean mobile-first actions.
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
      className="border-b border-workshop-rule bg-workshop-concrete text-ink-primary"
    >
      {/* Section Intro + Quick-Jump Links */}
      <div className="border-b border-workshop-rule pt-20 pb-10 sm:pt-24 sm:pb-12">
        <Container>
          <SectionHeader
            eyebrow="Our services"
            title="Three core manufacturing categories"
            description="Custom steel lorry bodies, aluminium lorry bodies, and framed bathroom doors built directly in our workshop."
            theme="light"
            align="split"
          />

          {/* Quick-Jump Category Links */}
          <div className="no-scrollbar -mx-4 mt-8 flex items-center gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {divisions.map((division) => (
              <Link
                key={division.id}
                href={division.href}
                onClick={(e) => handleSectionAnchorClick(e, division.href)}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-workshop-rule bg-workshop-white px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950"
              >
                <span>{division.title}</span>
                <ArrowDownRight
                  className="h-4 w-4 shrink-0 text-ink-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </Container>
      </div>

      {/* Alternating Service Chapters */}
      <div className="divide-y divide-workshop-rule">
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
                "py-16 sm:py-20 lg:py-24",
                isEven ? "bg-workshop-concrete" : "bg-workshop-white"
              )}
            >
              <Container>
                <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                  {/* Visual Column (7 cols, alternates side) */}
                  <div
                    className={cn(
                      "min-w-0 lg:col-span-7",
                      isEven ? "lg:order-2" : "lg:order-1"
                    )}
                  >
                    <div
                      className={cn(
                        "overflow-hidden rounded-2xl border border-workshop-rule p-2",
                        isEven ? "bg-workshop-white" : "bg-workshop-concrete"
                      )}
                    >
                      {/* Case A: Portrait Triptych Showcase (Bathroom Doors — zero cropping) */}
                      {isPortraitShowcase && service.featuredPhotos ? (
                        <div>
                          <div className="grid grid-cols-3 gap-2 sm:gap-3">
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
                                  aria-label={`View full screen: ${photo.title}`}
                                  className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-charcoal-950 ring-1 ring-workshop-rule transition-[box-shadow,border-color] duration-150 hover:ring-charcoal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(max-width: 1024px) 31vw, 19vw"
                                    className="object-contain p-1"
                                  />
                                </button>
                              ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                            <span className="text-xs tabular-nums text-ink-muted">
                              Showing 3 of {service.featuredPhotos.length}{" "}
                              {service.title.toLowerCase()}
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
                              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:text-forge-600"
                            >
                              <Expand
                                className="h-4 w-4 text-ink-muted"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              <span>
                                View all {service.featuredPhotos.length} photos
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : hasConfirmedRealImage && activeStagePhoto ? (
                        /* Case B: Aspect-Faithful Photo Stage + 4-Photo Switcher (Steel Lorry Bodies) */
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxState({
                                items: lightboxItems,
                                index: selectedIdx,
                                serviceKey: service.categoryKey,
                              })
                            }
                            aria-label={`View full screen: ${activeStagePhoto.title}`}
                            className="block w-full overflow-hidden rounded-lg bg-charcoal-950 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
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
                                    duration: prefersReducedMotion ? 0 : 0.18,
                                  }}
                                  className="absolute inset-0"
                                >
                                  <Image
                                    src={activeStagePhoto.src}
                                    alt={activeStagePhoto.alt}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 56vw"
                                    className={cn(
                                      activeStagePhoto.height >
                                        activeStagePhoto.width
                                        ? "bg-charcoal-950 object-contain p-2"
                                        : "object-contain bg-charcoal-950 sm:object-cover sm:object-center"
                                    )}
                                  />
                                </motion.div>
                              </AnimatePresence>
                            </div>
                          </button>

                          {/* Clean Caption Row Below Photo */}
                          <div className="flex items-center justify-between gap-3 px-2 py-3">
                            <p className="min-w-0 truncate text-sm font-medium text-ink-primary">
                              {activeStagePhoto.title}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  items: lightboxItems,
                                  index: selectedIdx,
                                  serviceKey: service.categoryKey,
                                })
                              }
                              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink-primary"
                            >
                              <Expand
                                className="h-4 w-4 text-ink-muted"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              <span>Full screen</span>
                            </button>
                          </div>

                          {hasLandscapeSwitcher && service.featuredPhotos && (
                            <div
                              className={cn(
                                "grid gap-2 border-t border-workshop-rule pt-2",
                                service.featuredPhotos.length === 2
                                  ? "grid-cols-2"
                                  : service.featuredPhotos.length === 3
                                    ? "grid-cols-3"
                                    : "grid-cols-4"
                              )}
                            >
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
                                      "relative aspect-[4/3] overflow-hidden rounded-lg bg-charcoal-950 transition-opacity duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500",
                                      isCurrent
                                        ? "opacity-100 ring-2 ring-forge-500"
                                        : "opacity-65 ring-1 ring-workshop-rule hover:opacity-100"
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
                        /* Case C: Fallback single image */
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-charcoal-950">
                          <Image
                            src={service.image.src}
                            alt={service.image.alt}
                            fill
                            sizes="(max-width: 1024px) 100vw, 56vw"
                            className="object-cover object-center"
                          />
                        </div>
                      ) : (
                        /* Case D: Dignified Specification Plate when awaiting CMS photographs */
                        <div className="min-h-[260px] overflow-hidden rounded-lg sm:aspect-[16/10]">
                          <ProjectPlaceholderVisual
                            schematicType={service.schematicType}
                            slotCode={service.placeholderCodePrefix}
                            categoryLabel={service.title}
                            statusLabel="Photographs coming soon"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Narrative Column (5 cols, alternates side) */}
                  <div
                    className={cn(
                      "min-w-0 lg:col-span-5",
                      isEven ? "lg:order-1" : "lg:order-2"
                    )}
                  >
                    <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-secondary">
                      <span
                        aria-hidden="true"
                        className="h-[2px] w-6 shrink-0 bg-forge-500"
                      />
                      <span>{service.title}</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-medium leading-snug tracking-tight text-ink-primary sm:text-3xl">
                      {service.heading}
                    </h3>

                    <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                      {service.description}
                    </p>

                    {/* Key Applications */}
                    <ul className="mt-6 divide-y divide-workshop-rule-subtle border-y border-workshop-rule">
                      {service.applications.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 py-3 text-sm leading-relaxed text-ink-secondary"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Category CTAs: stacked equal width on mobile, inline row on sm+ */}
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                      <Button
                        href="/#contact"
                        variant="primary"
                        size="md"
                        className="w-full sm:w-auto"
                        onClick={() =>
                          dispatchEnquiryServiceSelect(service.categoryKey)
                        }
                      >
                        <span>Enquire now</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </Button>

                      <Button
                        href="/#projects"
                        variant="secondary"
                        size="md"
                        className="w-full sm:w-auto"
                        onClick={() =>
                          dispatchProjectCategorySelect(service.categoryKey)
                        }
                      >
                        <Layers
                          className="h-4 w-4 shrink-0 text-ink-muted"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        {hasConfirmedRealImage ? (
                          <>
                            <span className="sm:hidden">View portfolio</span>
                            <span className="hidden sm:inline">
                              {`View ${service.title}`}
                            </span>
                          </>
                        ) : (
                          <span>View in portfolio</span>
                        )}
                      </Button>
                    </div>
                  </div>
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
