"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SplitText } from "gsap/SplitText";
import { gsap, MOTION } from "@/lib/motion/gsapConfig";
import { useMotionOff } from "./MotionPreferences";

interface GsapSectionProps {
  readonly id?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function GsapSection({ id, className, children }: GsapSectionProps) {
  return <section id={id} className={className}>{children}</section>;
}

// Leave the hero, interactive viewer, forms and filter transitions to their owners.
const entrances = {
  title: "main section:not(#home) h2, #services article h3, footer h2",
  label: 'div[data-gsap="heading"], #process .workshop-line, #services article div:has(> h3) > div:first-child',
  copy: 'p[data-gsap="heading"], #services article h3 + p, #projects h3:not([data-viewer-title]), #about h3, footer h3',
  panel: '#about [data-gsap="fade"], #why-choose-us [data-gsap="fade"], #contact [data-gsap="fade"], #why-choose-us [data-gsap="stagger-item"]',
  step: '#process ol > li, #services article li, main > section:not([id]) li:not([data-tile])',
  photo: '#about [data-gsap="stagger-item"] img, #services [data-gsap="stagger-item"] img, [data-tile="lorry"] img, [data-gallery-card] img, main > section:not([id]) article img',
  controls: '[data-scroll-actions], #projects [role="group"]:not([data-project-viewer] *)',
} as const;

type Entrance = keyof typeof entrances;

/** One observer for the current route. Nothing is hidden while waiting for entry. */
export function ScrollEntrances() {
  const pathname = usePathname();
  const off = useMotionOff();

  useEffect(() => {
    const root = document.querySelector(".public-site");
    if (off || !root || !("IntersectionObserver" in window)) return;
    gsap.registerPlugin(SplitText);
    const small = matchMedia("(max-width: 767px)");
    const targets = new Map<Element, Entrance>();
    const running = new Set<gsap.core.Tween>();
    const splits = new Set<SplitText>();

    function play(target: Element | Element[], from: gsap.TweenVars, done?: () => void) {
      const tween = gsap.from(target, {
        ease: MOTION.ease,
        duration: small.matches ? 0.48 : MOTION.duration.slow,
        ...from,
        onComplete: () => {
          running.delete(tween);
          tween.revert();
          done?.();
        },
      });
      running.add(tween);
    }

    function enter(node: Element, kind: Entrance, index: number) {
      const delay = Math.min(index, 3) * MOTION.stagger.tight;
      const rise = small.matches ? 10 : 22;
      switch (kind) {
        case "title": {
          // Split only plain headings, after layout. Restore native text for selection and reflow.
          if (node.childElementCount || small.matches || document.fonts.status !== "loaded") {
            play(node, { y: rise, opacity: 0.6 });
            break;
          }
          const split = SplitText.create(node, { type: "lines", mask: "lines", tag: "span", aria: "auto" });
          splits.add(split);
          play(split.lines, { yPercent: 96, stagger: MOTION.stagger.wide, delay }, () => {
            split.revert();
            splits.delete(split);
          });
          break;
        }
        case "label":
          play(node, { x: -rise, opacity: 0.45, duration: MOTION.duration.base });
          break;
        case "photo":
          play(node, { clipPath: "inset(0% 0% 22% 0%)", opacity: 0.55, delay });
          break;
        case "controls":
          // Keep hit targets stationary during pointer and keyboard interaction.
          play(node, { opacity: 0.65, duration: MOTION.duration.fast, delay });
          break;
        case "step":
          play(node, { x: small.matches ? 0 : -16, y: small.matches ? 8 : 0, opacity: 0.55, delay });
          break;
        case "panel":
          play(node, { opacity: 0.65, delay, duration: MOTION.duration.base });
          break;
        case "copy":
          play(node, { y: rise, opacity: 0.45, delay: 0.09 + delay });
      }
    }

    const observer = new IntersectionObserver((entries) => {
      const counts = new Map<Entrance, number>();
      for (const entry of entries) {
        const node = entry.target;
        const kind = targets.get(node);
        if (!entry.isIntersecting || !kind) continue;
        observer.unobserve(node);
        targets.delete(node);
        // Skip restored positions, fast anchor jumps and keyboard-focused content.
        if (entry.boundingClientRect.top < innerHeight * 0.35 || node.matches(":focus-within")) continue;
        const index = counts.get(kind) ?? 0;
        counts.set(kind, index + 1);
        enter(node, kind, index);
      }
    }, { rootMargin: "0px 0px -24px 0px" });

    for (const kind of Object.keys(entrances) as Entrance[]) {
      root.querySelectorAll(entrances[kind]).forEach((node) => {
        if (node.closest('[role="dialog"], form') || targets.has(node)) return;
        targets.set(node, kind);
        observer.observe(node);
      });
    }

    return () => {
      observer.disconnect();
      running.forEach((tween) => tween.revert());
      splits.forEach((split) => split.revert());
    };
  }, [off, pathname]);

  return null;
}
