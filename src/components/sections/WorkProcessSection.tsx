"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  MOTION,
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
    if (!root || !timelineEl || !progressEl) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add(MEDIA_QUERIES.motionSafe, () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-proc="heading"]', {
          y: 22,
          opacity: 0,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.base,
          ease: MOTION.ease,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root,
            start: MOTION.triggerStart,
            once: true,
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>('[data-proc="step"]');
        cards.forEach((card) => {
          gsap.from(card, {
            y: 20,
            opacity: 0,
            duration: MOTION.duration.base,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true,
            },
          });
        });
      }, root);

      return () => ctx.revert();
    });

    // Scrubbed industrial-orange center spine on tablet+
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
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-workshop-rule bg-workshop-white py-16 sm:py-24"
    >
      <Container>
        {/* Rounded Dark Charcoal Architectural Stage */}
        <div className="relative overflow-hidden rounded-3xl border border-charcoal-850 bg-charcoal-950 px-5 py-14 text-ink-dark-primary sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          {/* Subtle top machined metallic sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(212,218,227,0.08),transparent_75%)]"
          />

          {/* Centered Editorial Intro */}
          <div className="relative mx-auto max-w-2xl text-center">
            <div
              data-proc="heading"
              className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary"
            >
              <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
              <span>Work process</span>
            </div>

            <h2
              data-proc="heading"
              className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem]"
            >
              From first measurement to workshop handover
            </h2>

            <p
              data-proc="heading"
              className="mt-4 text-base leading-relaxed text-ink-dark-secondary"
            >
              Every lorry body and bathroom door follows four direct fabrication
              stages carried out by our team in Yakkatuwa.
            </p>
          </div>

          {/* Authentic Workshop & Fabrication 2.5D Photography Stage */}
          <div className="relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2.5 sm:mt-12 sm:p-3.5">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              {/* Main Real Workshop Photograph Viewport (8 cols) */}
              <div className="min-w-0 lg:col-span-8">
                <CinematicPhotoStage
                  photo={activeSlide.photo}
                  fallbackPhoto={DEFAULT_WORKSHOP_SLIDE.photo}
                  fit="cover"
                  variant="cinema"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                  onInspect={() => setLightboxIndex(safeIdx)}
                  inspectLabel={`View full screen: ${activeSlide.title}`}
                />
              </div>

              {/* Companion Authentic Fabrication Bay Selector (4 cols) */}
              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-charcoal-950 p-4 sm:p-5 lg:col-span-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-forge-400">
                    <span
                      aria-hidden="true"
                      className="h-[2px] w-4 bg-forge-500"
                    />
                    <span>{activeSlide.tag}</span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-medium text-white sm:text-xl">
                    {activeSlide.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-ink-dark-secondary sm:text-sm">
                    {activeSlide.summary}
                  </p>
                </div>

                <div className="mt-5">
                  {slides.length > 1 && (
                    <>
                      <p className="text-xs font-medium text-ink-dark-muted">
                        Inspect workshop photographs
                      </p>
                      <div
                        role="group"
                        aria-label="Workshop fabrication photographs"
                        className="mt-2.5 grid grid-cols-4 gap-2 lg:grid-cols-2"
                      >
                        {slides.map((slide, idx) => {
                          const isSelected = idx === safeIdx;
                          return (
                            <button
                              key={slide.id}
                              type="button"
                              onClick={() => setActiveSlideIdx(idx)}
                              aria-pressed={isSelected}
                              aria-label={`View workshop photo: ${slide.title}`}
                              className={cn(
                                "group relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-charcoal-900 transition-[opacity,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500",
                                isSelected
                                  ? "opacity-100 ring-2 ring-forge-500"
                                  : "opacity-65 ring-1 ring-white/12 hover:opacity-100"
                              )}
                            >
                              <Image
                                src={slide.photo.src}
                                alt=""
                                fill
                                sizes="(max-width: 1024px) 22vw, 12vw"
                                className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeIdx)}
                    className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-charcoal-900 px-3 text-xs font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850"
                  >
                    <Expand
                      className="h-3.5 w-3.5 text-ink-dark-muted"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span>Inspect photograph full screen</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Alternating Vertical Progress Timeline */}
          <div ref={timelineRef} className="relative mx-auto mt-14 max-w-4xl">
            {/* Static Spine Track */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-5 w-px bg-white/12 md:left-1/2 md:-translate-x-1/2"
            />
            {/* Animated Forge-Orange Progress Line */}
            <div
              ref={progressLineRef}
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-5 w-[2px] origin-top bg-forge-500 md:left-1/2 md:-translate-x-1/2"
            />

            <ol className="space-y-8 md:space-y-12">
              {processSteps.map((step, idx) => {
                const isRightSide = idx % 2 === 1;
                return (
                  <li
                    key={step.number}
                    data-proc="step"
                    className="relative grid grid-cols-1 items-center pl-14 md:grid-cols-2 md:gap-14 md:pl-0"
                  >
                    {/* Timeline Node Badge */}
                    <div
                      aria-hidden="true"
                      className="absolute top-5 left-0 flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-charcoal-900 font-mono text-xs font-medium tabular-nums text-white md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                    >
                      {step.number}
                    </div>

                    {/* Step Card (alternates sides on md+) */}
                    <div
                      className={cn(
                        "rounded-2xl border border-white/10 bg-charcoal-900/90 p-5 sm:p-6",
                        isRightSide
                          ? "md:col-start-2"
                          : "md:col-start-1 md:text-right"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 text-xs font-medium text-forge-400",
                          !isRightSide && "md:flex-row-reverse"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="h-[2px] w-4 bg-forge-500"
                        />
                        <span>{step.tag}</span>
                      </span>

                      <h3 className="mt-2.5 font-display text-lg font-medium text-white sm:text-xl">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-ink-dark-secondary">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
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
