"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

/**
 * Registers GSAP ScrollTrigger once on the client.
 * Safe to invoke from any client component effect.
 */
export function ensureGsapRegistered(): void {
  if (typeof window === "undefined" || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({
    ignoreMobileResize: true,
  });
  registered = true;
}

/**
 * Centralized motion grammar for H.P. Smart Steel Door (Pvt) Ltd.
 * Tuned for weighty, architectural industrial precision — never bouncy or gimmicky.
 */
export const MOTION = {
  ease: "power3.out",
  easeUi: "power2.out",
  easeCinema: "power3.inOut",
  duration: {
    fast: 0.35,
    base: 0.62,
    slow: 0.85,
    mask: 0.92,
    cinemaPush: 1.2,
    photoSwap: 0.68,
  },
  stagger: {
    tight: 0.05,
    base: 0.08,
    wide: 0.11,
  },
  triggerStart: "top 86%",
} as const;

export const MEDIA_QUERIES = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  motionSafe: "(prefers-reduced-motion: no-preference)",
  desktopMotion:
    "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  desktopFinePointer:
    "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  tabletUpMotion:
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
} as const;

export { gsap, ScrollTrigger };
