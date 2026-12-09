import type { MouseEvent } from "react";

/**
 * Ensures same-page section anchor links (`/#section` or `#section`) always
 * scroll smoothly to the target element—even when clicking the same hash link repeatedly.
 */
export function handleSectionAnchorClick(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  afterNavigate?: () => void
): void {
  afterNavigate?.();

  if (typeof window === "undefined") return;

  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) return;

  const pathPart = href.slice(0, hashIndex);
  const hash = href.slice(hashIndex + 1);
  if (!hash) return;

  const isHomePath = pathPart === "" || pathPart === "/";
  if (!isHomePath || window.location.pathname !== "/") return;

  const target = document.getElementById(hash);
  if (!target) return;

  event.preventDefault();

  const prefersReducedMotion = document.documentElement.hasAttribute("data-motion-off") || window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  target.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });

  if (window.location.hash !== `#${hash}`) {
    window.history.pushState(null, "", `/#${hash}`);
  }
}
