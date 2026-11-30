"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { LightboxImageItem, ServiceCategoryKey } from "@/types";
import { dispatchEnquiryServiceSelect } from "@/lib/events";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { useScrollLock } from "@/lib/useScrollLock";
import { cn } from "@/lib/utils";

interface ImageLightboxProps {
  readonly items: readonly LightboxImageItem[];
  readonly currentIndex: number | null;
  readonly onClose: () => void;
  readonly onChangeIndex: (nextIndex: number) => void;
  readonly enquiryService?: ServiceCategoryKey;
}

/**
 * Accessible, touch-swipe & keyboard-navigable modal lightbox displaying
 * photographs at true native proportions with direct contextual enquiry action.
 */
export function ImageLightbox({
  items,
  currentIndex,
  onClose,
  onChangeIndex,
  enquiryService,
}: ImageLightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const touchStartX = useRef<number | null>(null);

  const isOpen =
    currentIndex !== null && currentIndex >= 0 && currentIndex < items.length;
  const currentItem = isOpen ? items[currentIndex] : null;

  const goPrevious = useCallback(() => {
    if (currentIndex === null || items.length <= 1) return;
    onChangeIndex((currentIndex - 1 + items.length) % items.length);
  }, [currentIndex, items.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (currentIndex === null || items.length <= 1) return;
    onChangeIndex((currentIndex + 1) % items.length);
  }, [currentIndex, items.length, onChangeIndex]);

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        goPrevious();
      } else if (event.key === "ArrowRight") {
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, goPrevious, goNext]);

  return (
    <AnimatePresence>
      {isOpen && currentItem && currentIndex !== null && (
        <motion.div
          key="image-lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={onClose}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const deltaX =
              (e.changedTouches[0]?.clientX ?? touchStartX.current) -
              touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(deltaX) > 48) {
              if (deltaX > 0) goPrevious();
              else goNext();
            }
          }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-black/94 p-3 sm:p-6 lg:p-8 backdrop-blur-md"
        >
          {/* Top Bar: Image Counter, Category Badge & Close Button */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-white/12 pb-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 rounded-sm border border-forge-500/40 bg-forge-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-forge-400">
                {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>
              <span className="truncate font-mono text-[11px] uppercase tracking-industrial text-steel-200">
                {currentItem.categoryLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close enlarged photograph"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-white/15 bg-carbon-900 text-steel-100 transition-colors hover:border-forge-500 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Viewport: True Native Proportions (Zero Distortion) + Prev/Next Controls */}
          <div className="relative my-auto flex min-h-0 flex-1 items-center justify-center py-3 sm:py-4">
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrevious();
                }}
                aria-label="Previous photograph"
                className="absolute bottom-1 left-0 z-20 inline-flex sm:bottom-auto sm:left-2 h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-sm border border-white/15 bg-carbon-950/85 text-steel-100 shadow-lg backdrop-blur-sm transition-colors hover:border-forge-500 hover:text-white"
              >
                <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </button>
            )}

            <motion.div
              key={currentItem.id}
              onClick={(e) => e.stopPropagation()}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.97 }
              }
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
              className={cn(
                "relative flex max-h-full max-w-full items-center justify-center sm:px-16",
                items.length > 1 && "mb-14 sm:mb-0"
              )}
            >
              <Image
                src={currentItem.src}
                alt={currentItem.alt}
                width={currentItem.width}
                height={currentItem.height}
                sizes="(max-width: 640px) 100vw, 92vw"
                className="max-h-[56dvh] sm:max-h-[72dvh] w-auto max-w-full rounded-sm border border-white/15 bg-carbon-950 object-contain shadow-[0_25px_70px_rgba(0,0,0,0.85)]"
              />
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photograph"
                className="absolute bottom-1 right-0 z-20 inline-flex sm:bottom-auto sm:right-2 h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-sm border border-white/15 bg-carbon-950/85 text-steel-100 shadow-lg backdrop-blur-sm transition-colors hover:border-forge-500 hover:text-white"
              >
                <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bottom Caption & Contextual Enquiry Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-5xl flex-col gap-3 rounded-sm border border-white/12 bg-carbon-950/95 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4"
          >
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-white sm:text-lg">
                {currentItem.title}
              </h3>
              {currentItem.summary && (
                <p className="mt-0.5 text-xs leading-relaxed text-steel-300 sm:text-sm">
                  {currentItem.summary}
                </p>
              )}
            </div>

            <Link
              href="/#contact"
              onClick={(e) =>
                handleSectionAnchorClick(e, "/#contact", () => {
                  if (enquiryService) {
                    dispatchEnquiryServiceSelect(enquiryService);
                  }
                  onClose();
                })
              }
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-sm bg-forge-500 px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-forge-400"
            >
              <span>Enquire About This</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
