"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Expand } from "lucide-react";
import { officialCategories } from "@/config/categories";
import { projectCategories, projectGallerySlots } from "@/config/projects";
import type {
  LightboxImageItem,
  OfficialCategoryKey,
  ProjectFilterKey,
  ProjectGallerySlot,
  ServiceCategoryKey,
  ServiceShowcase,
} from "@/types";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectPlaceholderVisual } from "@/components/sections/ProjectPlaceholderVisual";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { SteelLorryGallery } from "@/components/sections/SteelLorryGallery";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  dispatchEnquiryServiceSelect,
  SELECT_PROJECT_CATEGORY_EVENT,
} from "@/lib/events";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const INITIAL_MASONRY_PREVIEW_COUNT = 6;
const STEEL_LORRY_KEY: OfficialCategoryKey = "steel-lorry-bodies";

type ConfirmedGallerySlot = ProjectGallerySlot & {
  readonly category: OfficialCategoryKey;
};

/**
 * Dynamically driven category portfolio & lightbox:
 * - Displays all official categories ("Steel Lorry Bodies", "Aluminium Lorry Bodies", "Bathroom Doors")
 * - Renders confirmed real photographs in portrait studio grids or native-proportion masonry
 * - Renders clean architectural technical-elevation placeholders for categories awaiting confirmed photography
 * - Zero JSX changes required when future categories or confirmed photos are added
 */
export function ProjectsSection({
  slots,
}: {
  readonly slots?: readonly ConfirmedGallerySlot[];
} = {}) {
  const gallerySlots = slots ?? projectGallerySlots;
  const [activeCategory, setActiveCategory] = useState<ProjectFilterKey>("all");
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxState, setLightboxState] = useState<{
    items: readonly LightboxImageItem[];
    index: number;
    enquiryService?: ServiceCategoryKey;
  } | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleCategorySelect = (event: Event) => {
      const customEvent = event as CustomEvent<ProjectFilterKey>;
      if (customEvent.detail) {
        setActiveCategory(customEvent.detail);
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

  const toLightboxItems = (
    slots: readonly ConfirmedGallerySlot[]
  ): LightboxImageItem[] =>
    slots
      .filter(
        (s): s is ConfirmedGallerySlot & { imageSrc: string } =>
          Boolean(s.imageSrc) && !s.isPlaceholder && !failedImages[s.id]
      )
      .map((s) => ({
        id: s.id,
        src: s.imageSrc,
        alt: s.imageAlt,
        width: s.width ?? 1200,
        height: s.height ?? 1600,
        categoryLabel: s.categoryLabel,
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

  const renderSteelLorryGallery = (slots: readonly ConfirmedGallerySlot[]) => (
    <SteelLorryGallery
      slots={slots}
      onOpen={(items, index) =>
        setLightboxState({ items, index, enquiryService: STEEL_LORRY_KEY })
      }
    />
  );

  /**
   * Portrait Studio Grid (used for vertical door photography such as Bathroom Doors)
   */
  const renderPortraitStudioGrid = (
    slots: readonly ConfirmedGallerySlot[],
    categoryKey: OfficialCategoryKey
  ) => (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {slots.map((slot, idx) => {
        const hasValidPhoto =
          Boolean(slot.imageSrc) && !slot.isPlaceholder && !failedImages[slot.id];

        return (
          <motion.article
            key={slot.id}
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.35,
              delay: prefersReducedMotion ? 0 : idx * 0.04,
              ease: "easeOut",
            }}
            className="group flex flex-col overflow-hidden rounded-md border border-carbon-950/15 bg-white p-2 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-carbon-950/35 hover:shadow-md"
          >
            {hasValidPhoto && slot.imageSrc ? (
              <button
                type="button"
                onClick={() => openSlotInLightbox(slots, slot.id, categoryKey)}
                aria-label={`View larger photograph: ${slot.title}`}
                className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[4px] bg-carbon-950 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-forge-500"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-architectural-grid-dark opacity-50"
                />

                <Image
                  src={slot.imageSrc}
                  alt={slot.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [slot.id]: true,
                    }))
                  }
                  className="object-contain p-1.5 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-sm border border-white/15 bg-carbon-950/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-steel-200 backdrop-blur-sm">
                  {slot.slotCode}
                </span>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-sm border border-white/20 bg-carbon-950/85 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-steel-100 backdrop-blur-sm transition-colors group-hover:border-forge-500 group-hover:text-white"
                >
                  <Expand className="h-3 w-3 text-forge-400" />
                  <span>Inspect</span>
                </span>
              </button>
            ) : (
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-carbon-950">
                <ProjectPlaceholderVisual
                  schematicType={slot.schematicType}
                  slotCode={slot.slotCode}
                  categoryLabel={slot.categoryLabel}
                />
              </div>
            )}

            <div className="px-1.5 pb-2 pt-3 sm:px-3 sm:pb-3 sm:pt-3.5">
              <h4 className="font-display text-sm font-bold leading-snug tracking-tight text-carbon-950 sm:text-base">
                {slot.title}
              </h4>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-steel-600">
                {slot.summary}
              </p>
            </div>
          </motion.article>
        );
      })}
    </div>
  );

  /**
   * Native-Proportion Masonry Grid (used for confirmed Steel / Aluminium Lorry Body photos)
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
          <motion.article
            key={slot.id}
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.32,
              ease: "easeOut",
            }}
            className="group mb-5 break-inside-avoid overflow-hidden rounded-md border border-carbon-950/15 bg-white p-2 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-carbon-950/35 hover:shadow-md"
          >
            {hasValidPhoto && slot.imageSrc ? (
              <button
                type="button"
                onClick={() =>
                  openSlotInLightbox(fullGroupSlots, slot.id, categoryKey)
                }
                aria-label={`View larger photograph: ${slot.title}`}
                className="relative block w-full overflow-hidden rounded-[4px] bg-carbon-950 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-forge-500"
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
                  className="block h-auto w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon-950/60 via-transparent to-transparent opacity-75 transition-opacity group-hover:opacity-95"
                />

                <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-carbon-950/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-steel-100 backdrop-blur-sm">
                  <span aria-hidden="true" className="h-1.5 w-1.5 bg-forge-500" />
                  {slot.slotCode}
                </span>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-sm border border-white/20 bg-carbon-950/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-steel-100 backdrop-blur-sm transition-colors group-hover:border-forge-500 group-hover:text-white"
                >
                  <Expand className="h-3 w-3 text-forge-400" />
                  <span>Enlarge</span>
                </span>
              </button>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-carbon-950">
                <ProjectPlaceholderVisual
                  schematicType={slot.schematicType}
                  slotCode={slot.slotCode}
                  categoryLabel={slot.categoryLabel}
                />
              </div>
            )}

            <div className="px-3 pb-3 pt-3.5">
              <h4 className="font-display text-base font-bold leading-snug tracking-tight text-carbon-950 sm:text-lg">
                {slot.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-steel-600 sm:text-sm">
                {slot.summary}
              </p>
            </div>
          </motion.article>
        );
      })}
    </div>
  );

  /**
   * Clean Architectural Card for official categories currently awaiting confirmed photography
   */
  const renderPlaceholderCard = (
    slot: ConfirmedGallerySlot,
    categoryMeta: ServiceShowcase
  ) => (
    <article
      key={slot.id}
      className="group flex flex-col overflow-hidden rounded-md border border-carbon-950/15 bg-white p-2 shadow-sm transition-all duration-300 hover:border-carbon-950/35 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-carbon-950">
        <ProjectPlaceholderVisual
          schematicType={slot.schematicType ?? categoryMeta.schematicType}
          slotCode={slot.slotCode}
          categoryLabel={categoryMeta.title}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-industrial text-forge-600">
            Category {categoryMeta.index} • {categoryMeta.title}
          </p>
          <h4 className="mt-1 font-display text-lg font-bold tracking-tight text-carbon-950">
            {slot.title}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-steel-600 sm:text-sm">
            {slot.summary}
          </p>
        </div>

        <div className="mt-4 border-t border-carbon-950/10 pt-3.5">
          <Link
            href="/#contact"
            onClick={(e) =>
              handleSectionAnchorClick(e, "/#contact", () =>
                dispatchEnquiryServiceSelect(categoryMeta.categoryKey)
              )
            }
            className="inline-flex min-h-10 items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wider text-forge-600 transition-colors hover:text-carbon-950"
          >
            <span>Enquire About {categoryMeta.title}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
    <section
      id="projects"
      className="relative border-b border-carbon-950/10 bg-steel-50 bg-architectural-grid-light py-20 text-carbon-950 sm:py-28 lg:py-32"
    >
      <Container>
        <Reveal>
          <SectionHeader
            index="03"
            eyebrow="Our Projects & Portfolio"
            title="Official Category Portfolio."
            description="Browse real H.P. Smart Steel Door work: completed steel lorry bodies, our workshop fabrication process, and our Bathroom Doors portfolio, alongside our Aluminium Lorry Bodies category. Tap any photograph to inspect it full screen."
            theme="light"
            align="split"
          />
        </Reveal>

        {/* Official Category Filter Bar */}
        <Reveal delay={0.06}>
          <div
            role="group"
            aria-label="Filter gallery by official category"
            className="no-scrollbar -mx-4 mt-10 flex items-center gap-2 overflow-x-auto border-y border-carbon-950/10 px-4 py-3.5 sm:mx-0 sm:flex-wrap sm:px-0"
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
                  onClick={() => setActiveCategory(category.key)}
                  className={cn(
                    "relative inline-flex min-h-10 shrink-0 items-center gap-2 rounded-sm px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider transition-colors",
                    isActive
                      ? "text-white"
                      : "text-steel-600 hover:bg-carbon-950/[0.06] hover:text-carbon-950"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectFilterPill"
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.25,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 rounded-sm bg-carbon-950"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category.label}</span>
                  {confirmedCount > 0 && (
                    <span
                      className={cn(
                        "relative z-10 font-mono text-[10px]",
                        isActive ? "text-forge-400" : "text-steel-500"
                      )}
                    >
                      {String(confirmedCount).padStart(2, "0")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Gallery Views */}
        {activeCategory === "all" ? (
          <div className="mt-12 space-y-16 sm:space-y-20">
            {/* Official Categories with Confirmed Real Photographs */}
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
                    groupIdx > 0 &&
                      "border-t border-carbon-950/12 pt-14 sm:pt-16"
                  )}
                >
                  <div className="mb-7 flex flex-col gap-3 border-l-2 border-forge-500 pl-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-industrial text-forge-600">
                        Category {cat.index} • Verified Company Work
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-carbon-950">
                        {cat.title}
                      </h3>
                    </div>
                    <Link
                      href="/#contact"
                      onClick={(e) =>
                        handleSectionAnchorClick(e, "/#contact", () =>
                          dispatchEnquiryServiceSelect(cat.categoryKey)
                        )
                      }
                      className="inline-flex min-h-10 items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wider text-forge-600 transition-colors hover:text-carbon-950"
                    >
                      <span>Enquire About {cat.title}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
                          className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-carbon-950/20 bg-white px-6 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-carbon-950 shadow-sm transition-colors hover:border-carbon-950 hover:bg-carbon-950 hover:text-white"
                        >
                          <span>
                            {isExpanded
                              ? "Show Curated Selection"
                              : `View All ${groupSlots.length} ${cat.title} Photos (+${
                                  groupSlots.length -
                                  INITIAL_MASONRY_PREVIEW_COUNT
                                })`}
                          </span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform",
                              isExpanded && "rotate-180"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    )}
                </div>
              );
            })}

            {/* Official Categories Awaiting Confirmed Photo Assignment */}
            {categoriesAwaitingConfirmation.length > 0 && (
              <div
                className={cn(
                  categoriesWithConfirmedPhotos.length > 0 &&
                    "border-t border-carbon-950/12 pt-14 sm:pt-16"
                )}
              >
                <div className="mb-7 border-l-2 border-carbon-950/35 pl-4">
                  <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-600">
                    Category Showcases • Awaiting Confirmed Photography
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-carbon-950">
                    {categoriesAwaitingConfirmation
                      .map((c) => c.title)
                      .join(" • ")}
                  </h3>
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
          /* Single Official Category Filtered View */
          <div className="mt-12">
            <div className="mb-7 flex flex-col gap-3 border-l-2 border-forge-500 pl-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-industrial text-forge-600">
                  Category {activeCategoryMeta.index}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-carbon-950">
                  {activeCategoryMeta.title}
                </h3>
              </div>
              <Link
                href="/#contact"
                onClick={(e) =>
                  handleSectionAnchorClick(e, "/#contact", () =>
                    dispatchEnquiryServiceSelect(activeCategoryMeta.categoryKey)
                  )
                }
                className="inline-flex min-h-10 items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wider text-forge-600 transition-colors hover:text-carbon-950"
              >
                <span>Enquire About {activeCategoryMeta.title}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
