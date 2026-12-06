"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Expand,
  Layers,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type {
  LightboxImageItem,
  ServiceCategoryKey,
  ServiceShowcase,
} from "@/types";
import { Container } from "@/components/layout/Container";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import { GsapSection } from "@/components/motion/GsapMotion";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/Button";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  dispatchEnquiryServiceSelect,
  dispatchProjectCategorySelect,
} from "@/lib/events";
import { SERVICE_PAGE_PATHS } from "@/lib/seo/structuredData";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const AUTHENTIC_WORKSHOP_STAGE_PHOTO: CinematicPhotoItem = {
  id: "aluminium-workshop-floor",
  src: "/images/workshop-interior.png",
  alt: "Interior of the H.P. Smart Steel Door (Pvt) Ltd. workshop in Kurundugahahetekma, Yakkatuwa where custom aluminium lorry bodies are fabricated",
  width: 1672,
  height: 941,
  title: "H.P. Smart Steel Door — Yakkatuwa fabrication workshop",
};

const AUTHENTIC_WORKSHOP_LIGHTBOX_ITEM: LightboxImageItem = {
  id: "aluminium-workshop-floor",
  src: "/images/workshop-interior.png",
  alt: AUTHENTIC_WORKSHOP_STAGE_PHOTO.alt,
  width: 1672,
  height: 941,
  categoryLabel: "Aluminium Lorry Bodies · Yakkatuwa Workshop",
  title: "Custom aluminium lorry bodies — fabricated in-house",
  summary:
    "Inside our Kurundugahahetekma, Yakkatuwa workshop. Confirmed aluminium build photographs appear here automatically as projects are published in our CMS.",
};

/**
 * Three Visually Distinctive Manufacturing Categories — Built Around Real Company Photography:
 * 1. Steel Lorry Bodies    — Wide 2.5D cinema stage + layered build switcher + balanced editorial spec ledger
 * 2. Aluminium Lorry Bodies — Confirmed CMS aluminium photography or authentic Yakkatuwa workshop floor stage (never misclassifying steel)
 * 3. Bathroom Doors         — Gallery-grade 4-up vertical 3:4 portrait studio showcase of all real decorative doors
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
            Boolean(service.featuredPhotos && service.featuredPhotos.length >= 2);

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
           * CHAPTER 01: STEEL LORRY BODIES — Wide 2.5D Cinema Stage + Spec Ledger
           * ================================================================== */
          if (isSteelLorry) {
            return (
              <article
                key={service.id}
                id={`service-${service.id}`}
                className="bg-workshop-white py-16 sm:py-20 lg:py-24"
              >
                <Container>
                  {/* Top Dark 2.5D Cinema Showcase Frame */}
                  <div
                    data-gsap="fade"
                    className="overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 text-ink-dark-primary sm:p-3.5"
                  >
                    {hasConfirmedRealImage && activeStagePhoto ? (
                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                        {/* Main 2.5D Flagship Real Build Stage */}
                        <div className="min-w-0 lg:col-span-9">
                          <CinematicPhotoStage
                            photo={{
                              id: activeStagePhoto.id,
                              src: activeStagePhoto.src,
                              alt: activeStagePhoto.alt,
                              width: activeStagePhoto.width,
                              height: activeStagePhoto.height,
                              title: activeStagePhoto.title,
                            }}
                            fit={
                              activeStagePhoto.height > activeStagePhoto.width * 1.05
                                ? "contain"
                                : "cover"
                            }
                            variant="cinema"
                            sizes="(max-width: 1024px) 100vw, 72vw"
                            aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                            onInspect={() =>
                              setLightboxState({
                                items: lightboxItems,
                                index: selectedIdx,
                                serviceKey: service.categoryKey,
                              })
                            }
                            inspectLabel={`View full screen: ${activeStagePhoto.title}`}
                          />

                          <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-white">
                                {activeStagePhoto.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-ink-dark-muted">
                                {`Build ${selectedIdx + 1} of ${lightboxItems.length} · Authentic completed workshop build`}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  items: lightboxItems,
                                  index: selectedIdx,
                                  serviceKey: service.categoryKey,
                                })
                              }
                              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-charcoal-900 px-3 text-xs font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white"
                            >
                              <Expand
                                className="h-3.5 w-3.5 text-ink-dark-muted"
                                strokeWidth={1.6}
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
                                    "group relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-900 transition-[opacity,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 lg:flex-1",
                                    isCurrent
                                      ? "opacity-100 ring-2 ring-forge-500"
                                      : "opacity-65 ring-1 ring-white/12 hover:opacity-100"
                                  )}
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(max-width: 1024px) 32vw, 22vw"
                                    className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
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

                  {/* Balanced Bottom Editorial Narrative (7 cols) + Fabrication Scope Ledger (5 cols) */}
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

                      {/* Centered, equal-width stacked mobile CTA buttons */}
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

                        <Link
                          href={SERVICE_PAGE_PATHS[service.categoryKey]}
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 px-2 text-sm font-medium text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-forge-600"
                        >
                          <span>Full division page</span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>

                    {/* Clean Architectural Fabrication Scope Ledger (5 cols) */}
                    <div className="rounded-2xl border border-workshop-rule bg-workshop-concrete p-6 sm:p-7 lg:col-span-5">
                      <p className="text-xs font-medium text-forge-600">
                        Fabrication scope
                      </p>
                      <p className="mt-1 font-display text-base font-medium text-ink-primary">
                        Built around your vehicle chassis
                      </p>
                      <ul className="mt-4 divide-y divide-workshop-rule-subtle border-y border-workshop-rule">
                        {service.applications.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 py-3 text-sm leading-relaxed text-ink-secondary"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-forge-600"
                              strokeWidth={1.6}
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
           * CHAPTER 03: BATHROOM DOORS — Gallery-Grade 4-Up Real Portrait Studio
           * ================================================================== */
          if (isBathroomDoors) {
            const visibleDoors = service.featuredPhotos?.slice(0, 4) ?? [];
            const activeDoor =
              visibleDoors[selectedIdx] ?? visibleDoors[0] ?? activeStagePhoto;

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

                        <Link
                          href={SERVICE_PAGE_PATHS[service.categoryKey]}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 px-1 text-sm font-medium text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-forge-600"
                        >
                          <span>Full division page</span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>

                    {/* Right Real-Photography Studio Portrait Gallery (8 cols) */}
                    <div className="min-w-0 lg:col-span-8">
                      <div
                        data-gsap="fade"
                        className="overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-concrete p-2.5 sm:p-3.5"
                      >
                        {isPortraitShowcase && visibleDoors.length > 0 ? (
                          <>
                            <div
                              data-gsap="stagger-group"
                              className={cn(
                                "grid grid-cols-2 gap-2.5 sm:gap-3",
                                visibleDoors.length === 2
                                  ? "sm:grid-cols-2"
                                  : visibleDoors.length === 3
                                    ? "sm:grid-cols-3"
                                    : "sm:grid-cols-4"
                              )}
                            >
                              {visibleDoors.map((photo, pIdx) => (
                                <button
                                  key={photo.id}
                                  type="button"
                                  data-gsap="stagger-item"
                                  onMouseEnter={() =>
                                    setActivePhotoByService((prev) => ({
                                      ...prev,
                                      [service.id]: pIdx,
                                    }))
                                  }
                                  onFocus={() =>
                                    setActivePhotoByService((prev) => ({
                                      ...prev,
                                      [service.id]: pIdx,
                                    }))
                                  }
                                  onClick={() =>
                                    setLightboxState({
                                      items: lightboxItems,
                                      index: pIdx,
                                      serviceKey: service.categoryKey,
                                    })
                                  }
                                  aria-label={`View full screen: ${photo.title}`}
                                  className="group relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-xl bg-charcoal-950 ring-1 ring-workshop-rule transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-16px_rgba(10,12,15,0.5)] hover:ring-charcoal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                                >
                                  <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_40%,rgba(212,218,227,0.08),rgba(9,11,14,0.94)_82%)]"
                                  />
                                  <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    fill
                                    sizes="(max-width: 640px) 46vw, 20vw"
                                    className="object-contain p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                  />
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-charcoal-950/90 via-charcoal-950/35 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                                  />
                                  <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 truncate text-left text-xs font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                                    {photo.title}
                                  </span>
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-ink-primary">
                                  {activeDoor?.title ?? service.title}
                                </p>
                                <p className="text-xs tabular-nums text-ink-muted">
                                  {`${visibleDoors.length} real decorative door photographs · Uncropped full-frame view`}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxState({
                                    items: lightboxItems,
                                    index: selectedIdx,
                                    serviceKey: service.categoryKey,
                                  })
                                }
                                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:text-forge-600"
                              >
                                <Expand
                                  className="h-4 w-4 text-ink-muted"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                <span>
                                  View all {lightboxItems.length} photos
                                </span>
                              </button>
                            </div>
                          </>
                        ) : activeStagePhoto ? (
                          <CinematicPhotoStage
                            photo={{
                              id: activeStagePhoto.id,
                              src: activeStagePhoto.src,
                              alt: activeStagePhoto.alt,
                              width: activeStagePhoto.width,
                              height: activeStagePhoto.height,
                              title: activeStagePhoto.title,
                            }}
                            fit="contain"
                            variant="portrait"
                            sizes="(max-width: 1024px) 100vw, 60vw"
                            aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                            onInspect={() =>
                              setLightboxState({
                                items: lightboxItems,
                                index: 0,
                                serviceKey: service.categoryKey,
                              })
                            }
                          />
                        ) : (
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/10]">
                            <ProjectPlaceholderVisual
                              schematicType={service.schematicType}
                              slotCode={service.placeholderCodePrefix}
                              categoryLabel={service.title}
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
          }

          /* ==================================================================
           * CHAPTER 02: ALUMINIUM LORRY BODIES — Confirmed CMS Photos or
           * Authentic Yakkatuwa Workshop Floor Stage (Never misclassifying steel)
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

                      <Link
                        href={SERVICE_PAGE_PATHS[service.categoryKey]}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 px-1 text-sm font-medium text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-forge-600"
                      >
                        <span>Full division page</span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>

                  {/* Right Visual Stage (7 cols): Live Confirmed CMS Aluminium Photos OR Authentic Workshop Photo */}
                  <div className="min-w-0 lg:col-span-7">
                    <div
                      data-gsap="fade"
                      className="overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 text-ink-dark-primary sm:p-3"
                    >
                      {hasConfirmedRealImage && activeStagePhoto ? (
                        <div>
                          <CinematicPhotoStage
                            photo={{
                              id: activeStagePhoto.id,
                              src: activeStagePhoto.src,
                              alt: activeStagePhoto.alt,
                              width: activeStagePhoto.width,
                              height: activeStagePhoto.height,
                              title: activeStagePhoto.title,
                            }}
                            fit={
                              activeStagePhoto.height > activeStagePhoto.width * 1.05
                                ? "contain"
                                : "cover"
                            }
                            variant="cinema"
                            sizes="(max-width: 1024px) 100vw, 56vw"
                            aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                            onInspect={() =>
                              setLightboxState({
                                items: lightboxItems,
                                index: selectedIdx,
                                serviceKey: service.categoryKey,
                              })
                            }
                            inspectLabel={`View full screen: ${activeStagePhoto.title}`}
                          />

                          {hasLandscapeSwitcher && service.featuredPhotos && (
                            <div className="mt-2.5 grid grid-cols-4 gap-2">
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
                                      "relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-900 transition-opacity duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500",
                                      isCurrent
                                        ? "opacity-100 ring-2 ring-forge-500"
                                        : "opacity-60 ring-1 ring-white/12 hover:opacity-100"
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

                          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1 text-white">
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
                              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-charcoal-900 px-3 text-xs font-medium text-ink-dark-secondary transition-colors hover:border-white/30 hover:text-white"
                            >
                              <Expand
                                className="h-3.5 w-3.5"
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                              <span>Full screen</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <CinematicPhotoStage
                            photo={AUTHENTIC_WORKSHOP_STAGE_PHOTO}
                            fit="cover"
                            variant="feature"
                            sizes="(max-width: 1024px) 100vw, 56vw"
                            aspectClassName="aspect-[16/10]"
                            onInspect={() =>
                              setLightboxState({
                                items: [AUTHENTIC_WORKSHOP_LIGHTBOX_ITEM],
                                index: 0,
                                serviceKey: service.categoryKey,
                              })
                            }
                            inspectLabel="View full screen: H.P. Smart Steel Door Yakkatuwa workshop"
                          />

                          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-white">
                                Built in our Yakkatuwa metalworking workshop
                              </p>
                              <p className="mt-0.5 text-xs text-ink-dark-muted">
                                Authentic workshop floor · Dedicated aluminium build photos appear here automatically once published in CMS.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  items: [AUTHENTIC_WORKSHOP_LIGHTBOX_ITEM],
                                  index: 0,
                                  serviceKey: service.categoryKey,
                                })
                              }
                              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-charcoal-900 px-3 text-xs font-medium text-ink-dark-secondary transition-colors hover:border-white/30 hover:text-white"
                            >
                              <Expand
                                className="h-3.5 w-3.5"
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                              <span>Full screen</span>
                            </button>
                          </div>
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
