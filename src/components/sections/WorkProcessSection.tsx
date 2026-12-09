"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMotionOff } from "@/components/motion/MotionPreferences";
import Image from "next/image";
import { Expand } from "lucide-react";
import { Container } from "@/components/layout/Container";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import type { WorkshopStripPhoto } from "@/components/sections/AboutSection";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
} from "@/lib/motion/gsapConfig";
import { cn } from "@/lib/utils";
import type { LightboxImageItem } from "@/types";

interface ProcessStageSlide {
  readonly id: string;
  readonly tag: string;
  readonly title: string;
  readonly summary: string;
  readonly photo: CinematicPhotoItem;
}

const DEFAULT_WORKSHOP_SLIDE: ProcessStageSlide = {
  id: "process-workshop-floor",
  tag: "Workshop floor",
  title: "Forming, bending & cutting bay",
  summary:
    "Inside our Kurundugahahetekma, Yakkatuwa facility where sheet panels, channels, and structural frames are formed in-house.",
  photo: {
    id: "process-workshop-floor",
    src: "/images/workshop-interior.png",
    alt: "Interior of the H.P. Smart Steel Door manufacturing workshop showing forming equipment, material racks, and active fabrication",
    width: 1672,
    height: 941,
    title: "H.P. Smart Steel Door — Main fabrication floor",
  },
};

const processSteps = [
  {
    number: "01",
    tag: "Enquiry",
    title: "Consultation & measurement",
    description:
      "Share your commercial vehicle chassis details, cargo requirements, or washroom doorway dimensions by phone, WhatsApp, or at our Kurundugahahetekma workshop.",
  },
  {
    number: "02",
    tag: "Forming",
    title: "In-house metal bending & cutting",
    description:
      "Side panels, floor channels, and structural frame sections are bent, formed, and cut directly on our press-brake and roller-forming machinery.",
  },
  {
    number: "03",
    tag: "Fabrication",
    title: "Welding & panel assembly",
    description:
      "Our workshop team welds the structural frame and fits formed steel or aluminium panels, hinges, tailgate latches, or decorative bathroom door panels.",
  },
  {
    number: "04",
    tag: "Completion",
    title: "Priming, fitment & handover",
    description:
      "Completed builds undergo surface preparation and priming, vehicle chassis mounting or frame finishing, and workshop inspection prior to handover.",
  },
] as const;

/**
 * Dark architectural stage showcasing authentic workshop & fabrication photography
 * through our 2.5D CinematicPhotoStage, paired with H.P. Smart Steel Door's verified
 * four-step process and GSAP ScrollTrigger industrial-orange progress spine.
 */
export function WorkProcessSection({
  workshopPhotos = [],
}: {
  readonly workshopPhotos?: readonly WorkshopStripPhoto[];
} = {}) {
  const off = useMotionOff();
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const slides = useMemo<readonly ProcessStageSlide[]>(() => {
    const cmsSlides: ProcessStageSlide[] = workshopPhotos
      .slice(0, 3)
      .map((item, idx) => ({
        id: `process-fab-${item.id}`,
        tag: `Fabrication bay 0${idx + 1}`,
        title: item.title,
        summary:
          item.summary ||
          "Active steel bending, welding, and panel fitting in our Yakkatuwa workshop.",
        photo: {
          id: `process-fab-${item.id}`,
          src: item.src,
          alt: item.alt,
          width: item.width,
          height: item.height,
          title: item.title,
        },
      }));

    // Lead on real CMS fabrication-bay activity so Work Process opens with a
    // distinct authentic photograph from About & Aluminium, keeping the main
    // workshop floor inspectable alongside the fabrication shots.
    return cmsSlides.length > 0
      ? [...cmsSlides, DEFAULT_WORKSHOP_SLIDE]
      : [DEFAULT_WORKSHOP_SLIDE];
  }, [workshopPhotos]);

  const safeIdx = activeSlideIdx < slides.length ? activeSlideIdx : 0;
  const activeSlide = slides[safeIdx] ?? DEFAULT_WORKSHOP_SLIDE;

  const lightboxItems = useMemo<readonly LightboxImageItem[]>(
    () =>
      slides.map((slide) => ({
        id: slide.id,
        src: slide.photo.src,
        alt: slide.photo.alt,
        width: slide.photo.width,
        height: slide.photo.height,
        categoryLabel: `Work process · ${slide.tag}`,
        title: slide.title,
        summary: slide.summary,
      })),
    [slides]
  );

  useEffect(() => {
    const root = sectionRef.current;
    const timelineEl = timelineRef.current;
    const progressEl = progressLineRef.current;
    if (off || !root || !timelineEl || !progressEl) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add(MEDIA_QUERIES.tabletUpMotion, () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          progressEl,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineEl,
              start: "top 72%",
              end: "bottom 72%",
              scrub: 0.4,
            },
          }
        );
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [off]);

  return (
    <section id="process" ref={sectionRef} className="bg-charcoal-950 py-16 text-white lg:py-24">
      <Container>
        <p className="workshop-line">Our process</p>
        <h2 className="process-title mt-4">From measurement to handover</h2>
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-7 lg:sticky lg:top-24">
            <CinematicPhotoStage
              photo={activeSlide.photo}
              fallbackPhoto={DEFAULT_WORKSHOP_SLIDE.photo}
              fit="cover"
              variant="cinema"
              sizes="(max-width: 1024px) 100vw, 56vw"
              aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
              onInspect={() => setLightboxIndex(safeIdx)}
              inspectLabel={`View full screen: ${activeSlide.title}`}
            />
            <button type="button" onClick={() => setLightboxIndex(safeIdx)}
              className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left text-sm">
              <span aria-live="polite">{activeSlide.title}</span><Expand size={17} aria-hidden />
            </button>
            {slides.length > 1 && (
              <div role="group" aria-label="Workshop fabrication photographs" className="grid max-w-md grid-cols-4 gap-3">
                {slides.map((slide, idx) => (
                  <button key={slide.id} type="button" onClick={() => setActiveSlideIdx(idx)}
                    aria-pressed={idx === safeIdx} aria-label={`View workshop photo: ${slide.title}`}
                    className={cn("relative aspect-[4/3] min-h-11 overflow-hidden transition-opacity",
                      idx === safeIdx ? "ring-2 ring-forge-500" : "opacity-70 hover:opacity-100")}>
                    <Image src={slide.photo.src} alt="" fill sizes="110px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div ref={timelineRef} className="relative border-l border-white/20 lg:col-span-5">
            <div ref={progressLineRef} aria-hidden className="absolute -left-px inset-y-0 w-0.5 origin-top bg-forge-500" />
            <ol className="divide-y divide-white/20 pl-6 sm:pl-10">
              {processSteps.map((step) => (
                <li key={step.number} className="py-8 first:pt-0 last:pb-0">
                  <span className="font-mono text-sm text-forge-400">{step.number} / {step.tag}</span>
                  <h3 className="mt-3 font-display text-2xl font-semibold leading-tight">{step.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-dark-secondary">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>

      <ImageLightbox
        items={lightboxItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
