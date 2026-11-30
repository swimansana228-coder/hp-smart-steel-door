"use client";

import { useEffect } from "react";

/**
 * Locks page scrolling while `isLocked` is true.
 *
 * The lock is applied to the root `<html>` element, not `<body>`: because `html` sets
 * `overflow-x: clip`, a `body { overflow: hidden }` lock would turn the body into its own
 * scroll container, which detaches the sticky header (and any drawer inside it) from the
 * viewport and breaks programmatic `scrollIntoView` navigation.
 * Scrollbar width is compensated so desktop layouts do not shift.
 */
export function useScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousPaddingRight = root.style.paddingRight;
    const scrollbarWidth = window.innerWidth - root.clientWidth;

    root.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      root.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPaddingRight;
    };
  }, [isLocked]);
}
