"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionOff as useReducedMotion } from "@/components/motion/MotionPreferences";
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
 * Accessible, keyboard- and touch-navigable photo viewer displaying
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
  const dialog = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);

  const isOpen =
    currentIndex !== null && currentIndex >= 0 && currentIndex < items.length;
  const currentItem = isOpen ? items[currentIndex] : null;

  const goPrevious = useCallback(() => {
    if (currentIndex === null || items.length <= 1) return;
    setNavDirection(-1);
    onChangeIndex((currentIndex - 1 + items.length) % items.length);
  }, [currentIndex, items.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (currentIndex === null || items.length <= 1) return;
    setNavDirection(1);
    onChangeIndex((currentIndex + 1) % items.length);
  }, [currentIndex, items.length, onChangeIndex]);

  useScrollLock(isOpen);

  useEffect(() => {
    const root = dialog.current;
    if (!isOpen || !root) return;
    const trigger = document.activeElement;
    root.querySelector("button")?.focus({ preventScroll: true });
    function trap(event: KeyboardEvent) {
      if (event.key !== "Tab" || !root) return;
      const stops = root.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]");
      const first = stops[0], last = stops[stops.length - 1];
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [isOpen]);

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
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0 : 0.16 } }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.24,
            ease: [0.22, 1, 0.36, 1],
          }}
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
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-charcoal-950/95 p-4 sm:p-6 lg:p-8"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-white/10 pb-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 font-mono text-xs tabular-nums text-ink-dark-muted">
                {currentIndex + 1} / {items.length}
              </span>
              <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
              <span className="truncate text-sm text-ink-dark-secondary">
                {currentItem.categoryLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close enlarged photograph"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-charcoal-900 text-ink-dark-primary transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Center Viewport: True Native Proportions */}
          <div className="relative my-auto flex min-h-0 flex-1 items-center justify-center py-4">
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrevious();
                }}
                aria-label="Previous photograph"
                className="absolute bottom-1 left-0 z-20 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-charcoal-900 text-ink-dark-primary transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850 sm:bottom-auto sm:left-2"
              >
                <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}

            <motion.div
              key={currentItem.id}
              onClick={(e) => e.stopPropagation()}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.982, x: navDirection * 22 }
              }
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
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
                className="max-h-[56dvh] w-auto max-w-full rounded-xl border border-white/12 bg-charcoal-900 object-contain shadow-[0_28px_72px_-20px_rgba(0,0,0,0.85)] sm:max-h-[72dvh]"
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
                className="absolute bottom-1 right-0 z-20 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-charcoal-900 text-ink-dark-primary transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850 sm:bottom-auto sm:right-2"
              >
                <ChevronRight className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bottom Caption & Contextual Enquiry Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-5xl flex-col gap-3 rounded-xl border border-white/10 bg-charcoal-900 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
          >
            <div className="min-w-0">
              <h3 className="font-display text-base font-medium text-ink-dark-primary sm:text-lg">
                {currentItem.title}
              </h3>
              {currentItem.summary && (
                <p className="mt-1 text-sm leading-relaxed text-ink-dark-secondary">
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
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-forge-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
            >
              <span>Enquire about this</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
