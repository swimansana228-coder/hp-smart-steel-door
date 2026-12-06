"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
} from "lucide-react";
import {
  CinematicPhotoStage,
  type CinematicPhotoItem,
} from "@/components/motion/CinematicPhotoStage";
import { dispatchEnquiryServiceSelect } from "@/lib/events";
import { gsap, MEDIA_QUERIES, MOTION } from "@/lib/motion/gsapConfig";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { OfficialCategoryKey } from "@/types";

export interface FeaturedProjectViewerItem {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly summary: string;
  readonly category: OfficialCategoryKey;
  readonly categoryLabel: string;
  readonly stageLabel?: string;
  readonly slotCode?: string;
  /** True for vertical bathroom door photographs or any portrait frame needing uncropped contain */
  readonly preserveFullFrame?: boolean;
}

interface FeaturedProjectViewerProps {
  /** Curated real published photographs for the active category/stage context */
  readonly items: readonly FeaturedProjectViewerItem[];
  /** Context key (e.g. "all", "steel-lorry-bodies:completed", "bathroom-doors") to reset cleanly on filter switches */
  readonly contextKey: string;
  /** Opens the full-screen ImageLightbox at the selected photograph */
  readonly onOpenLightbox: (item: FeaturedProjectViewerItem) => void;
  readonly className?: string;
}

/**
 * Cinematic Real-Photography Featured Project Viewer for `#projects`.
 *
 * Uses the existing `CinematicPhotoStage` (GSAP + ScrollTrigger + GPU CSS 3D):
 * - Large selected real workshop photograph with smooth directional masked transitions,
 *   subtle 2.5D depth parallax, controlled camera push-in (paused off-screen), and
 *   restrained desktop pointer perspective — zero product warping.
 * - Interactive thumbnail strip below the stage updating the photograph, title,
 *   description, and category context cleanly without eager-loading the full gallery.
 * - Full-screen lightbox launch directly from the selected build.
 */
export function FeaturedProjectViewer({
  items,
  contextKey,
  onOpenLightbox,
  className,
}: FeaturedProjectViewerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>(
    {}
  );

  const metaRef = useRef<HTMLDivElement>(null);
  const thumbButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const didMountMetaRef = useRef(false);
  const prevContextKeyRef = useRef(contextKey);

  // Reset selection cleanly when the active category or Steel Lorry stage changes
  useEffect(() => {
    if (prevContextKeyRef.current !== contextKey) {
      prevContextKeyRef.current = contextKey;
      setSelectedIdx(0);
      setDirection(1);
    }
  }, [contextKey]);

  const safeIdx = selectedIdx < items.length ? selectedIdx : 0;
  const activeItem = items[safeIdx];

  // Refined GSAP metadata transition whenever the selected project changes
  useEffect(() => {
    if (!didMountMetaRef.current) {
      didMountMetaRef.current = true;
      return;
    }
    const metaEl = metaRef.current;
    if (!metaEl) return;
    if (window.matchMedia(MEDIA_QUERIES.reducedMotion).matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        metaEl,
        { opacity: 0.38, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.duration.fast,
          ease: MOTION.ease,
          clearProps: "transform,opacity",
        }
      );
    }, metaEl);

    return () => ctx.revert();
  }, [activeItem?.id, contextKey]);

  if (!activeItem) return null;

  const isPortraitFrame =
    Boolean(activeItem.preserveFullFrame) ||
    activeItem.height > activeItem.width * 1.05;

  const stagePhoto: CinematicPhotoItem = {
    id: activeItem.id,
    src: activeItem.src,
    alt: activeItem.alt,
    width: activeItem.width,
    height: activeItem.height,
    title: activeItem.title,
  };

  const scrollThumbIntoView = (nextIndex: number) => {
    const btn = thumbButtonRefs.current[nextIndex];
    if (!btn) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;
    btn.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      inline: "nearest",
      block: "nearest",
    });
  };

  const selectIndex = (nextIndex: number, navDirection?: 1 | -1) => {
    if (items.length === 0) return;
    const clamped = ((nextIndex % items.length) + items.length) % items.length;
    if (clamped === safeIdx) return;
    setDirection(navDirection ?? (clamped > safeIdx ? 1 : -1));
    setSelectedIdx(clamped);
    scrollThumbIntoView(clamped);
  };

  const categoryHeading = activeItem.stageLabel
    ? `${activeItem.categoryLabel} · ${activeItem.stageLabel}`
    : activeItem.categoryLabel;

  const formattedIndex = String(safeIdx + 1).padStart(2, "0");
  const formattedTotal = String(items.length).padStart(2, "0");

  return (
    <div
      data-project-viewer={contextKey}
      className={cn(
        "overflow-hidden rounded-2xl border border-charcoal-850 bg-charcoal-950 p-2.5 text-ink-dark-primary sm:p-3.5",
        className
      )}
    >
      {/* Unified 12-Col Responsive Grid:
          Mobile/Tablet: Photo -> Thumbnail Strip (thumb-reachable right beneath photo) -> Details Card
          Desktop (lg+): Photo (8 cols) + Details Sidebar (4 cols) -> Full-width Thumbnail Strip */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-stretch">
        {/* Main 2.5D Real Photography Viewport */}
        <div className="order-1 min-w-0 lg:col-span-8 lg:order-1">
          <CinematicPhotoStage
            photo={stagePhoto}
            fit={isPortraitFrame ? "contain" : "cover"}
            variant={isPortraitFrame ? "portrait" : "cinema"}
            enableCameraPush
            transitionDirection={direction}
            sizes="(max-width: 1024px) 100vw, 62vw"
            aspectClassName="aspect-[4/3] sm:aspect-[16/10]"
            onInspect={() => onOpenLightbox(activeItem)}
            inspectLabel={`View full screen: ${activeItem.title}`}
          />
        </div>

        {/* Selected Project Details & Controls */}
        <div className="order-3 flex flex-col justify-between rounded-xl border border-white/10 bg-charcoal-900/90 p-4 sm:p-5 lg:order-2 lg:col-span-4">
          <div>
            {/* Category Context + Tabular Counter */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-forge-400">
                <span
                  aria-hidden="true"
                  className="h-[2px] w-4 shrink-0 bg-forge-500"
                />
                <span data-viewer-category className="truncate">
                  {categoryHeading}
                </span>
              </div>

              <span
                data-viewer-counter
                className="shrink-0 font-mono text-xs tabular-nums text-ink-dark-muted"
              >
                {formattedIndex} / {formattedTotal}
              </span>
            </div>

            {/* Animated Selected Project Copy */}
            <div ref={metaRef} className="mt-4">
              <h3
                data-viewer-title
                className="font-display text-xl font-medium leading-snug tracking-tight text-white sm:text-2xl"
              >
                {activeItem.title}
              </h3>

              <p
                data-viewer-summary
                className="mt-2.5 text-sm leading-relaxed text-ink-dark-secondary"
              >
                {activeItem.summary}
              </p>

              <p className="mt-3 font-mono text-[11px] tabular-nums text-ink-dark-muted">
                {activeItem.slotCode
                  ? `${activeItem.slotCode} · Authentic workshop photograph`
                  : "Authentic H.P. Smart Steel Door photograph"}
              </p>
            </div>
          </div>

          {/* Interactive Controls: Prev/Next + Full Screen + Direct Contextual Enquiry */}
          <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
            <div className="flex items-center gap-2">
              {items.length > 1 && (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    data-viewer-prev
                    onClick={() => selectIndex(safeIdx - 1, -1)}
                    aria-label="Previous featured project photograph"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950 text-ink-dark-primary transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                  >
                    <ChevronLeft
                      className="h-4 w-4"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    data-viewer-next
                    onClick={() => selectIndex(safeIdx + 1, 1)}
                    aria-label="Next featured project photograph"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950 text-ink-dark-primary transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                  >
                    <ChevronRight
                      className="h-4 w-4"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              )}

              <button
                type="button"
                data-viewer-fullscreen
                onClick={() => onOpenLightbox(activeItem)}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-charcoal-950 px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 sm:text-sm"
              >
                <Expand
                  className="h-3.5 w-3.5 shrink-0 text-ink-dark-muted"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>Full screen</span>
              </button>
            </div>

            <Link
              href="/#contact"
              onClick={(e) =>
                handleSectionAnchorClick(e, "/#contact", () =>
                  dispatchEnquiryServiceSelect(activeItem.category)
                )
              }
              className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-forge-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
            >
              <span className="truncate">
                Enquire about {activeItem.categoryLabel}
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      {/* Interactive Thumbnail Strip: directly under photo on mobile/tablet, full bottom rail on lg+ */}
      {items.length > 1 && (
        <div className="order-2 min-w-0 lg:order-3 lg:col-span-12 lg:border-t lg:border-white/10 lg:pt-3">
          <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
            <p className="text-xs font-medium text-ink-dark-muted">
              Select a photograph to inspect
            </p>
            <span className="hidden text-[11px] text-ink-dark-muted sm:inline">
              Click the main stage to open full-screen lightbox
            </span>
          </div>

          <div
            role="group"
            aria-label="Featured project photographs"
            className={cn(
              "no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:grid sm:overflow-visible sm:pb-0",
              items.length === 2
                ? "sm:grid-cols-2"
                : items.length === 3
                  ? "sm:grid-cols-3"
                  : items.length === 4
                    ? "sm:grid-cols-4"
                    : items.length <= 6
                      ? "sm:grid-cols-6"
                      : "sm:grid-cols-4 lg:grid-cols-8"
            )}
          >
            {items.map((item, idx) => {
              const isSelected = idx === safeIdx;
              const thumbIsPortrait =
                Boolean(item.preserveFullFrame) ||
                item.height > item.width * 1.05;

              if (failedThumbIds[item.id]) return null;

              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    thumbButtonRefs.current[idx] = el;
                  }}
                  type="button"
                  data-viewer-thumb
                  aria-pressed={isSelected}
                  aria-label={`Select project ${idx + 1}: ${item.title}`}
                  onClick={() => selectIndex(idx)}
                  className={cn(
                    "group relative aspect-[4/3] w-[92px] shrink-0 overflow-hidden rounded-lg bg-charcoal-900 transition-[opacity,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 sm:w-full",
                    isSelected
                      ? "opacity-100 ring-2 ring-forge-500"
                      : "opacity-60 ring-1 ring-white/12 hover:opacity-100"
                  )}
                >
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 110px, 150px"
                    onError={() =>
                      setFailedThumbIds((prev) => ({
                        ...prev,
                        [item.id]: true,
                      }))
                    }
                    className={cn(
                      "transition-transform duration-300 ease-out group-hover:scale-[1.04]",
                      thumbIsPortrait
                        ? "object-contain p-1"
                        : "object-cover object-center"
                    )}
                  />
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-forge-500"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
