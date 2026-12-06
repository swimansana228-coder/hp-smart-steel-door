"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, Expand } from "lucide-react";
import { steelLorryStageLabels } from "@/config/steelLorryPhotos";
import { ensureGsapRegistered, gsap, MEDIA_QUERIES, MOTION } from "@/lib/motion/gsapConfig";
import type {
  LightboxImageItem,
  ProjectGallerySlot,
  SteelLorryPhotoStage,
} from "@/types";
import { cn } from "@/lib/utils";

const INITIAL_COUNT = 12;
const LOAD_STEP = 12;

export type SteelLorryStageFilter = "all" | SteelLorryPhotoStage;

interface SteelLorryGalleryProps {
  readonly slots: readonly ProjectGallerySlot[];
  readonly onOpen: (items: readonly LightboxImageItem[], index: number) => void;
  /** Optional controlled stage filter (used by ProjectsSection to sync FeaturedProjectViewer) */
  readonly stage?: SteelLorryStageFilter;
  readonly onStageChange?: (nextStage: SteelLorryStageFilter) => void;
}

const stageFilters: readonly { key: SteelLorryStageFilter; label: string }[] = [
  { key: "all", label: "All photographs" },
  { key: "completed", label: "Completed bodies" },
  { key: "fabrication", label: "Workshop & fabrication" },
];

/**
 * Steel Lorry Bodies portfolio.
 * Justified-row layout matching every photograph's native aspect ratio so
 * zero photographs are distorted or cropped, with subtle GSAP stage transitions.
 */
export function SteelLorryGallery({
  slots,
  onOpen,
  stage: controlledStage,
  onStageChange,
}: SteelLorryGalleryProps) {
  const [uncontrolledStage, setUncontrolledStage] =
    useState<SteelLorryStageFilter>("all");
  const stage = controlledStage ?? uncontrolledStage;
  const setStage = (nextStage: SteelLorryStageFilter) => {
    if (controlledStage === undefined) {
      setUncontrolledStage(nextStage);
    }
    onStageChange?.(nextStage);
  };
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLUListElement>(null);
  const didMountRef = useRef(false);
  const prevVisibleCountRef = useRef(INITIAL_COUNT);

  const photos = useMemo(() => {
    const valid = slots.filter(
      (s) => Boolean(s.imageSrc) && !s.isPlaceholder && !failed[s.id]
    );
    // Present completed finished lorry bodies ahead of raw workshop-fabrication frames
    // inside the default "All photographs" view while preserving CMS sort order within each group.
    const completed = valid.filter((s) => s.stage === "completed");
    const rest = valid.filter((s) => s.stage !== "completed");
    return [...completed, ...rest];
  }, [slots, failed]);

  const counts = useMemo(
    () => ({
      all: photos.length,
      completed: photos.filter((s) => s.stage === "completed").length,
      fabrication: photos.filter((s) => s.stage === "fabrication").length,
    }),
    [photos]
  );

  const filtered = useMemo(
    () => (stage === "all" ? photos : photos.filter((s) => s.stage === stage)),
    [photos, stage]
  );

  const lightboxItems = useMemo<LightboxImageItem[]>(
    () =>
      filtered.map((s) => ({
        id: s.id,
        src: s.imageSrc as string,
        alt: s.imageAlt,
        width: s.width ?? 1600,
        height: s.height ?? 1200,
        categoryLabel: s.stage
          ? `Steel Lorry Bodies · ${steelLorryStageLabels[s.stage]}`
          : "Steel Lorry Bodies",
        title: s.title,
        summary: s.summary,
      })),
    [filtered]
  );

  // Subtle scroll-triggered entrance for the initial visible gallery batch (runs once)
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add(MEDIA_QUERIES.motionSafe, () => {
      const ctx = gsap.context(() => {
        const tiles = list.querySelectorAll<HTMLElement>('[data-tile="lorry"]');
        if (tiles.length === 0) return;
        gsap.from(tiles, {
          y: 16,
          opacity: 0,
          duration: MOTION.duration.base,
          stagger: 0.035,
          ease: MOTION.ease,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: list,
            start: "top 88%",
            once: true,
          },
        });
      }, list);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // Smooth GSAP filter entrance when stage filter changes
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    prevVisibleCountRef.current = INITIAL_COUNT;
    const list = listRef.current;
    if (!list) return;
    if (window.matchMedia(MEDIA_QUERIES.reducedMotion).matches) return;

    const ctx = gsap.context(() => {
      const tiles = list.querySelectorAll<HTMLElement>('[data-tile="lorry"]');
      if (tiles.length === 0) return;
      gsap.fromTo(
        tiles,
        { opacity: 0.3, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.duration.fast,
          stagger: 0.025,
          ease: MOTION.easeUi,
          clearProps: "transform,opacity",
        }
      );
    }, list);

    return () => ctx.revert();
  }, [stage]);

  // Smooth GSAP reveal for newly appended tiles when clicking "Load more"
  useEffect(() => {
    if (visibleCount <= prevVisibleCountRef.current) {
      prevVisibleCountRef.current = visibleCount;
      return;
    }
    const startIdx = prevVisibleCountRef.current;
    prevVisibleCountRef.current = visibleCount;

    const list = listRef.current;
    if (!list) return;
    if (window.matchMedia(MEDIA_QUERIES.reducedMotion).matches) return;

    const ctx = gsap.context(() => {
      const allTiles = Array.from(
        list.querySelectorAll<HTMLElement>('[data-tile="lorry"]')
      );
      const newlyAdded = allTiles.slice(startIdx);
      if (newlyAdded.length === 0) return;
      gsap.fromTo(
        newlyAdded,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.duration.fast,
          stagger: 0.03,
          ease: MOTION.ease,
          clearProps: "transform,opacity",
        }
      );
    }, list);

    return () => ctx.revert();
  }, [visibleCount]);

  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;

  return (
    <div>
      {/* Stage filter buttons */}
      <div
        role="group"
        aria-label="Filter steel lorry body photographs by stage"
        className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {stageFilters.map((f) => {
          const isActive = stage === f.key;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setStage(f.key);
                setVisibleCount(INITIAL_COUNT);
              }}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "border-charcoal-950 bg-charcoal-950 text-white"
                  : "border-workshop-rule bg-workshop-white text-ink-secondary hover:border-workshop-rule-strong hover:text-ink-primary"
              )}
            >
              <span>{f.label}</span>
              <span
                className={cn(
                  "font-mono text-xs tabular-nums",
                  isActive ? "text-ink-dark-muted" : "text-ink-muted"
                )}
              >
                {counts[f.key]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Justified aspect-faithful photo rows */}
      <ul
        ref={listRef}
        className="flex flex-wrap gap-2 [--row-h:calc((100vw_-_2.5rem)_*_0.375_-_1px)] sm:gap-3 sm:[--row-h:200px] lg:[--row-h:240px]"
      >
        {visible.map((slot, idx) => {
          const w = slot.width ?? 1600;
          const h = slot.height ?? 1200;
          const ratio = w / h;

          return (
            <li
              key={`${stage}-${slot.id}`}
              data-tile="lorry"
              style={{
                flexGrow: ratio,
                flexBasis: `calc(var(--row-h) * ${ratio})`,
              }}
              className="min-w-0"
            >
              <button
                type="button"
                onClick={() => onOpen(lightboxItems, idx)}
                aria-label={`View larger photograph: ${slot.title}`}
                style={{ aspectRatio: `${w} / ${h}` }}
                className="group relative block w-full overflow-hidden rounded-lg bg-charcoal-950 ring-1 ring-workshop-rule transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(10,12,15,0.45)] hover:ring-charcoal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
              >
                <Image
                  src={slot.imageSrc as string}
                  alt={slot.imageAlt}
                  fill
                  sizes="(max-width: 640px) 60vw, (max-width: 1024px) 40vw, 28vw"
                  onError={() =>
                    setFailed((prev) => ({ ...prev, [slot.id]: true }))
                  }
                  className="object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />

                {/* Quiet caption reveal on hover / keyboard focus */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/15 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                />

                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-left opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="min-w-0">
                    {slot.stage && (
                      <span className="block text-xs text-ink-dark-muted">
                        {steelLorryStageLabels[slot.stage]}
                      </span>
                    )}
                    <span className="mt-0.5 block truncate text-sm font-medium text-white">
                      {slot.title}
                    </span>
                  </span>
                  <Expand
                    className="h-4 w-4 shrink-0 text-white"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </li>
          );
        })}
        {/* Filler keeps the final row at natural height instead of stretching */}
        <li aria-hidden="true" style={{ flexGrow: 10, flexBasis: 0 }} />
      </ul>

      {/* Progress & Load More */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <p className="text-sm tabular-nums text-ink-muted">
          Showing {visible.length} of {filtered.length} photographs
        </p>
        <div
          className="h-[2px] w-48 overflow-hidden bg-workshop-rule"
          aria-hidden="true"
        >
          <div
            className="h-full bg-forge-500 transition-[width] duration-300"
            style={{
              width: `${filtered.length ? (visible.length / filtered.length) * 100 : 0}%`,
            }}
          />
        </div>
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + LOAD_STEP)}
            className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950 hover:bg-workshop-concrete"
          >
            <span>Load more ({Math.min(LOAD_STEP, remaining)})</span>
            <ChevronDown className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
