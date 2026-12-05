"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, Expand, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import type {
  LightboxImageItem,
  ServiceCategoryKey,
  ServiceShowcase,
} from "@/types";
import { Container } from "@/components/layout/Container";
import { GsapSection } from "@/components/motion/GsapMotion";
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
 * Three Visually Distinctive Manufacturing Categories:
 * 1. Steel Lorry Bodies   — Full-width dark cinema stage + side/bottom switcher + editorial bottom spec row
 * 2. Aluminium Lorry Bodies — Asymmetric concrete & dark charcoal architectural specification split
 * 3. Bathroom Doors        — Gallery-grade vertical 3:4 portrait triptych studio composition
 *
 * Every category preserves centered, equal-width stacked mobile CTA alignment and
 * automatically upgrades to real photographs whenever published in Supabase CMS.
 */
export function ServicesSection({
  divisions: divisionsProp,
}: {
  readonly divisions?: readonly ServiceShowcase[];
} = {}) {
  const divisions = divisionsProp ?? siteConfig.divisions;
  const [activePhotoByService, setActivePhotoByService] = useState<
    Record<string, number>
  >({});
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
    serviceKey: ServiceCategoryKey;
  } | null>(null);

  return (
    <GsapSection
      id="services"
      className="border-b border-workshop-rule bg-workshop-concrete text-ink-primary"
    >
      {/* Section Intro + Quick-Jump Links */}
      <div className="border-b border-workshop-rule pt-20 pb-10 sm:pt-24 sm:pb-12">
        <Container>
          <SectionHeader
            eyebrow="Manufacturing categories"
            title="Three dedicated product divisions"
            description="Custom commercial steel lorry bodies, aluminium lorry bodies, and framed bathroom doors built directly in our Yakkatuwa workshop."
            theme="light"
            align="editorial"
          />

          {/* Quick-Jump Category Index */}
          <div className="no-scrollbar -mx-4 mt-8 flex items-center gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0 lg:pl-[33.333%]">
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

      {/* Distinct Category Chapters */}
      <div className="divide-y divide-workshop-rule">
        {divisions.map((service) => {
          const hasConfirmedRealImage = Boolean(
            service.image && !service.image.isTemporaryVisual
          );
          const isSteelLorry = service.categoryKey === "steel-lorry-bodies";
          const isBathroomDoors = service.categoryKey === "bathroom-doors";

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

          /* ==================================================================
           * CHAPTER 01: STEEL LORRY BODIES — Wide Cinema Stage + Editorial Row
           * ================================================================== */
          if (isSteelLorry) {
            return (
              <article
                key={service.id}
                id={`service-${service.id}`}
                className="bg-workshop-white py-16 sm:py-20 lg:py-24"
              >
                <Container>
                  {/* Top Dark Cinema Showcase Frame */}
                  <div
                    data-gsap="fade"
                    className="overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 text-ink-dark-primary sm:p-3.5"
                  >
                    {hasConfirmedRealImage && activeStagePhoto ? (
                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                        {/* Main 4:3 / 16:10 Flagship Stage */}
                        <div className="min-w-0 lg:col-span-9">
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
                            className="block w-full overflow-hidden rounded-xl bg-charcoal-900 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                          >
                            <div
                              data-gsap="mask"
                              className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10]"
                            >
                              <Image
                                key={activeStagePhoto.id}
                                src={activeStagePhoto.src}
                                alt={activeStagePhoto.alt}
                                fill
                                sizes="(max-width: 1024px) 100vw, 72vw"
                                className={cn(
                                  "transition-opacity duration-200",
                                  activeStagePhoto.height >
                                    activeStagePhoto.width
                                    ? "bg-charcoal-950 object-contain p-2"
                                    : "object-cover object-center"
                                )}
                              />
                            </div>
                          </button>

                          <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                            <p className="min-w-0 truncate text-sm font-medium text-white">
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
                              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 text-sm font-medium text-ink-dark-secondary transition-colors duration-150 hover:text-white"
                            >
                              <Expand
                                className="h-4 w-4 text-ink-dark-muted"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              <span>Full screen</span>
                            </button>
                          </div>
                        </div>

                        {/* Vertical Switcher on lg+, Balanced Horizontal Strip below lg */}
                        {hasLandscapeSwitcher && service.featuredPhotos && (
                          <div
                            className={cn(
                              "grid gap-2 lg:col-span-3 lg:flex lg:flex-col lg:justify-between",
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
                                    "relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-900 transition-opacity duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 lg:flex-1",
                                    isCurrent
                                      ? "opacity-100 ring-2 ring-forge-500"
                                      : "opacity-60 ring-1 ring-white/10 hover:opacity-100"
                                  )}
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(max-width: 1024px) 32vw, 22vw"
                                    className="object-cover object-center"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="min-h-[260px] overflow-hidden rounded-xl sm:aspect-[16/9]">
                        <ProjectPlaceholderVisual
                          schematicType={service.schematicType}
                          slotCode={service.placeholderCodePrefix}
                          categoryLabel={service.title}
                          theme="dark"
                        />
                      </div>
                    )}
                  </div>

                  {/* Bottom Editorial Narrative + Spec Row */}
                  <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
                    <div className="lg:col-span-7">
                      <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-secondary">
                        <span
                          aria-hidden="true"
                          className="h-[2px] w-6 shrink-0 bg-forge-500"
                        />
                        <span>{service.title}</span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-medium leading-snug tracking-tight text-ink-primary sm:text-3xl lg:text-[2.1rem]">
                        {service.heading}
                      </h3>

                      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
                        {service.description}
                      </p>

                      {/* Centered, equal-width stacked mobile CTA buttons (Part 8 explicit focus) */}
                      <div className="mx-auto mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mx-0 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center">
                        <Button
                          href="/#contact"
                          variant="primary"
                          size="lg"
                          className="w-full sm:w-auto"
                          onClick={() =>
                            dispatchEnquiryServiceSelect(service.categoryKey)
                          }
                        >
                          <span>Enquire now</span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </Button>

                        <Button
                          href="/#projects"
                          variant="secondary"
                          size="lg"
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
                          <span className="sm:hidden">View portfolio</span>
                          <span className="hidden sm:inline">
                            {`View ${service.title}`}
                          </span>
                        </Button>
                      </div>
                    </div>

                    <div className="lg:col-span-5 lg:pt-8">
                      <p className="text-xs font-medium text-ink-muted">
                        Fabrication scope
                      </p>
                      <ul className="mt-3 divide-y divide-workshop-rule-subtle border-y border-workshop-rule">
                        {service.applications.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-ink-secondary"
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
                    </div>
                  </div>
                </Container>
              </article>
            );
          }

          /* ==================================================================
           * CHAPTER 03: BATHROOM DOORS — Gallery-Grade Vertical 3:4 Triptych
           * ================================================================== */
          if (isBathroomDoors) {
            return (
              <article
                key={service.id}
                id={`service-${service.id}`}
                className="bg-workshop-white py-16 sm:py-20 lg:py-24"
              >
                <Container>
                  <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                    {/* Left Narrative Column (4 cols) */}
                    <div className="min-w-0 lg:col-span-4">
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

                      <div className="mx-auto mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mx-0 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center">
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
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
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
                          <span className="sm:hidden">View portfolio</span>
                          <span className="hidden sm:inline">
                            {`View ${service.title}`}
                          </span>
                        </Button>
                      </div>
                    </div>

                    {/* Right Studio Vertical Portrait Triptych (8 cols) */}
                    <div className="min-w-0 lg:col-span-8">
                      <div
                        data-gsap="fade"
                        className="overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-concrete p-2.5 sm:p-3.5"
                      >
                        {isPortraitShowcase && service.featuredPhotos ? (
                          <>
                            <div
                              data-gsap="stagger-group"
                              className="grid grid-cols-3 gap-2 sm:gap-3"
                            >
                              {service.featuredPhotos
                                .slice(0, 3)
                                .map((photo, pIdx) => (
                                  <button
                                    key={photo.id}
                                    type="button"
                                    data-gsap="stagger-item"
                                    onClick={() =>
                                      setLightboxState({
                                        items: lightboxItems,
                                        index: pIdx,
                                        serviceKey: service.categoryKey,
                                      })
                                    }
                                    aria-label={`View full screen: ${photo.title}`}
                                    className="group relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-xl bg-charcoal-950 ring-1 ring-workshop-rule transition-[box-shadow,border-color] duration-150 hover:ring-charcoal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                                  >
                                    <Image
                                      src={photo.src}
                                      alt={photo.alt}
                                      fill
                                      sizes="(max-width: 1024px) 31vw, 22vw"
                                      className="object-contain p-1 transition-transform duration-300 group-hover:scale-[1.02]"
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
                          </>
                        ) : (
                          <div className="min-h-[280px] overflow-hidden rounded-xl sm:aspect-[16/10]">
                            <ProjectPlaceholderVisual
                              schematicType={service.schematicType}
                              slotCode={service.placeholderCodePrefix}
                              categoryLabel={service.title}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Container>
              </article>
            );
          }

          /* ==================================================================
           * CHAPTER 02: ALUMINIUM LORRY BODIES — Asymmetric Dual-Tone Split
           * ================================================================== */
          return (
            <article
              key={service.id}
              id={`service-${service.id}`}
              className="bg-workshop-concrete py-16 sm:py-20 lg:py-24"
            >
              <Container>
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                  {/* Left Narrative Column (5 cols) */}
                  <div className="min-w-0 lg:col-span-5">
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

                    <div className="mx-auto mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mx-0 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center">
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
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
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
                        <span>View in portfolio</span>
                      </Button>
                    </div>
                  </div>

                  {/* Right Visual Stage (7 cols): Dark Charcoal Architectural Spec Plate or Live Photos */}
                  <div className="min-w-0 lg:col-span-7">
                    <div
                      data-gsap="fade"
                      className="overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 sm:p-3"
                    >
                      {hasConfirmedRealImage && activeStagePhoto ? (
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
                            className="block w-full overflow-hidden rounded-xl bg-charcoal-900 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                          >
                            <div
                              data-gsap="mask"
                              className="relative aspect-[4/3] w-full overflow-hidden"
                            >
                              <Image
                                src={activeStagePhoto.src}
                                alt={activeStagePhoto.alt}
                                fill
                                sizes="(max-width: 1024px) 100vw, 56vw"
                                className="object-cover object-center"
                              />
                            </div>
                          </button>
                          <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1 text-white">
                            <p className="min-w-0 truncate text-sm font-medium">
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
                              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 text-sm font-medium text-ink-dark-secondary hover:text-white"
                            >
                              <Expand className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                              <span>Full screen</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="overflow-hidden rounded-xl border border-white/10">
                          <ProjectPlaceholderVisual
                            schematicType={service.schematicType}
                            slotCode={service.placeholderCodePrefix}
                            categoryLabel={service.title}
                            statusLabel="Custom built to vehicle chassis"
                            theme="dark"
                          />
                        </div>
                      )}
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
    </GsapSection>
  );
}
