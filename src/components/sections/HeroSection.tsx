"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Expand,
  MapPin,
  Phone,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import { Button } from "@/components/ui/Button";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
  MOTION,
} from "@/lib/motion/gsapConfig";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type {
  LightboxImageItem,
  ServiceCategoryKey,
  ServiceShowcase,
} from "@/types";

export interface HeroFeaturePhoto {
  readonly id?: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly caption: string;
}

const FALLBACK_WORKSHOP_PHOTO: CinematicPhotoItem & {
  readonly title: string;
  readonly caption: string;
} = {
  id: "hero-workshop-floor",
  src: "/images/workshop-interior.png",
  alt: "Interior of the H.P. Smart Steel Door manufacturing workshop in Kurundugahahetekma, Yakkatuwa",
  width: 1672,
  height: 941,
  title: "Kurundugahahetekma manufacturing workshop",
  caption: "Inside our workshop · Yakkatuwa, Sri Lanka",
};

/**
 * Signature Real-Photography Hero:
 * - Deep matte charcoal architectural frame showcasing real Supabase CMS photography
 * - GSAP sequenced masked headline & CTA choreography
 * - 2.5D layered camera push-in, subtle scroll parallax, and controlled desktop depth tilt
 * - Interactive switching across featured completed workshop builds and the three official divisions
 * - Honest workshop floor fallback whenever Aluminium Lorry Bodies awaits confirmed CMS photos
 */
export function HeroSection({
  divisions: divisionsProp,
  heroPhoto,
  heroPhotos: heroPhotosProp,
}: {
  readonly divisions?: readonly ServiceShowcase[];
  readonly heroPhoto?: HeroFeaturePhoto | null;
  readonly heroPhotos?: readonly HeroFeaturePhoto[];
} = {}) {
  const { hero, contact } = siteConfig;
  const divisions = divisionsProp ?? siteConfig.divisions;

  const sectionRef = useRef<HTMLElement>(null);

  const featuredBuilds = useMemo<
    readonly (CinematicPhotoItem & {
      readonly title: string;
      readonly caption: string;
    })[]
  >(() => {
    const incoming =
      heroPhotosProp && heroPhotosProp.length > 0
        ? heroPhotosProp
        : heroPhoto
          ? [heroPhoto]
          : [];

    if (incoming.length === 0) {
      return [FALLBACK_WORKSHOP_PHOTO];
    }

    return incoming.map((item, idx) => ({
      id: item.id ?? `hero-build-${idx}`,
      src: item.src,
      alt: item.alt,
      width: item.width,
      height: item.height,
      title: item.title,
      caption: item.caption,
    }));
  }, [heroPhoto, heroPhotosProp]);

  const [selectedBuildIdx, setSelectedBuildIdx] = useState(0);
  const [previewDivisionIdx, setPreviewDivisionIdx] = useState<number | null>(
    null
  );
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
    enquiryService?: ServiceCategoryKey;
  } | null>(null);

  const safeBuildIdx =
    selectedBuildIdx < featuredBuilds.length ? selectedBuildIdx : 0;
  const activeBuild = featuredBuilds[safeBuildIdx] ?? FALLBACK_WORKSHOP_PHOTO;
  const previewDivision =
    previewDivisionIdx !== null ? divisions[previewDivisionIdx] ?? null : null;

  // Resolve the photograph currently shown on the 2.5D flagship stage.
  // Never classifies a steel lorry photo as aluminium — uses authentic workshop floor photo honestly.
  const activeStagePhoto = useMemo<{
    readonly photo: CinematicPhotoItem;
    readonly title: string;
    readonly caption: string;
    readonly enquiryService: ServiceCategoryKey;
    readonly fit: "auto" | "cover" | "contain";
  }>(() => {
    if (previewDivision) {
      if (previewDivision.image && !previewDivision.image.isTemporaryVisual) {
        const isPortrait =
          previewDivision.galleryLayout === "portrait-grid" ||
          previewDivision.image.height > previewDivision.image.width * 1.05;
        return {
          photo: {
            id: `hero-div-${previewDivision.id}`,
            src: previewDivision.image.src,
            alt: previewDivision.image.alt,
            width: previewDivision.image.width,
            height: previewDivision.image.height,
            title: previewDivision.title,
          },
          title: previewDivision.title,
          caption: `${previewDivision.eyebrow} · Authentic workshop photograph`,
          enquiryService: previewDivision.categoryKey,
          fit: isPortrait ? "contain" : "cover",
        };
      }

      // Honest workshop photograph for Aluminium Lorry Bodies when awaiting confirmed build photos
      return {
        photo: {
          ...FALLBACK_WORKSHOP_PHOTO,
          id: `hero-div-workshop-${previewDivision.id}`,
        },
        title: `${previewDivision.title} · Yakkatuwa workshop`,
        caption:
          "Custom aluminium lorry bodies fabricated to vehicle chassis in our workshop",
        enquiryService: previewDivision.categoryKey,
        fit: "cover",
      };
    }

    return {
      photo: activeBuild,
      title: activeBuild.title,
      caption: activeBuild.caption,
      enquiryService: "steel-lorry-bodies",
      fit:
        activeBuild.height > activeBuild.width * 1.05 ? "contain" : "cover",
    };
  }, [activeBuild, previewDivision]);

  const openCurrentInLightbox = () => {
    if (previewDivision) {
      if (
        previewDivision.featuredPhotos &&
        previewDivision.featuredPhotos.length > 0
      ) {
        setLightboxState({
          items: previewDivision.featuredPhotos,
          index: 0,
          enquiryService: previewDivision.categoryKey,
        });
        return;
      }

      setLightboxState({
        items: [
          {
            id: activeStagePhoto.photo.id,
            src: activeStagePhoto.photo.src,
            alt: activeStagePhoto.photo.alt,
            width: activeStagePhoto.photo.width,
            height: activeStagePhoto.photo.height,
            categoryLabel: previewDivision.title,
            title: activeStagePhoto.title,
            summary: activeStagePhoto.caption,
          },
        ],
        index: 0,
        enquiryService: previewDivision.categoryKey,
      });
      return;
    }

    const items: LightboxImageItem[] = featuredBuilds.map((item) => ({
      id: item.id,
      src: item.src,
      alt: item.alt,
      width: item.width,
      height: item.height,
      categoryLabel: "Steel Lorry Bodies",
      title: item.title,
      summary: item.caption,
    }));

    setLightboxState({
      items,
      index: safeBuildIdx,
      enquiryService: "steel-lorry-bodies",
    });
  };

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
              y: 26,
              opacity: 0,
              duration: 0.85,
              clearProps: "transform,opacity",
            },
            "-=0.45"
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
      {/* Controlled machined-steel top rim lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(212,218,227,0.09),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060709] to-transparent"
      />

      <Container className="relative pt-7 pb-12 sm:pt-10 sm:pb-16 lg:pt-11 lg:pb-20">
        {/* Top Editorial Headline Block */}
        <div className="mx-auto max-w-5xl text-center">
          <div
            data-hero="eyebrow"
            className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary"
          >
            <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
            <span>{hero.eyebrow}</span>
          </div>

          <h1 className="mt-4 font-display text-[2rem] font-medium leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
            <span className="block overflow-hidden pb-1">
              <span data-hero="line" className="block">
                Custom lorry bodies &amp;{" "}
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
            className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-dark-secondary sm:text-lg"
          >
            {hero.supportingText}
          </p>

          {/* Centered Mobile Stacked / Inline Desktop CTAs */}
          <div
            data-hero="cta"
            className="mx-auto mt-6 flex max-w-sm flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center"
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
            className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-dark-muted"
          >
            <span className="font-medium text-ink-dark-secondary">
              {siteConfig.tagline}
            </span>
            <a
              href={contact.telephoneHref}
              className="inline-flex min-h-10 items-center gap-2 tabular-nums text-ink-dark-secondary transition-colors duration-150 hover:text-white"
            >
              <Phone
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{contact.telephone}</span>
            </a>
            <a
              href={contact.mapsDirectionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 text-ink-dark-secondary transition-colors duration-150 hover:text-white"
            >
              <MapPin
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{contact.shortLocation}</span>
            </a>
          </div>
        </div>

        {/* Elevated Flagship 2.5D Real-Photography Stage */}
        <div
          data-hero="stage"
          className="mt-7 overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2 sm:mt-9 sm:p-3"
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Flagship 8-Col Real Photography Cinema Viewport */}
            <div className="min-w-0 lg:col-span-8">
              <CinematicPhotoStage
                photo={activeStagePhoto.photo}
                fallbackPhoto={FALLBACK_WORKSHOP_PHOTO}
                fit={activeStagePhoto.fit}
                variant="hero"
                priority
                sizes="(max-width: 1024px) 100vw, 62vw"
                aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
                onInspect={openCurrentInLightbox}
                inspectLabel={`View full screen: ${activeStagePhoto.title}`}
              />

              {/* Stage Footer: Build Details + Real-Photo Strip Switcher + Full Screen */}
              <div className="flex flex-col gap-3 px-2 pt-3 pb-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {activeStagePhoto.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ink-dark-muted">
                    {activeStagePhoto.caption}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {featuredBuilds.length > 1 && (
                    <div
                      role="group"
                      aria-label="Featured completed workshop builds"
                      className="flex items-center gap-1.5"
                    >
                      {featuredBuilds.map((build, idx) => {
                        const isCurrent =
                          previewDivisionIdx === null && safeBuildIdx === idx;
                        return (
                          <button
                            key={build.id}
                            type="button"
                            onClick={() => {
                              setPreviewDivisionIdx(null);
                              setSelectedBuildIdx(idx);
                            }}
                            aria-pressed={isCurrent}
                            aria-label={`View featured build ${idx + 1}: ${build.title}`}
                            className={cn(
                              "relative h-10 w-14 overflow-hidden rounded-md bg-charcoal-950 transition-[opacity,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500",
                              isCurrent
                                ? "opacity-100 ring-2 ring-forge-500"
                                : "opacity-60 ring-1 ring-white/15 hover:opacity-100"
                            )}
                          >
                            <Image
                              src={build.src}
                              alt=""
                              fill
                              sizes="64px"
                              className="object-cover object-center"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={openCurrentInLightbox}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-charcoal-950 px-3 text-xs font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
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
            </div>

            {/* Right 4-Col Manufacturing Divisions Preview Rail */}
            <div
              onMouseLeave={() => setPreviewDivisionIdx(null)}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-charcoal-950 lg:col-span-4"
            >
              <div className="border-b border-white/10 px-4 py-3.5 sm:px-5">
                <p className="text-xs font-medium text-forge-400">
                  Manufacturing divisions
                </p>
                <p className="mt-0.5 font-display text-sm font-medium text-white">
                  Three specialized product lines
                </p>
                <p className="mt-1 text-xs text-ink-dark-muted">
                  Hover or select a division to preview real workshop work.
                </p>
              </div>

              <div className="flex flex-1 flex-col divide-y divide-white/10">
                {divisions.map((division, idx) => {
                  const isSelected = previewDivisionIdx === idx;
                  const divisionPhotoCount = division.featuredPhotos?.length ?? 0;

                  return (
                    <Link
                      key={division.id}
                      href={division.href}
                      onMouseEnter={() => setPreviewDivisionIdx(idx)}
                      onFocus={() => setPreviewDivisionIdx(idx)}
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
                          className="h-4 w-4 shrink-0 text-ink-dark-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forge-400"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-dark-secondary">
                        {division.shortDescription}
                      </p>

                      <p className="mt-2 font-mono text-[11px] tabular-nums text-ink-dark-muted">
                        {divisionPhotoCount > 0
                          ? "Published workshop photography"
                          : "Fabricated to chassis in Yakkatuwa"}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Container>

      <ImageLightbox
        items={lightboxState?.items ?? []}
        currentIndex={lightboxState?.index ?? null}
        enquiryService={lightboxState?.enquiryService}
        onClose={() => setLightboxState(null)}
        onChangeIndex={(nextIndex) =>
          setLightboxState((prev) =>
            prev ? { ...prev, index: nextIndex } : null
          )
        }
      />
    </section>
  );
}
