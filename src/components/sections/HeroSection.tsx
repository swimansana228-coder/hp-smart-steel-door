"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Box,
  Camera,
  MapPin,
  Pause,
  Phone,
  Play,
  RotateCcw,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { HeroLorryStage } from "@/components/three/HeroLorryStage";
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
  const hero3dScrollRef = useRef(0);

  const [stageMode, setStageMode] = useState<"3d" | "photo">("3d");
  const [replayToken, setReplayToken] = useState(0);
  const [is3dPaused, setIs3dPaused] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const defaultPhoto =
    heroPhoto && !heroImageFailed ? heroPhoto : FALLBACK_WORKSHOP_PHOTO;
  const activeDivision =
    activeStageIndex !== null ? divisions[activeStageIndex] : null;
  const showInteractive3d = stageMode === "3d" && !activeDivision;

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

    // Subtle controlled depth parallax & ScrollTrigger 3D Hero camera glide on desktop only
    mm.add(MEDIA_QUERIES.desktopMotion, () => {
      const ctx = gsap.context(() => {
        const media = stageMediaRef.current;
        if (media) {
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
        }

        // Scroll-driven 3D camera orbit & subtle elevation transition (zero scroll-jacking)
        const scrollProxy = { progress: 0 };
        gsap.to(scrollProxy, {
          progress: 1,
          ease: "none",
          onUpdate: () => {
            hero3dScrollRef.current = scrollProxy.progress;
          },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.65,
          },
        });
      }, root);

      return () => {
        hero3dScrollRef.current = 0;
        ctx.revert();
      };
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

        {/* Elevated Flagship 3D + Authentic Photography Stage */}
        <div
          data-hero="stage"
          className="mt-10 overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2 sm:mt-12 sm:p-3"
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Flagship 8-Col Visual Stage (Conceptual 3D Lorry Assembly + Workshop Photo Toggle) */}
            <div className="min-w-0 lg:col-span-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/10]">
                {/* Ambient studio rim glow behind the 3D steel assembly */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_42%,rgba(212,218,227,0.09),rgba(10,12,15,0.96)_78%)]"
                />

                {showInteractive3d ? (
                  <HeroLorryStage
                    replayToken={replayToken}
                    paused={is3dPaused}
                    scrollProgressRef={hero3dScrollRef}
                    className="h-full w-full bg-transparent"
                    fallback={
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
                    }
                  >
                    {/* Quiet top-left conceptual disclosure badge */}
                    <div className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-2 rounded-lg border border-white/12 bg-charcoal-950/80 px-2.5 py-1.5 backdrop-blur-sm">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-forge-500"
                      />
                      <span className="text-[11px] font-medium text-ink-dark-secondary">
                        Conceptual 3D assembly
                      </span>
                    </div>

                    {/* Top-right compact interactive 3D controls */}
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIs3dPaused(false);
                          setReplayToken((n) => n + 1);
                        }}
                        aria-label="Replay 3D structural assembly animation"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-charcoal-950/85 px-2.5 text-xs font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                      >
                        <RotateCcw
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">Replay</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIs3dPaused((p) => !p)}
                        aria-pressed={is3dPaused}
                        aria-label={
                          is3dPaused
                            ? "Resume 3D camera motion"
                            : "Pause 3D camera motion"
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950/85 text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                      >
                        {is3dPaused ? (
                          <Play
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        ) : (
                          <Pause
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>
                  </HeroLorryStage>
                ) : (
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
                )}
              </div>

              {/* Stage Footer Bar: Honest Description + 3D / Real Photo Mode Switcher */}
              <div className="flex flex-col gap-2.5 px-2 pt-3 pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-dark-primary">
                    {activeDivision
                      ? activeDivision.title
                      : showInteractive3d
                        ? "Commercial steel lorry-body structure"
                        : defaultPhoto.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-dark-muted sm:truncate">
                    {activeDivision
                      ? activeDivision.eyebrow
                      : showInteractive3d
                        ? "Conceptual 3D illustration · Not a specific customer build"
                        : defaultPhoto.caption}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {activeStageIndex !== null && (
                    <button
                      type="button"
                      onClick={() => setActiveStageIndex(null)}
                      className="inline-flex min-h-10 items-center rounded-lg border border-white/15 px-3 text-xs font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white"
                    >
                      Reset
                    </button>
                  )}

                  <div
                    role="group"
                    aria-label="Hero showcase display mode"
                    className="inline-flex w-full items-center rounded-lg border border-white/12 bg-charcoal-950 p-0.5 sm:w-auto"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStageIndex(null);
                        setStageMode("3d");
                      }}
                      aria-pressed={showInteractive3d}
                      className={cn(
                        "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 sm:min-h-9 sm:flex-none",
                        showInteractive3d
                          ? "bg-charcoal-800 text-white"
                          : "text-ink-dark-muted hover:text-white"
                      )}
                    >
                      <Box className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                      <span>3D Concept</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStageIndex(null);
                        setStageMode("photo");
                      }}
                      aria-pressed={stageMode === "photo" && !activeDivision}
                      className={cn(
                        "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 sm:min-h-9 sm:flex-none",
                        stageMode === "photo" && !activeDivision
                          ? "bg-charcoal-800 text-white"
                          : "text-ink-dark-muted hover:text-white"
                      )}
                    >
                      <Camera className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                      <span>Real Photo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4-Col Companion Panel: Real Workshop Build Photo + Three Divisions */}
            <div
              onMouseLeave={() => setActiveStageIndex(null)}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-charcoal-950 lg:col-span-4"
            >
              {/* Authentic Company Photography Companion Card (Always Visible Alongside 3D) */}
              <button
                type="button"
                onClick={() => {
                  setActiveStageIndex(null);
                  setStageMode((m) => (m === "photo" ? "3d" : "photo"));
                }}
                aria-label={
                  stageMode === "photo"
                    ? "Return main stage to 3D structural assembly"
                    : `Inspect real workshop photograph: ${defaultPhoto.title}`
                }
                className="group flex items-center gap-3 border-b border-white/10 bg-charcoal-900/50 p-3 text-left transition-colors duration-150 hover:bg-charcoal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-forge-500 sm:p-3.5"
              >
                <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg border border-white/12 bg-charcoal-900">
                  <Image
                    src={defaultPhoto.src}
                    alt={defaultPhoto.alt}
                    fill
                    priority
                    sizes="120px"
                    className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-forge-400">
                    Actual workshop build
                  </p>
                  <p className="mt-0.5 line-clamp-1 font-display text-sm font-medium text-white">
                    {defaultPhoto.title}
                  </p>
                  <p className="mt-1 text-xs text-ink-dark-muted group-hover:text-ink-dark-secondary">
                    {stageMode === "photo"
                      ? "Showing full photo · View 3D"
                      : "Click to view full photograph"}
                  </p>
                </div>
              </button>

              <div className="border-b border-white/10 px-4 py-3 sm:px-5">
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
                        "group relative flex flex-1 flex-col justify-center px-4 py-3.5 transition-colors duration-150 sm:px-5",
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

                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-dark-secondary">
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
