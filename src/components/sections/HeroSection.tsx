"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { Button } from "@/components/ui/Button";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
  MOTION,
} from "@/lib/motion/gsapConfig";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { ServiceShowcase } from "@/types";

export interface HeroFeaturePhoto {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly caption: string;
}

const FALLBACK_WORKSHOP_PHOTO: HeroFeaturePhoto = {
  src: "/images/workshop-interior.png",
  alt: "Interior of the H.P. Smart Steel Door manufacturing workshop in Kurundugahahetekma, Yakkatuwa",
  width: 1672,
  height: 941,
  title: "Kurundugahahetekma manufacturing workshop",
  caption: "Inside our workshop · Yakkatuwa, Sri Lanka",
};

/**
 * Cinematic Industrial Craftsmanship Hero:
 * - Deep matte charcoal architectural atmosphere with controlled machined lighting
 * - GSAP sequenced masked headline entrance + elevated flagship company photography
 * - Interactive 3-category preview rail anchored cleanly to the flagship showcase
 * - Desktop subtle depth parallax via GSAP ScrollTrigger (auto-disabled under reduced motion & mobile)
 */
export function HeroSection({
  divisions: divisionsProp,
  heroPhoto,
}: {
  readonly divisions?: readonly ServiceShowcase[];
  readonly heroPhoto?: HeroFeaturePhoto | null;
} = {}) {
  const { hero, contact } = siteConfig;
  const divisions = divisionsProp ?? siteConfig.divisions;

  const sectionRef = useRef<HTMLElement>(null);
  const stageMediaRef = useRef<HTMLDivElement>(null);

  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const defaultPhoto =
    heroPhoto && !heroImageFailed ? heroPhoto : FALLBACK_WORKSHOP_PHOTO;
  const activeDivision =
    activeStageIndex !== null ? divisions[activeStageIndex] : null;

  const activeIsPortrait = Boolean(
    activeDivision?.image &&
      activeDivision.image.height > activeDivision.image.width
  );

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add(MEDIA_QUERIES.motionSafe, () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: MOTION.ease },
        });

        tl.from('[data-hero="eyebrow"]', {
          y: 12,
          opacity: 0,
          duration: 0.45,
          clearProps: "transform,opacity",
        })
          .from(
            '[data-hero="line"]',
            {
              yPercent: 105,
              duration: 0.72,
              stagger: 0.09,
              clearProps: "transform",
            },
            "-=0.25"
          )
          .from(
            '[data-hero="copy"], [data-hero="cta"], [data-hero="meta"]',
            {
              y: 16,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            "-=0.38"
          )
          .from(
            '[data-hero="stage"]',
            {
              y: 28,
              opacity: 0,
              duration: 0.8,
              clearProps: "transform,opacity",
            },
            "-=0.45"
          );
      }, root);

      return () => ctx.revert();
    });

    // Subtle controlled depth parallax on desktop only
    mm.add(MEDIA_QUERIES.desktopMotion, () => {
      const media = stageMediaRef.current;
      if (!media) return undefined;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          media,
          { yPercent: -2.5 },
          {
            yPercent: 2.5,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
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
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-white/10 bg-charcoal-950 text-ink-dark-primary"
    >
      {/* Controlled machined-steel top rim lighting — subtle depth without glowing blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(212,218,227,0.09),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060709] to-transparent"
      />

      <Container className="relative pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        {/* Top Editorial Headline Block */}
        <div className="mx-auto max-w-5xl text-center">
          <div
            data-hero="eyebrow"
            className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary"
          >
            <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
            <span>{hero.eyebrow}</span>
          </div>

          <h1 className="mt-5 font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.65rem] xl:text-[4.15rem]">
            <span className="block overflow-hidden pb-1">
              <span data-hero="line" className="block">
                Custom lorry bodies &amp;
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span data-hero="line" className="block text-steel-200">
                framed bathroom doors
              </span>
            </span>
          </h1>

          <p
            data-hero="copy"
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-dark-secondary sm:text-lg"
          >
            {hero.supportingText}
          </p>

          {/* Centered Mobile Stacked / Inline Desktop CTAs */}
          <div
            data-hero="cta"
            className="mx-auto mt-8 flex max-w-sm flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center"
          >
            <Button
              href={hero.primaryCta.href}
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <span>{hero.primaryCta.label}</span>
              <ArrowDownRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Button>

            <Button
              href={hero.secondaryCta.href}
              variant="metallic"
              size="lg"
              className="w-full sm:w-auto"
            >
              <span>{hero.secondaryCta.label}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Button>
          </div>

          {/* Quiet Workshop Metadata Line */}
          <div
            data-hero="meta"
            className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-dark-muted"
          >
            <span className="font-medium text-ink-dark-secondary">
              {siteConfig.tagline}
            </span>
            <a
              href={contact.telephoneHref}
              className="inline-flex min-h-10 items-center gap-2 tabular-nums text-ink-dark-secondary transition-colors duration-150 hover:text-white"
            >
              <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{contact.telephone}</span>
            </a>
            <a
              href={contact.mapsDirectionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 text-ink-dark-secondary transition-colors duration-150 hover:text-white"
            >
              <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{contact.shortLocation}</span>
            </a>
          </div>
        </div>

        {/* Elevated Flagship Photography Stage (GetLayers-inspired rising layered bezel) */}
        <div
          data-hero="stage"
          className="mt-10 overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2 sm:mt-12 sm:p-3"
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Flagship Real Company Photograph Frame (8 cols desktop) */}
            <div className="min-w-0 lg:col-span-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/10]">
                <div
                  ref={stageMediaRef}
                  className="absolute inset-0 will-change-transform"
                >
                  {activeDivision ? (
                    activeDivision.image ? (
                      <Image
                        key={activeDivision.id}
                        src={activeDivision.image.src}
                        alt={activeDivision.image.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 62vw"
                        className={cn(
                          "transition-opacity duration-200",
                          activeIsPortrait
                            ? "bg-charcoal-950 object-contain p-3"
                            : "object-cover object-center"
                        )}
                      />
                    ) : (
                      <ProjectPlaceholderVisual
                        schematicType={activeDivision.schematicType}
                        slotCode={activeDivision.placeholderCodePrefix}
                        categoryLabel={activeDivision.title}
                        statusLabel="Custom built to vehicle chassis"
                        theme="dark"
                      />
                    )
                  ) : (
                    <Image
                      key={defaultPhoto.src}
                      src={defaultPhoto.src}
                      alt={defaultPhoto.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 62vw"
                      onError={() => {
                        if (heroPhoto && !heroImageFailed) {
                          setHeroImageFailed(true);
                        }
                      }}
                      className="object-cover object-center"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-dark-primary">
                    {activeDivision ? activeDivision.title : defaultPhoto.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ink-dark-muted">
                    {activeDivision
                      ? activeDivision.eyebrow
                      : defaultPhoto.caption}
                  </p>
                </div>

                {activeStageIndex !== null && (
                  <button
                    type="button"
                    onClick={() => setActiveStageIndex(null)}
                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-white/15 px-3 text-xs font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Three-Category Architectural Index Column (4 cols desktop) */}
            <div
              onMouseLeave={() => setActiveStageIndex(null)}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-charcoal-950 lg:col-span-4"
            >
              <div className="border-b border-white/10 px-4 py-3.5 sm:px-5">
                <p className="text-xs font-medium text-ink-dark-muted">
                  Manufacturing divisions
                </p>
                <p className="mt-0.5 font-display text-sm font-medium text-white">
                  Three specialized product lines
                </p>
              </div>

              <div className="flex flex-1 flex-col divide-y divide-white/10">
                {divisions.map((division, idx) => {
                  const isSelected = activeStageIndex === idx;
                  return (
                    <Link
                      key={division.id}
                      href={division.href}
                      onMouseEnter={() => setActiveStageIndex(idx)}
                      onFocus={() => setActiveStageIndex(idx)}
                      onClick={(e) => handleSectionAnchorClick(e, division.href)}
                      className={cn(
                        "group relative flex flex-1 flex-col justify-center px-4 py-4 transition-colors duration-150 sm:px-5",
                        isSelected
                          ? "bg-charcoal-850"
                          : "hover:bg-charcoal-900"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-y-0 left-0 w-[2px] bg-forge-500 transition-opacity duration-150",
                          isSelected
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        )}
                      />

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-medium text-white">
                          {division.title}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-ink-dark-muted transition-colors duration-150 group-hover:text-forge-400"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-dark-secondary">
                        {division.shortDescription}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
