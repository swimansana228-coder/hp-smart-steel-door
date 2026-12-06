"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { officialCategories } from "@/config/categories";
import { projectCategories, projectGallerySlots } from "@/config/projects";
import { steelLorryStageLabels } from "@/config/steelLorryPhotos";
import type {
  LightboxImageItem,
  OfficialCategoryKey,
  ProjectFilterKey,
  ProjectGallerySlot,
  ServiceCategoryKey,
  ServiceShowcase,
} from "@/types";
import { Container } from "@/components/layout/Container";
import { GsapSection } from "@/components/motion/GsapMotion";
import {
  FeaturedProjectViewer,
  type FeaturedProjectViewerItem,
} from "@/components/sections/FeaturedProjectViewer";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { SectionHeader } from "@/components/sections/SectionHeader";
import {
  SteelLorryGallery,
  type SteelLorryStageFilter,
} from "@/components/sections/SteelLorryGallery";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  dispatchEnquiryServiceSelect,
  SELECT_PROJECT_CATEGORY_EVENT,
} from "@/lib/events";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
  MOTION,
} from "@/lib/motion/gsapConfig";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const INITIAL_MASONRY_PREVIEW_COUNT = 6;
const STEEL_LORRY_KEY: OfficialCategoryKey = "steel-lorry-bodies";
const BATHROOM_DOORS_KEY: OfficialCategoryKey = "bathroom-doors";
const FEATURED_VIEWER_LIMIT = 8;

type ConfirmedGallerySlot = ProjectGallerySlot & {
  readonly category: OfficialCategoryKey;
  readonly isFeatured?: boolean;
};

type ValidPhotoSlot = ConfirmedGallerySlot & { readonly imageSrc: string };

function isPlateRedactedSlot(slot: ValidPhotoSlot): boolean {
  return (
    slot.imageSrc.includes("plate-redacted") ||
    /crane lorry|tailgate view|tailgate & hinge|slatted headboard|rear view/i.test(
      slot.title
    )
  );
}

function toViewerItem(slot: ValidPhotoSlot): FeaturedProjectViewerItem {
  const isBathroomDoor = slot.category === BATHROOM_DOORS_KEY;
  const w = slot.width ?? (isBathroomDoor ? 1200 : 1600);
  const h = slot.height ?? (isBathroomDoor ? 1600 : 1200);
  return {
    id: slot.id,
    src: slot.imageSrc,
    alt: slot.imageAlt,
    width: w,
    height: h,
    title: slot.title,
    summary: slot.summary,
    category: slot.category,
    categoryLabel: slot.categoryLabel,
    stageLabel:
      slot.category === STEEL_LORRY_KEY && slot.stage
        ? steelLorryStageLabels[slot.stage]
        : undefined,
    slotCode: slot.slotCode,
    preserveFullFrame: isBathroomDoor || h > w * 1.05,
  };
}

/**
 * Prioritizes strong, clean completed Steel Lorry Body photographs first
 * (preferring landscape, non-plate-redacted featured completed builds) so
 * the featured viewer opens on authentic finished manufacturing craftsmanship.
 */
function prioritizeSteelSlots(
  steelSlots: readonly ValidPhotoSlot[],
  stage: SteelLorryStageFilter
): ValidPhotoSlot[] {
  if (stage === "fabrication") {
    const fab = steelSlots.filter((s) => s.stage === "fabrication");
    const landscapeHighlights = fab.filter(
      (s) =>
        (s.width ?? 0) > (s.height ?? 0) &&
        /welding|press-brake|forming|fabricated drop-side|primed body floors/i.test(
          s.title
        )
    );
    const landscapeOther = fab.filter((s) => (s.width ?? 0) > (s.height ?? 0));
    const seen = new Set<string>();
    return [...landscapeHighlights, ...landscapeOther, ...fab].filter((s) => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    });
  }

  const completed = steelSlots.filter((s) => s.stage === "completed");
  const cleanLandscapeFeatured = completed.filter(
    (s) =>
      s.isFeatured &&
      (s.width ?? 0) > (s.height ?? 0) &&
      !isPlateRedactedSlot(s)
  );
  const orderedCleanFeatured = [
    ...cleanLandscapeFeatured.filter((s) =>
      /checker|deck|headboard/i.test(s.title)
    ),
    ...cleanLandscapeFeatured.filter(
      (s) => !/checker|deck|headboard/i.test(s.title)
    ),
  ];
  const cleanLandscapeCompleted = completed.filter(
    (s) => (s.width ?? 0) > (s.height ?? 0) && !isPlateRedactedSlot(s)
  );
  const otherCompleted = completed;

  const seen = new Set<string>();
  return [
    ...orderedCleanFeatured,
    ...cleanLandscapeCompleted,
    ...otherCompleted,
    ...(stage === "all" ? steelSlots : []),
  ].filter((s) => {
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}

/**
 * Editorial portfolio driven directly by Supabase CMS slots across the three
 * official categories, headed by our 2.5D real-photography FeaturedProjectViewer
 * and backed by the complete aspect-faithful gallery, filters, and lightbox.
 */
export function ProjectsSection({
  slots,
}: {
  readonly slots?: readonly ConfirmedGallerySlot[];
} = {}) {
  const gallerySlots = slots ?? projectGallerySlots;
  const [activeCategory, setActiveCategory] = useState<ProjectFilterKey>("all");
  const [steelStage, setSteelStage] = useState<SteelLorryStageFilter>("all");
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
    enquiryService?: ServiceCategoryKey;
  } | null>(null);

  const galleryStageRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);

  useEffect(() => {
    const handleCategorySelect = (event: Event) => {
      const customEvent = event as CustomEvent<ProjectFilterKey>;
      if (customEvent.detail) {
        setActiveCategory(customEvent.detail);
        setSteelStage("all");
      }
    };

    window.addEventListener(
      SELECT_PROJECT_CATEGORY_EVENT,
      handleCategorySelect
    );
    return () => {
      window.removeEventListener(
        SELECT_PROJECT_CATEGORY_EVENT,
        handleCategorySelect
      );
    };
  }, []);

  // Smooth GSAP category switch transition + staggered card entrance
  useEffect(() => {
    const stage = galleryStageRef.current;
    if (!stage) return;

    ensureGsapRegistered();

    if (!didMountRef.current) {
      didMountRef.current = true;
      const mm = gsap.matchMedia();
      mm.add(MEDIA_QUERIES.motionSafe, () => {
        const ctx = gsap.context(() => {
          const cards = stage.querySelectorAll<HTMLElement>(
            '[data-gallery-card="true"]'
          );
          if (cards.length === 0) return;
          gsap.from(cards, {
            y: 16,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.tight,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: cards[0],
              start: "top 88%",
              once: true,
            },
          });
        }, stage);
        return () => ctx.revert();
      });
      return () => mm.revert();
    }

    if (window.matchMedia(MEDIA_QUERIES.reducedMotion).matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { opacity: 0.45, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.duration.fast,
          ease: MOTION.easeUi,
          clearProps: "transform,opacity",
        }
      );

      const cards = stage.querySelectorAll<HTMLElement>(
        '[data-gallery-card="true"]'
      );
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0.35, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: MOTION.duration.fast,
            stagger: 0.04,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
          }
        );
      }
    }, stage);

    return () => ctx.revert();
  }, [activeCategory]);

  const toLightboxItems = (
    groupSlots: readonly ConfirmedGallerySlot[]
  ): LightboxImageItem[] =>
    groupSlots
      .filter(
        (s): s is ValidPhotoSlot =>
          Boolean(s.imageSrc) && !s.isPlaceholder && !failedImages[s.id]
      )
      .map((s) => ({
        id: s.id,
        src: s.imageSrc,
        alt: s.imageAlt,
        width: s.width ?? 1200,
        height: s.height ?? 1600,
        categoryLabel:
          s.category === STEEL_LORRY_KEY && s.stage
            ? `${s.categoryLabel} · ${steelLorryStageLabels[s.stage]}`
            : s.categoryLabel,
        title: s.title,
        summary: s.summary,
      }));

  const openSlotInLightbox = (
    fullGroupSlots: readonly ConfirmedGallerySlot[],
    slotId: string,
    enquiryService?: ServiceCategoryKey
  ) => {
    const items = toLightboxItems(fullGroupSlots);
    const idx = items.findIndex((item) => item.id === slotId);
    if (idx !== -1) {
      setLightboxState({ items, index: idx, enquiryService });
    }
  };

  // Curated authentic photographs for the FeaturedProjectViewer synced to active category & stage
  const featuredViewer = useMemo<{
    readonly contextKey: string;
    readonly items: readonly FeaturedProjectViewerItem[];
    readonly lightboxSlots: readonly ValidPhotoSlot[];
  }>(() => {
    const validSlots = gallerySlots.filter(
      (s): s is ValidPhotoSlot =>
        Boolean(s.imageSrc) && !s.isPlaceholder && !failedImages[s.id]
    );

    if (activeCategory === "all") {
      const steel = prioritizeSteelSlots(
        validSlots.filter((s) => s.category === STEEL_LORRY_KEY),
        steelStage
      );
      const doors = validSlots.filter((s) => s.category === BATHROOM_DOORS_KEY);
      const otherConfirmed = validSlots.filter(
        (s) =>
          s.category !== STEEL_LORRY_KEY && s.category !== BATHROOM_DOORS_KEY
      );

      // Lead with clean non-plate-redacted completed steel lorry bodies alongside real decorative doors
      const curatedSlots = [
        ...steel.slice(0, 4),
        ...otherConfirmed.slice(0, 2),
        ...doors.slice(0, 4),
      ].slice(0, FEATURED_VIEWER_LIMIT);

      const seen = new Set(curatedSlots.map((s) => s.id));
      const remainingValid = validSlots.filter((s) => !seen.has(s.id));

      return {
        contextKey: `all:${steelStage}`,
        items: curatedSlots.map(toViewerItem),
        lightboxSlots: [...curatedSlots, ...remainingValid],
      };
    }

    if (activeCategory === STEEL_LORRY_KEY) {
      const steel = prioritizeSteelSlots(
        validSlots.filter((s) => s.category === STEEL_LORRY_KEY),
        steelStage
      );
      return {
        contextKey: `steel:${steelStage}`,
        items: steel.slice(0, FEATURED_VIEWER_LIMIT).map(toViewerItem),
        lightboxSlots: steel,
      };
    }

    // Aluminium Lorry Bodies (empty until confirmed CMS photos exist — never steel!) or Bathroom Doors
    const catValid = validSlots.filter((s) => s.category === activeCategory);
    return {
      contextKey: activeCategory,
      items: catValid.slice(0, FEATURED_VIEWER_LIMIT).map(toViewerItem),
      lightboxSlots: catValid,
    };
  }, [gallerySlots, activeCategory, steelStage, failedImages]);

  const handleOpenFromViewer = (item: FeaturedProjectViewerItem) => {
    openSlotInLightbox(featuredViewer.lightboxSlots, item.id, item.category);
  };

  const renderSteelLorryGallery = (
    groupSlots: readonly ConfirmedGallerySlot[]
  ) => (
    <SteelLorryGallery
      slots={groupSlots}
      stage={steelStage}
      onStageChange={setSteelStage}
      onOpen={(items, index) =>
        setLightboxState({ items, index, enquiryService: STEEL_LORRY_KEY })
      }
    />
  );

  /**
   * Portrait Studio Grid (Bathroom Doors — uncropped 3:4 aspect display)
   */
  const renderPortraitStudioGrid = (
    groupSlots: readonly ConfirmedGallerySlot[],
    categoryKey: OfficialCategoryKey
  ) => (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {groupSlots.map((slot) => {
        const hasValidPhoto =
          Boolean(slot.imageSrc) && !slot.isPlaceholder && !failedImages[slot.id];

        return (
          <article
            key={slot.id}
            data-gallery-card="true"
            className="group flex flex-col overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-workshop-rule-strong hover:shadow-[0_14px_30px_-18px_rgba(10,12,15,0.35)]"
          >
            {hasValidPhoto && slot.imageSrc ? (
              <button
                type="button"
                onClick={() => openSlotInLightbox(groupSlots, slot.id, categoryKey)}
                aria-label={`View larger photograph: ${slot.title}`}
                className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-charcoal-950 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
              >
                <Image
                  src={slot.imageSrc}
                  alt={slot.imageAlt}
                  fill
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [slot.id]: true,
                    }))
                  }
                  className="object-contain p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </button>
            ) : (
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg">
                <ProjectPlaceholderVisual
                  schematicType={slot.schematicType}
                  slotCode={slot.slotCode}
                  categoryLabel={slot.categoryLabel}
                />
              </div>
            )}

            <div className="px-2 pt-3 pb-2">
              <h4 className="font-display text-sm font-medium leading-snug text-ink-primary sm:text-base">
                {slot.title}
              </h4>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                {slot.summary}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );

  /**
   * Native-Proportion Masonry Grid (used if Aluminium Lorry Bodies receives photos)
   */
  const renderMasonryGrid = (
    visibleSlots: readonly ConfirmedGallerySlot[],
    fullGroupSlots: readonly ConfirmedGallerySlot[],
    categoryKey: OfficialCategoryKey
  ) => (
    <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [column-fill:_balance]">
      {visibleSlots.map((slot) => {
        const hasValidPhoto =
          Boolean(slot.imageSrc) && !slot.isPlaceholder && !failedImages[slot.id];

        return (
          <article
            key={slot.id}
            data-gallery-card="true"
            className="group mb-5 break-inside-avoid overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white p-2 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-workshop-rule-strong hover:shadow-[0_14px_30px_-18px_rgba(10,12,15,0.35)]"
          >
            {hasValidPhoto && slot.imageSrc ? (
              <button
                type="button"
                onClick={() =>
                  openSlotInLightbox(fullGroupSlots, slot.id, categoryKey)
                }
                aria-label={`View larger photograph: ${slot.title}`}
                className="relative block w-full overflow-hidden rounded-lg bg-charcoal-950 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
              >
                <Image
                  src={slot.imageSrc}
                  alt={slot.imageAlt}
                  width={slot.width ?? 1600}
                  height={slot.height ?? 1200}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [slot.id]: true,
                    }))
                  }
                  className="block h-auto w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </button>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg">
                <ProjectPlaceholderVisual
                  schematicType={slot.schematicType}
                  slotCode={slot.slotCode}
                  categoryLabel={slot.categoryLabel}
                />
              </div>
            )}

            <div className="px-2 pt-3 pb-2">
              <h4 className="font-display text-base font-medium leading-snug text-ink-primary">
                {slot.title}
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                {slot.summary}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );

  /**
   * Honest Architectural Card for categories currently awaiting published photos
   */
  const renderPlaceholderCard = (
    slot: ConfirmedGallerySlot,
    categoryMeta: ServiceShowcase
  ) => (
    <article
      key={slot.id}
      className="flex flex-col overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-white p-2"
    >
      <div className="w-full overflow-hidden rounded-xl">
        <ProjectPlaceholderVisual
          schematicType={slot.schematicType ?? categoryMeta.schematicType}
          slotCode={slot.slotCode}
          categoryLabel={categoryMeta.title}
          theme="dark"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between px-3 pt-4 pb-3">
        <div>
          <h4 className="font-display text-lg font-medium text-ink-primary">
            {categoryMeta.title}
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {slot.summary}
          </p>
        </div>

        <div className="mt-4 border-t border-workshop-rule pt-3">
          <Link
            href="/#contact"
            onClick={(e) =>
              handleSectionAnchorClick(e, "/#contact", () =>
                dispatchEnquiryServiceSelect(categoryMeta.categoryKey)
              )
            }
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-forge-600 transition-colors duration-150 hover:text-ink-primary"
          >
            <span>Enquire about {categoryMeta.title}</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );

  const categoriesWithConfirmedPhotos = useMemo(
    () =>
      officialCategories.filter((cat) =>
        gallerySlots.some(
          (slot) =>
            slot.category === cat.categoryKey &&
            Boolean(slot.imageSrc) &&
            !slot.isPlaceholder
        )
      ),
    [gallerySlots]
  );

  const categoriesAwaitingConfirmation = useMemo(
    () =>
      officialCategories.filter(
        (cat) =>
          !gallerySlots.some(
            (slot) =>
              slot.category === cat.categoryKey &&
              Boolean(slot.imageSrc) &&
              !slot.isPlaceholder
          )
      ),
    [gallerySlots]
  );

  const activeCategoryMeta = useMemo(
    () =>
      activeCategory === "all"
        ? null
        : officialCategories.find((c) => c.categoryKey === activeCategory) ??
          null,
    [activeCategory]
  );

  const singleCategorySlots = useMemo(
    () =>
      activeCategory === "all"
        ? []
        : gallerySlots.filter((s) => s.category === activeCategory),
    [activeCategory, gallerySlots]
  );

  return (
    <GsapSection
      id="projects"
      className="border-b border-workshop-rule bg-workshop-white py-20 text-ink-primary sm:py-24 lg:py-28"
    >
      <Container>
        <SectionHeader
          eyebrow="Project portfolio"
          title="Completed work and workshop builds"
          description="Browse real steel lorry bodies, active fabrication inside our workshop, and framed bathroom doors. Select any photograph to inspect it in detail or open it full screen."
          theme="light"
          align="editorial"
        />

        {/* Hairline Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter gallery by category"
          className="no-scrollbar -mx-4 mt-10 flex items-center gap-1 overflow-x-auto border-y border-workshop-rule px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {projectCategories.map((category) => {
            const isActive = activeCategory === category.key;
            const confirmedCount =
              category.key === "all"
                ? gallerySlots.filter(
                    (s) => Boolean(s.imageSrc) && !s.isPlaceholder
                  ).length
                : gallerySlots.filter(
                    (s) =>
                      s.category === category.key &&
                      Boolean(s.imageSrc) &&
                      !s.isPlaceholder
                  ).length;

            return (
              <button
                key={category.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setActiveCategory(category.key);
                  if (category.key !== activeCategory) {
                    setSteelStage("all");
                  }
                }}
                className={cn(
                  "relative inline-flex min-h-12 shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "text-ink-primary"
                    : "text-ink-secondary hover:text-ink-primary"
                )}
              >
                <span>{category.label}</span>
                {confirmedCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {confirmedCount}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-[2px] bg-forge-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Cinematic 2.5D Real-Photography Featured Project Viewer (only when confirmed photos exist) */}
        {featuredViewer.items.length > 0 && (
          <div className="mt-8 sm:mt-10">
            <FeaturedProjectViewer
              items={featuredViewer.items}
              contextKey={featuredViewer.contextKey}
              onOpenLightbox={handleOpenFromViewer}
            />
          </div>
        )}

        {/* Complete Aspect-Faithful Gallery Stage */}
        <div ref={galleryStageRef}>
          {activeCategory === "all" ? (
            <div className="mt-12 space-y-16 sm:space-y-20">
              {categoriesWithConfirmedPhotos.map((cat, groupIdx) => {
                const groupSlots = gallerySlots.filter(
                  (s) => s.category === cat.categoryKey
                );
                const isExpanded = Boolean(expandedCategories[cat.categoryKey]);
                const visibleMasonrySlots = isExpanded
                  ? groupSlots
                  : groupSlots.slice(0, INITIAL_MASONRY_PREVIEW_COUNT);

                return (
                  <div
                    key={cat.id}
                    id={`${cat.id}-portfolio`}
                    className={cn(
                      groupIdx > 0 && "border-t border-workshop-rule pt-14 sm:pt-16"
                    )}
                  >
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h3 className="font-display text-2xl font-medium tracking-tight text-ink-primary">
                          {cat.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-secondary">
                          {cat.shortDescription}
                        </p>
                      </div>
                      <Link
                        href="/#contact"
                        onClick={(e) =>
                          handleSectionAnchorClick(e, "/#contact", () =>
                            dispatchEnquiryServiceSelect(cat.categoryKey)
                          )
                        }
                        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-forge-600 transition-colors duration-150 hover:text-ink-primary"
                      >
                        <span>Enquire about {cat.title}</span>
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    </div>

                    {cat.categoryKey === STEEL_LORRY_KEY
                      ? renderSteelLorryGallery(groupSlots)
                      : cat.galleryLayout === "portrait-grid"
                        ? renderPortraitStudioGrid(groupSlots, cat.categoryKey)
                        : renderMasonryGrid(
                            visibleMasonrySlots,
                            groupSlots,
                            cat.categoryKey
                          )}

                    {cat.galleryLayout !== "portrait-grid" &&
                      cat.categoryKey !== STEEL_LORRY_KEY &&
                      groupSlots.length > INITIAL_MASONRY_PREVIEW_COUNT && (
                        <div className="mt-6 flex justify-center">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCategories((prev) => ({
                                ...prev,
                                [cat.categoryKey]: !prev[cat.categoryKey],
                              }))
                            }
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950 hover:bg-workshop-concrete"
                          >
                            <span>
                              {isExpanded
                                ? "Show fewer photographs"
                                : `View all ${groupSlots.length} ${cat.title} photos`}
                            </span>
                            <ChevronDown
                              className={cn(
                                "h-4 w-4 text-ink-muted transition-transform duration-150",
                                isExpanded && "rotate-180"
                              )}
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      )}
                  </div>
                );
              })}

              {/* Categories currently awaiting published photography */}
              {categoriesAwaitingConfirmation.length > 0 && (
                <div
                  className={cn(
                    categoriesWithConfirmedPhotos.length > 0 &&
                      "border-t border-workshop-rule pt-14 sm:pt-16"
                  )}
                >
                  <div className="mb-6">
                    <h3 className="font-display text-2xl font-medium tracking-tight text-ink-primary">
                      {categoriesAwaitingConfirmation
                        .map((c) => c.title)
                        .join(" & ")}
                    </h3>
                    <p className="mt-1 text-sm text-ink-secondary">
                      Additional workshop builds manufactured to order
                    </p>
                  </div>

                  <div
                    className={cn(
                      "grid grid-cols-1 gap-6 md:grid-cols-2",
                      categoriesAwaitingConfirmation.length >= 3 && "lg:grid-cols-3"
                    )}
                  >
                    {categoriesAwaitingConfirmation.map((cat) => {
                      const placeholderSlot = gallerySlots.find(
                        (s) => s.category === cat.categoryKey
                      );
                      if (!placeholderSlot) return null;
                      return renderPlaceholderCard(placeholderSlot, cat);
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : activeCategoryMeta ? (
            /* Single Category Filtered View */
            <div className="mt-12">
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-medium tracking-tight text-ink-primary">
                    {activeCategoryMeta.title}
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {activeCategoryMeta.shortDescription}
                  </p>
                </div>
                <Link
                  href="/#contact"
                  onClick={(e) =>
                    handleSectionAnchorClick(e, "/#contact", () =>
                      dispatchEnquiryServiceSelect(activeCategoryMeta.categoryKey)
                    )
                  }
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-forge-600 transition-colors duration-150 hover:text-ink-primary"
                >
                  <span>Enquire about {activeCategoryMeta.title}</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>

              {singleCategorySlots.some(
                (s) => Boolean(s.imageSrc) && !s.isPlaceholder
              ) ? (
                activeCategoryMeta.categoryKey === STEEL_LORRY_KEY ? (
                  renderSteelLorryGallery(singleCategorySlots)
                ) : activeCategoryMeta.galleryLayout === "portrait-grid" ? (
                  renderPortraitStudioGrid(
                    singleCategorySlots,
                    activeCategoryMeta.categoryKey
                  )
                ) : (
                  renderMasonryGrid(
                    singleCategorySlots,
                    singleCategorySlots,
                    activeCategoryMeta.categoryKey
                  )
                )
              ) : (
                <div className="max-w-2xl">
                  {singleCategorySlots[0] &&
                    renderPlaceholderCard(
                      singleCategorySlots[0],
                      activeCategoryMeta
                    )}
                </div>
              )}
            </div>
          ) : null}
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
    </GsapSection>
  );
}
