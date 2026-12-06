"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Box,
  Camera,
  Check,
  Expand,
  Layers,
  Pause,
  Play,
} from "lucide-react";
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
import { ProductShowcaseStage } from "@/components/three/ProductShowcaseStage";
import { Button } from "@/components/ui/Button";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  dispatchEnquiryServiceSelect,
  dispatchProjectCategorySelect,
} from "@/lib/events";
import { SERVICE_PAGE_PATHS } from "@/lib/seo/structuredData";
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
  const [paused3dByService, setPaused3dByService] = useState<
    Record<string, boolean>
  >({});
  const [alumViewMode, setAlumViewMode] = useState<"photo" | "3d">("photo");
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
    serviceKey: ServiceCategoryKey;
  } | null>(null);

  const steel3dScrollRef = useRef(0.5);
  const alum3dScrollRef = useRef(0.5);
  const door3dScrollRef = useRef(0.5);

  const toggle3dPause = (id: string) =>
    setPaused3dByService((prev) => ({ ...prev, [id]: !prev[id] }));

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

                  {/* Bottom Editorial Narrative + Conceptual 3D Steel Cargo-Body Study */}
                  <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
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

                      <div className="mt-6">
                        <p className="text-xs font-medium text-ink-muted">
                          Fabrication scope
                        </p>
                        <ul className="mt-2.5 divide-y divide-workshop-rule-subtle border-y border-workshop-rule">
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
                      </div>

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

                        <Link
                          href={SERVICE_PAGE_PATHS[service.categoryKey]}
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 px-2 text-sm font-medium text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-forge-600"
                        >
                          <span>Full division page</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    {/* Companion Conceptual 3D Steel Cargo-Body Study (5 cols) */}
                    <div className="lg:col-span-5 lg:pt-2">
                      <div className="overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 text-ink-dark-primary">
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-charcoal-950">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_42%,rgba(212,218,227,0.08),rgba(10,12,15,0.96)_78%)]"
                          />
                          <ProductShowcaseStage
                            variant="steel-lorry"
                            paused={Boolean(paused3dByService[service.id])}
                            scrollProgressRef={steel3dScrollRef}
                            className="h-full w-full bg-transparent"
                            fallback={
                              <ProjectPlaceholderVisual
                                schematicType={service.schematicType}
                                slotCode={service.placeholderCodePrefix}
                                categoryLabel={service.title}
                                statusLabel="Custom built to vehicle chassis"
                                theme="dark"
                              />
                            }
                          >
                            <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-charcoal-950/80 px-2 py-1 backdrop-blur-sm">
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-forge-500"
                              />
                              <span className="text-[11px] font-medium text-ink-dark-secondary">
                                Conceptual 3D structure
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggle3dPause(service.id)}
                              aria-pressed={Boolean(paused3dByService[service.id])}
                              aria-label={
                                paused3dByService[service.id]
                                  ? "Resume Steel Lorry Body 3D rotation"
                                  : "Pause Steel Lorry Body 3D rotation"
                              }
                              className="absolute top-2.5 right-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-charcoal-950/85 text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                            >
                              {paused3dByService[service.id] ? (
                                <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                              ) : (
                                <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                              )}
                            </button>
                          </ProductShowcaseStage>
                        </div>

                        <div className="px-2 pt-2.5 pb-1">
                          <p className="text-xs font-medium text-white">
                            Commercial steel cargo-body concept
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-ink-dark-muted">
                            Illustrative 3D composition · Actual builds are tailored to each customer chassis.
                          </p>
                        </div>
                      </div>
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

                        <Link
                          href={SERVICE_PAGE_PATHS[service.categoryKey]}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 px-1 text-sm font-medium text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-forge-600"
                        >
                          <span>Full division page</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    {/* Right Studio Vertical Portrait Gallery + Conceptual 3D Framed Door (8 cols) */}
                    <div className="min-w-0 lg:col-span-8">
                      <div
                        data-gsap="fade"
                        className="overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-concrete p-2.5 sm:p-3.5"
                      >
                        {isPortraitShowcase && service.featuredPhotos ? (
                          <>
                            <div
                              data-gsap="stagger-group"
                              className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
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
                                      sizes="(max-width: 640px) 46vw, 20vw"
                                      className="object-contain p-1 transition-transform duration-300 group-hover:scale-[1.02]"
                                    />
                                  </button>
                                ))}

                              {/* 4th Vertical Cell: Conceptual 3D Framed Bathroom Door Composition */}
                              <div
                                data-gsap="stagger-item"
                                className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-charcoal-950 ring-1 ring-charcoal-800"
                              >
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_42%,rgba(212,218,227,0.1),rgba(10,12,15,0.97)_80%)]"
                                />
                                <ProductShowcaseStage
                                  variant="bathroom-door"
                                  paused={Boolean(paused3dByService[service.id])}
                                  scrollProgressRef={door3dScrollRef}
                                  className="h-full w-full bg-transparent"
                                  fallback={
                                    <ProjectPlaceholderVisual
                                      schematicType={service.schematicType}
                                      slotCode={service.placeholderCodePrefix}
                                      categoryLabel={service.title}
                                      theme="dark"
                                    />
                                  }
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggle3dPause(service.id)}
                                    aria-pressed={Boolean(paused3dByService[service.id])}
                                    aria-label={
                                      paused3dByService[service.id]
                                        ? "Resume Bathroom Door 3D rotation"
                                        : "Pause Bathroom Door 3D rotation"
                                    }
                                    className="absolute top-2 right-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-charcoal-950/85 text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                                  >
                                    {paused3dByService[service.id] ? (
                                      <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                    ) : (
                                      <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                    )}
                                  </button>

                                  <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 rounded-md border border-white/12 bg-charcoal-950/85 px-2 py-1 text-center backdrop-blur-sm">
                                    <span className="text-[10px] font-medium text-ink-dark-secondary">
                                      Conceptual 3D frame
                                    </span>
                                  </div>
                                </ProductShowcaseStage>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                              <span className="text-xs tabular-nums text-ink-muted">
                                3 workshop photos + 1 conceptual 3D frame study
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
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/10]">
                            <ProductShowcaseStage
                              variant="bathroom-door"
                              paused={Boolean(paused3dByService[service.id])}
                              scrollProgressRef={door3dScrollRef}
                              className="h-full w-full bg-transparent"
                              fallback={
                                <ProjectPlaceholderVisual
                                  schematicType={service.schematicType}
                                  slotCode={service.placeholderCodePrefix}
                                  categoryLabel={service.title}
                                  theme="dark"
                                />
                              }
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

                      <Link
                        href={SERVICE_PAGE_PATHS[service.categoryKey]}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 px-1 text-sm font-medium text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-forge-600"
                      >
                        <span>Full division page</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {/* Right Visual Stage (7 cols): Conceptual 3D Aluminium Composition or Live CMS Photos */}
                  <div className="min-w-0 lg:col-span-7">
                    <div
                      data-gsap="fade"
                      className="overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 text-ink-dark-primary sm:p-3"
                    >
                      {hasConfirmedRealImage &&
                        activeStagePhoto &&
                        alumViewMode === "photo" ? (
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
                              className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10]"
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
                          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1 text-white">
                            <p className="min-w-0 truncate text-sm font-medium">
                              {activeStagePhoto.title}
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setAlumViewMode("3d")}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-white/15 px-2.5 text-xs font-medium text-ink-dark-secondary hover:border-white/30 hover:text-white"
                              >
                                <Box className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                <span>3D Concept</span>
                              </button>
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
                        </div>
                      ) : (
                        <div>
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/10]">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_42%,rgba(220,224,231,0.11),rgba(10,12,15,0.96)_78%)]"
                            />
                            <ProductShowcaseStage
                              variant="aluminium-lorry"
                              paused={Boolean(paused3dByService[service.id])}
                              scrollProgressRef={alum3dScrollRef}
                              className="h-full w-full bg-transparent"
                              fallback={
                                <ProjectPlaceholderVisual
                                  schematicType={service.schematicType}
                                  slotCode={service.placeholderCodePrefix}
                                  categoryLabel={service.title}
                                  statusLabel="Custom built to vehicle chassis"
                                  theme="dark"
                                />
                              }
                            >
                              <div className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-2 rounded-lg border border-white/12 bg-charcoal-950/80 px-2.5 py-1.5 backdrop-blur-sm">
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-forge-500"
                                />
                                <span className="text-[11px] font-medium text-ink-dark-secondary">
                                  Conceptual 3D composition
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggle3dPause(service.id)}
                                aria-pressed={Boolean(paused3dByService[service.id])}
                                aria-label={
                                  paused3dByService[service.id]
                                    ? "Resume Aluminium Lorry Body 3D rotation"
                                    : "Pause Aluminium Lorry Body 3D rotation"
                                }
                                className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950/85 text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                              >
                                {paused3dByService[service.id] ? (
                                  <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                ) : (
                                  <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                )}
                              </button>
                            </ProductShowcaseStage>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-white">
                                Lightweight metallic aluminium cargo-body concept
                              </p>
                              <p className="mt-0.5 text-xs text-ink-dark-muted">
                                Illustrative 3D composition · Custom fabricated to your commercial vehicle chassis.
                              </p>
                            </div>
                            {hasConfirmedRealImage && activeStagePhoto && (
                              <button
                                type="button"
                                onClick={() => setAlumViewMode("photo")}
                                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border border-white/15 px-2.5 text-xs font-medium text-ink-dark-secondary hover:border-white/30 hover:text-white"
                              >
                                <Camera className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                                <span>Workshop Photo</span>
                              </button>
                            )}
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
