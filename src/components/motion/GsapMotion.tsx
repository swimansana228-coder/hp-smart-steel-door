"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MEDIA_QUERIES, MOTION } from "@/lib/motion/gsapConfig";
import { cn } from "@/lib/utils";

interface GsapSectionProps {
  readonly id?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * Reusable GSAP ScrollTrigger choreographer for page sections.
 * Automatically animates scoped children marked with:
 * - `data-gsap="heading"`  -> crisp upward entrance
 * - `data-gsap="fade"`     -> calm opacity + short translate rise
 * - `data-gsap="mask"`     -> subtle clip-path reveal on imagery (desktop/tablet)
 * - `data-gsap="stagger"`  -> staggered entrance across sibling items
 *
 * Uses `gsap.matchMedia()` so reduced-motion users and low-power contexts
 * always see content immediately at full opacity with zero stuck hidden states.
 */
export function GsapSection({ id, className, children }: GsapSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add(MEDIA_QUERIES.motionSafe, () => {
      const ctx = gsap.context(() => {
        const headings = gsap.utils.toArray<HTMLElement>('[data-gsap="heading"]');
        if (headings.length > 0) {
          gsap.from(headings, {
            y: 22,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.base,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: MOTION.triggerStart,
              once: true,
            },
          });
        }

        const fades = gsap.utils.toArray<HTMLElement>('[data-gsap="fade"]');
        fades.forEach((node) => {
          gsap.from(node, {
            y: 16,
            opacity: 0,
            duration: MOTION.duration.base,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: node,
              start: "top 88%",
              once: true,
            },
          });
        });

        const staggerContainers = gsap.utils.toArray<HTMLElement>(
          '[data-gsap="stagger-group"]'
        );
        staggerContainers.forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>('[data-gsap="stagger-item"]');
          if (items.length === 0) return;
          gsap.from(items, {
            y: 18,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.base,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: group,
              start: "top 86%",
              once: true,
            },
          });
        });
      }, el);

      return () => ctx.revert();
    });

    // Clip-path image reveals reserved for tablet+ to keep mobile paint workload minimal
    mm.add(MEDIA_QUERIES.tabletUpMotion, () => {
      const ctx = gsap.context(() => {
        const masks = gsap.utils.toArray<HTMLElement>('[data-gsap="mask"]');
        masks.forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(6% 0% 0% 0% round 12px)", opacity: 0.72 },
            {
              clipPath: "inset(0% 0% 0% 0% round 12px)",
              opacity: 1,
              duration: MOTION.duration.mask,
              ease: MOTION.ease,
              clearProps: "clipPath,opacity",
              scrollTrigger: {
                trigger: frame,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }, el);

      return () => ctx.revert();
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section id={id} ref={sectionRef} className={cn(className)}>
      {children}
    </section>
  );
}
