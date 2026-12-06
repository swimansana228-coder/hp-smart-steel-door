"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import type {
  LightboxImageItem,
  ProjectGallerySlot,
  ServiceShowcase,
} from "@/types";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { SteelLorryGallery } from "@/components/sections/SteelLorryGallery";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { cn } from "@/lib/utils";

const WORKSHOP_HERO_FALLBACK: CinematicPhotoItem & {
  readonly subtitle: string;
} = {
  id: "division-workshop-floor",
  src: "/images/workshop-interior.png",
  alt: "Interior of the H.P. Smart Steel Door (Pvt) Ltd. workshop in Kurundugahahetekma, Yakkatuwa",
  width: 1672,
  height: 941,
  title: "H.P. Smart Steel Door — Yakkatuwa workshop floor",
  subtitle:
    "Authentic in-house metalworking bay · Dedicated aluminium build photographs appear automatically once published in CMS.",
};

/**
 * Hero 2.5D real-photography stage on dedicated division landing pages
 * (/steel-lorry-bodies, /aluminium-lorry-bodies, /bathroom-doors).
 *
 * Uses confirmed CMS category photographs with aspect-faithful framing and
 * layered GSAP transitions; falls back honestly to the authentic Yakkatuwa
 * workshop floor photograph when a category currently has zero published photos.
 */
export function ServiceHeroPhotoStage({
  division,
}: {
  readonly division: ServiceShowcase;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const isPortraitDivision = division.galleryLayout === "portrait-grid";

  const slides = useMemo<
    readonly (CinematicPhotoItem & { readonly subtitle: string })[]
  >(() => {
    if (division.featuredPhotos && division.featuredPhotos.length > 0) {
      return division.featuredPhotos.map((item) => ({
        id: item.id,
        src: item.src,
        alt: item.alt,
        width: item.width,
        height: item.height,
        title: item.title,
        subtitle:
          item.summary ??
          `${division.title} · Authentic photograph from our Yakkatuwa workshop`,
      }));
    }

    if (division.image && !division.image.isTemporaryVisual) {
      return [
        {
          id: `hero-${division.id}`,
          src: division.image.src,
          alt: division.image.alt,
          width: division.image.width,
          height: division.image.height,
          title: division.title,
          subtitle: division.shortDescription,
        },
      ];
    }

    return [WORKSHOP_HERO_FALLBACK];
  }, [division]);

  const safeIdx = selectedIdx < slides.length ? selectedIdx : 0;
  const activeSlide = slides[safeIdx] ?? WORKSHOP_HERO_FALLBACK;
  const activeIsPortrait =
    isPortraitDivision || activeSlide.height > activeSlide.width * 1.05;

  const lightboxItems = useMemo<readonly LightboxImageItem[]>(
    () =>
      slides.map((s) => ({
        id: s.id,
        src: s.src,
        alt: s.alt,
        width: s.width,
        height: s.height,
        categoryLabel: division.title,
        title: s.title ?? division.title,
        summary: s.subtitle,
      })),
    [slides, division.title]
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2.5 sm:p-3">
      <CinematicPhotoStage
        photo={activeSlide}
        fallbackPhoto={WORKSHOP_HERO_FALLBACK}
        fit={activeIsPortrait ? "contain" : "cover"}
        variant={activeIsPortrait ? "portrait" : "hero"}
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
        onInspect={() => setLightboxIndex(safeIdx)}
        inspectLabel={`View full screen: ${activeSlide.title ?? division.title}`}
      />

      {slides.length > 1 && (
        <div
          role="group"
          aria-label={`Featured ${division.title} photographs`}
          className={cn(
            "mt-2.5 grid gap-2",
            slides.length === 2
              ? "grid-cols-2"
              : slides.length === 3
                ? "grid-cols-3"
                : "grid-cols-4"
          )}
        >
          {slides.map((slide, idx) => {
            const isCurrent = idx === safeIdx;
            const thumbIsPortrait =
              isPortraitDivision || slide.height > slide.width * 1.05;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                aria-pressed={isCurrent}
                aria-label={`Select photograph ${idx + 1}: ${slide.title ?? division.title}`}
                className={cn(
                  "group relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-950 transition-[opacity,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500",
                  isCurrent
                    ? "opacity-100 ring-2 ring-forge-500"
                    : "opacity-65 ring-1 ring-white/12 hover:opacity-100"
                )}
              >
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 22vw, 12vw"
                  className={cn(
                    "transition-transform duration-300 group-hover:scale-[1.04]",
                    thumbIsPortrait
                      ? "object-contain p-1"
                      : "object-cover object-center"
                  )}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">
            {activeSlide.title ?? division.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-ink-dark-muted">
            {activeSlide.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLightboxIndex(safeIdx)}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-charcoal-950 px-3 text-xs font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white"
        >
          <Expand className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          <span>Full screen</span>
        </button>
      </div>

      <ImageLightbox
        items={lightboxItems}
        currentIndex={lightboxIndex}
        enquiryService={division.categoryKey}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}

/**
 * Full CMS-driven category photograph gallery with aspect-faithful framing
 * and interactive full-screen ImageLightbox.
 */
export function ServiceCategoryGalleryClient({
  division,
  slots,
}: {
  readonly division: ServiceShowcase;
  readonly slots: readonly ProjectGallerySlot[];
}) {
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
  } | null>(null);

  const realSlots = slots.filter(
    (s): s is ProjectGallerySlot & { readonly imageSrc: string } =>
      Boolean(s.imageSrc) && !s.isPlaceholder
  );

  const lightboxItems: LightboxImageItem[] = realSlots.map((s) => ({
    id: s.id,
    src: s.imageSrc,
    alt: s.imageAlt,
    width: s.width ?? 1200,
    height: s.height ?? 1600,
    categoryLabel: s.categoryLabel,
    title: s.title,
    summary: s.summary,
  }));

  if (realSlots.length === 0) {
    return (
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-white p-3">
        <div className="overflow-hidden rounded-xl">
          <ProjectPlaceholderVisual
            schematicType={division.schematicType}
            slotCode={division.placeholderCodePrefix}
            categoryLabel={division.title}
            statusLabel="Custom built to vehicle chassis — verified build photographs added as projects complete"
            theme="dark"
          />
        </div>
        <p className="px-2 pt-3 pb-1 text-sm text-ink-secondary">
          Verified photographs of completed {division.title.toLowerCase()} are
          published here automatically through our workshop CMS as builds are
          cleared for publication. Contact us directly to discuss your chassis
          or custom specification.
        </p>
      </div>
    );
  }

  return (
    <>
      {division.categoryKey === "steel-lorry-bodies" ? (
        <SteelLorryGallery
          slots={realSlots}
          onOpen={(items, index) => setLightboxState({ items, index })}
        />
      ) : division.galleryLayout === "portrait-grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {realSlots.map((slot, idx) => (
            <article
              key={slot.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-workshop-rule-strong hover:shadow-[0_14px_30px_-18px_rgba(10,12,15,0.35)]"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxState({ items: lightboxItems, index: idx })
                }
                aria-label={`View full screen: ${slot.title}`}
                className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-charcoal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
              >
                <Image
                  src={slot.imageSrc}
                  alt={slot.imageAlt}
                  fill
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                  className="object-contain p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-md bg-charcoal-950/80 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
              <div className="px-2 pt-3 pb-2">
                <h3 className="font-display text-sm font-medium text-ink-primary sm:text-base">
                  {slot.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                  {slot.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {realSlots.map((slot, idx) => (
            <article
              key={slot.id}
              className="group overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-workshop-rule-strong hover:shadow-[0_14px_30px_-18px_rgba(10,12,15,0.35)]"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxState({ items: lightboxItems, index: idx })
                }
                aria-label={`View full screen: ${slot.title}`}
                className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
              >
                <Image
                  src={slot.imageSrc}
                  alt={slot.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </button>
              <div className="px-2 pt-3 pb-2">
                <h3 className="font-display text-base font-medium text-ink-primary">
                  {slot.title}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">{slot.summary}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      <ImageLightbox
        items={lightboxState?.items ?? []}
        currentIndex={lightboxState?.index ?? null}
        enquiryService={division.categoryKey}
        onClose={() => setLightboxState(null)}
        onChangeIndex={(next) =>
          setLightboxState((prev) => (prev ? { ...prev, index: next } : null))
        }
      />
    </>
  );
}
