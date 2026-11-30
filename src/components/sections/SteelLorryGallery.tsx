"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Expand } from "lucide-react";
import { steelLorryStageLabels } from "@/config/steelLorryPhotos";
import type {
  LightboxImageItem,
  ProjectGallerySlot,
  SteelLorryPhotoStage,
} from "@/types";
import { cn } from "@/lib/utils";

const INITIAL_COUNT = 12;
const LOAD_STEP = 12;

type StageFilter = "all" | SteelLorryPhotoStage;

interface SteelLorryGalleryProps {
  readonly slots: readonly ProjectGallerySlot[];
  readonly onOpen: (items: readonly LightboxImageItem[], index: number) => void;
}

/** Compact badge text for narrow phone tiles. */
const shortStageLabels: Record<SteelLorryPhotoStage, string> = {
  completed: "Completed",
  fabrication: "Workshop",
};

const stageFilters: readonly { key: StageFilter; label: string }[] = [
  { key: "all", label: "All Photographs" },
  { key: "completed", label: "Completed Bodies" },
  { key: "fabrication", label: "Workshop & Fabrication" },
];

/**
 * Steel Lorry Bodies portfolio.
 * Justified-row layout: every tile's box matches its photograph's native aspect ratio,
 * so nothing is cropped, rows stay level, and reading order runs left-to-right.
 */
export function SteelLorryGallery({ slots, onOpen }: SteelLorryGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<StageFilter>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  const photos = useMemo(
    () => slots.filter((s) => Boolean(s.imageSrc) && !s.isPlaceholder && !failed[s.id]),
    [slots, failed]
  );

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
        categoryLabel: `Steel Lorry Bodies • ${s.stage ? steelLorryStageLabels[s.stage] : ""}`,
        title: s.title,
        summary: s.summary,
      })),
    [filtered]
  );

  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;

  return (
    <div>
      {/* Stage filter */}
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
                "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-sm border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors",
                isActive
                  ? "border-forge-500 bg-forge-500 text-white"
                  : "border-carbon-950/15 bg-white text-steel-600 hover:border-carbon-950/40 hover:text-carbon-950"
              )}
            >
              <span>{f.label}</span>
              <span className={cn(isActive ? "text-white/80" : "text-steel-400")}>
                {String(counts[f.key]).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Justified rows */}
      <ul className="flex flex-wrap gap-2 [--row-h:calc((100vw_-_2.5rem)_*_0.375_-_1px)] sm:gap-3 sm:[--row-h:200px] lg:[--row-h:240px]">
        {visible.map((slot, idx) => {
          const w = slot.width ?? 1600;
          const h = slot.height ?? 1200;
          const ratio = w / h;
          const isCompleted = slot.stage === "completed";

          return (
            <motion.li
              key={`${stage}-${slot.id}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.35,
                delay: prefersReducedMotion ? 0 : (idx % LOAD_STEP) * 0.03,
                ease: "easeOut",
              }}
              style={{ flexGrow: ratio, flexBasis: `calc(var(--row-h) * ${ratio})` }}
              className="min-w-0"
            >
              <button
                type="button"
                onClick={() => onOpen(lightboxItems, idx)}
                aria-label={`View larger photograph: ${slot.title}`}
                style={{ aspectRatio: `${w} / ${h}` }}
                className="group relative block w-full overflow-hidden rounded-[4px] bg-carbon-950 ring-1 ring-carbon-950/15 transition-shadow hover:shadow-industrial-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
              >
                <Image
                  src={slot.imageSrc as string}
                  alt={slot.imageAlt}
                  fill
                  sizes="(max-width: 640px) 60vw, (max-width: 1024px) 40vw, 28vw"
                  onError={() => setFailed((prev) => ({ ...prev, [slot.id]: true }))}
                  className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon-950/85 via-carbon-950/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                />

                <span
                  className={cn(
                    "pointer-events-none absolute left-1.5 top-1.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-1.5 sm:left-2 sm:top-2 py-0.5 font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm",
                    isCompleted
                      ? "border-forge-500/50 bg-forge-500/90 text-white"
                      : "border-white/15 bg-carbon-950/80 text-steel-100"
                  )}
                >
                  {slot.stage ? (
                    <>
                      <span className="sm:hidden">{shortStageLabels[slot.stage]}</span>
                      <span className="hidden sm:inline">{steelLorryStageLabels[slot.stage]}</span>
                    </>
                  ) : (
                    slot.slotCode
                  )}
                </span>

                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-3">
                  <span className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-forge-400">
                      {slot.slotCode}
                    </span>
                    <span className="mt-0.5 block font-display text-xs font-semibold leading-snug text-white sm:text-sm">
                      {slot.title}
                    </span>
                  </span>
                  <Expand className="h-4 w-4 shrink-0 text-forge-400" aria-hidden="true" />
                </span>
              </button>
            </motion.li>
          );
        })}
        {/* Filler keeps the last row at natural height instead of stretching */}
        <li aria-hidden="true" style={{ flexGrow: 10, flexBasis: 0 }} />
      </ul>

      {/* Progress + Load More */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-steel-500">
          Showing {visible.length} of {filtered.length} photographs
        </p>
        <div className="h-0.5 w-48 overflow-hidden rounded-full bg-carbon-950/10" aria-hidden="true">
          <div
            className="h-full bg-forge-500 transition-[width] duration-500"
            style={{ width: `${filtered.length ? (visible.length / filtered.length) * 100 : 0}%` }}
          />
        </div>
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + LOAD_STEP)}
            className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm border border-carbon-950/20 bg-white px-6 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-carbon-950 shadow-sm transition-colors hover:border-carbon-950 hover:bg-carbon-950 hover:text-white"
          >
            <span>Load More ({Math.min(LOAD_STEP, remaining)})</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
