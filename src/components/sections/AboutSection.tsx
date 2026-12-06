"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Expand, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { LightboxImageItem } from "@/types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import { GsapSection } from "@/components/motion/GsapMotion";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export interface WorkshopStripPhoto {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly summary: string;
}

const workshopZones = [
  {
    title: "Material racks & forming rollers",
    detail:
      "Organized metal profile storage racks alongside mechanical roller-forming equipment for channels and frames.",
  },
  {
    title: "Sheet metal forming & cutting",
    detail:
      "Dedicated industrial press-brake and cutting machinery along our main workshop floor.",
  },
  {
    title: "Welding & frame assembly",
    detail:
      "Hands-on welding, grinding, and lorry body or bathroom door assembly carried out in-house.",
  },
] as const;

const MAIN_WORKSHOP_STAGE_PHOTO: CinematicPhotoItem = {
  id: "about-workshop-photo",
  src: "/images/workshop-interior.png",
  alt: "Interior view of the H.P. Smart Steel Door (Pvt) Ltd. manufacturing workshop showing steel forming machinery, profile storage racks, frame assemblies, and technicians at work",
  width: 1672,
  height: 941,
  title: "H.P. Smart Steel Door — Main workshop floor",
};

const MAIN_WORKSHOP_LIGHTBOX_ITEM: LightboxImageItem = {
  id: "about-workshop-photo",
  src: "/images/workshop-interior.png",
  alt: MAIN_WORKSHOP_STAGE_PHOTO.alt,
  width: 1672,
  height: 941,
  categoryLabel: "Inside our workshop",
  title: "H.P. Smart Steel Door — Main workshop floor",
  summary:
    "Active metal forming, cutting, and assembly operations inside our Kurundugahahetekma, Yakkatuwa manufacturing facility.",
};

/**
 * Editorial Company Introduction & Workshop showcase combining asymmetric
 * agency header layout, 2.5D-staged real workshop photography, a dark
 * charcoal workshop capability column, and real CMS fabrication stills.
 */
export function AboutSection({
  workshopPhotos = [],
}: {
  readonly workshopPhotos?: readonly WorkshopStripPhoto[];
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const lightboxItems = useMemo<readonly LightboxImageItem[]>(
    () => [
      MAIN_WORKSHOP_LIGHTBOX_ITEM,
      ...workshopPhotos.map((p) => ({
        id: `workshop-${p.id}`,
        src: p.src,
        alt: p.alt,
        width: p.width,
        height: p.height,
        categoryLabel: "Workshop & Fabrication",
        title: p.title,
        summary: p.summary,
      })),
    ],
    [workshopPhotos]
  );

  return (
    <GsapSection
      id="about"
      className="border-b border-workshop-rule bg-workshop-white py-20 text-ink-primary sm:py-24 lg:py-28"
    >
      <Container>
        {/* Asymmetric Editorial Split Header */}
        <SectionHeader
          eyebrow="About our workshop"
          title="An authentic Sri Lankan metalworking and fabrication workshop"
          description="Operating from Kurundugahahetekma, Batapola Road, Yakkatuwa, H.P. Smart Steel Door (Pvt) Ltd. fabricates custom Steel Lorry Bodies, Aluminium Lorry Bodies, and framed Bathroom Doors using dedicated in-house forming, cutting, and welding equipment."
          theme="light"
          align="editorial"
        />

        {/* Asymmetric Feature Grid: 2.5D Real Workshop Photo + Tall Charcoal Anchor Column */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left 8 cols: Unobstructed Main Workshop Photograph */}
          <figure className="flex flex-col justify-between overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-concrete p-2 lg:col-span-8">
            <CinematicPhotoStage
              photo={MAIN_WORKSHOP_STAGE_PHOTO}
              fit="cover"
              variant="feature"
              sizes="(max-width: 1024px) 100vw, 66vw"
              aspectClassName="aspect-[16/9]"
              onInspect={() => setLightboxIndex(0)}
              inspectLabel="View full screen: H.P. Smart Steel Door main workshop floor"
            />

            <figcaption className="flex flex-wrap items-center justify-between gap-3 px-3 pt-3 pb-1.5 sm:px-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-primary">
                  Inside our main workshop floor
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Kurundugahahetekma, Batapola Road, Yakkatuwa, Sri Lanka
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950 hover:bg-workshop-concrete"
              >
                <Expand
                  className="h-4 w-4 text-ink-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Full screen</span>
              </button>
            </figcaption>
          </figure>

          {/* Right 4 cols: Tall Matte Charcoal Workshop Anchor Panel */}
          <div
            data-gsap="fade"
            className="flex flex-col justify-between rounded-2xl border border-charcoal-850 bg-charcoal-950 p-6 text-ink-dark-primary sm:p-7 lg:col-span-4"
          >
            <div>
              <BrandLogo
                theme="dark"
                layout="horizontal"
                size="sm"
                showTagline
                asLink={false}
              />

              <p className="mt-5 text-sm leading-relaxed text-ink-dark-secondary">
                Every commercial body and washroom door frame is fabricated around
                real chassis or doorway dimensions on our own floor—never forced
                into generic off-the-shelf sizing.
              </p>

              <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {workshopZones.map((zone) => (
                  <div key={zone.title} className="py-3.5">
                    <h3 className="font-display text-sm font-medium text-white">
                      {zone.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-dark-muted">
                      {zone.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-1">
              <a
                href={siteConfig.contact.mapsDirectionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-white/15 bg-charcoal-900 px-4 text-sm font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-forge-400"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="truncate">Visit Yakkatuwa workshop</span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-ink-dark-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Real Workshop Fabrication Filmstrip (from live Supabase CMS when available) */}
        {workshopPhotos.length > 0 && (
          <div className="mt-10 border-t border-workshop-rule pt-8">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-medium text-ink-primary">
                Work in progress inside our fabrication bay
              </h3>
              <p className="text-xs text-ink-muted">
                Select any photograph to view full screen
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              {workshopPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  data-gsap="stagger-item"
                  onClick={() => setLightboxIndex(idx + 1)}
                  aria-label={`View workshop photograph: ${photo.title}`}
                  className="group overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2 text-left transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-workshop-rule-strong hover:shadow-[0_14px_30px_-18px_rgba(10,12,15,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-950">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2.5 truncate px-1.5 pb-1 text-sm font-medium text-ink-primary">
                    {photo.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </Container>

      <ImageLightbox
        items={lightboxItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </GsapSection>
  );
}
