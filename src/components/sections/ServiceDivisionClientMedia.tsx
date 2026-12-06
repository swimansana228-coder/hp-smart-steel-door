"use client";

import { useState } from "react";
import Image from "next/image";
import { Expand, Pause, Play } from "lucide-react";
import type {
  LightboxImageItem,
  OfficialCategoryKey,
  ProjectGallerySlot,
  ServiceShowcase,
} from "@/types";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { SteelLorryGallery } from "@/components/sections/SteelLorryGallery";
import { ProductShowcaseStage } from "@/components/three/ProductShowcaseStage";
import type { ProductShowcaseVariant } from "@/components/three/ProductShowcaseScene";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

const VARIANT_MAP: Record<OfficialCategoryKey, ProductShowcaseVariant> = {
  "steel-lorry-bodies": "steel-lorry",
  "aluminium-lorry-bodies": "aluminium-lorry",
  "bathroom-doors": "bathroom-door",
};

/**
 * Hero 3D conceptual studio stage on dedicated division pages, paired with
 * pause control and seamless WebGL-unavailable fallback.
 */
export function ServiceHero3dShowcase({
  division,
}: {
  readonly division: ServiceShowcase;
}) {
  const [paused, setPaused] = useState(false);
  const variant = VARIANT_MAP[division.categoryKey];

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2.5 sm:p-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/10]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_42%,rgba(212,218,227,0.09),rgba(10,12,15,0.96)_78%)]"
        />
        <ProductShowcaseStage
          variant={variant}
          paused={paused}
          className="h-full w-full bg-transparent"
          fallback={
            division.image && !division.image.isTemporaryVisual ? (
              <Image
                src={division.image.src}
                alt={division.image.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={
                  division.galleryLayout === "portrait-grid"
                    ? "bg-charcoal-950 object-contain p-3"
                    : "object-cover object-center"
                }
              />
            ) : (
              <ProjectPlaceholderVisual
                schematicType={division.schematicType}
                slotCode={division.placeholderCodePrefix}
                categoryLabel={division.title}
                statusLabel="Custom built to vehicle chassis"
                theme="dark"
              />
            )
          }
        >
          <div className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-2 rounded-lg border border-white/12 bg-charcoal-950/80 px-2.5 py-1.5 backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-forge-500"
            />
            <span className="text-[11px] font-medium text-ink-dark-secondary">
              Conceptual 3D illustration
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={
              paused
                ? `Resume ${division.title} 3D rotation`
                : `Pause ${division.title} 3D rotation`
            }
            className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950/85 text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </ProductShowcaseStage>
      </div>
      <div className="px-2 pt-2.5 pb-1">
        <p className="text-xs font-medium text-white">
          {division.title} — Conceptual 3D structural study
        </p>
        <p className="mt-0.5 text-[11px] text-ink-dark-muted">
          Illustrative 3D model · Every build is custom fabricated to customer chassis or doorway dimensions.
        </p>
      </div>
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
              className="group flex flex-col overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2 transition-colors duration-150 hover:border-workshop-rule-strong"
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
                  className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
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
              className="group overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2"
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
                  className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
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
