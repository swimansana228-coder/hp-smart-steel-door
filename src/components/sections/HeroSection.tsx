"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Expand,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { handleSectionAnchorClick } from "@/lib/navigation";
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
 * - Staggered headline lines and stable, always-readable actions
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
  const divisions = divisionsProp ?? siteConfig.divisions;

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
      categoryLabel: item.id === FALLBACK_WORKSHOP_PHOTO.id ? "Yakkatuwa workshop" : "Steel Lorry Bodies",
      title: item.title,
      summary: item.caption,
    }));

    setLightboxState({
      items,
      index: safeBuildIdx,
      enquiryService: "steel-lorry-bodies",
    });
  };

  const move = (direction: number) => {
    setPreviewDivisionIdx(null);
    setSelectedBuildIdx((safeBuildIdx + direction + featuredBuilds.length) % featuredBuilds.length);
  };

  return (
    <section id="home" className="forge-hero" aria-label="Workshop highlights">
      <div className="hero-frame">
        <CinematicPhotoStage
          variant="hero"
          photo={activeStagePhoto.photo}
          fallbackPhoto={FALLBACK_WORKSHOP_PHOTO}
          fit={activeStagePhoto.fit}
          sizes="(max-width: 767px) 100vw, 72vw"
          aspectClassName="h-full"
          priority
        />
      </div>
      <Container className="hero-content">
        <div className="hero-copy">
          <p className="workshop-line">Yakkatuwa, Sri Lanka</p>
          <h1>
            <span>Lorry bodies</span>{" "}
            <span><em>&amp;</em> bathroom doors</span>
          </h1>
          <p className="hero-intro">
            We build steel and aluminium bodies to fit your chassis and framed doors to fit your doorway.
          </p>
          <div className="hero-actions">
            <Link href="/#contact" onClick={(e) => handleSectionAnchorClick(e, "/#contact")}>
              Get a quote <ArrowUpRight aria-hidden />
            </Link>
            <Link href="/#projects" onClick={(e) => handleSectionAnchorClick(e, "/#projects")}>
              View projects <ArrowDownRight aria-hidden />
            </Link>
          </div>
        </div>
        <div className="hero-controls">
          {featuredBuilds.length > 1 && (
            <>
              <span aria-live="polite" aria-atomic="true" className="font-mono text-sm">
                0{safeBuildIdx + 1} <span className="text-steel-300">/ 0{featuredBuilds.length}</span>
              </span>
              <button aria-label="Previous workshop photo" onClick={() => move(-1)}><ArrowLeft /></button>
              <button aria-label="Next workshop photo" onClick={() => move(1)}><ArrowRight /></button>
            </>
          )}
          <button aria-label={`Enlarge ${activeStagePhoto.title}`} onClick={openCurrentInLightbox}><Expand /></button>
        </div>
      </Container>
      <div className="division-index">
        <Container className="grid md:grid-cols-3">
          {divisions.map((division, idx) => (
            <Link key={division.id} href={division.href}
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setPreviewDivisionIdx(idx);
              }}
              onMouseLeave={() => setPreviewDivisionIdx(null)}
              onFocus={() => setPreviewDivisionIdx(idx)}
              onBlur={() => setPreviewDivisionIdx(null)}
              onClick={(e) => handleSectionAnchorClick(e, division.href, () => setPreviewDivisionIdx(null))}>
              <span aria-hidden>0{idx + 1}</span>{division.title}<ArrowDownRight aria-hidden />
            </Link>
          ))}
        </Container>
      </div>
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
