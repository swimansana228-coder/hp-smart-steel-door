"use client";
import { useMotionOff } from "@/components/motion/MotionPreferences";

import { useEffect, useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MEDIA_QUERIES, MOTION } from "@/lib/motion/gsapConfig";
import { cn } from "@/lib/utils";

interface GsapSectionProps {
  readonly id?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/** Only the section title moves. Copy, controls and tiles remain readable. */
export function GsapSection({ id, className, children }: GsapSectionProps) {
  const off = useMotionOff();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const title = el?.querySelector('h2[data-gsap="heading"]');
    if (off || !el || !title) return;
    ensureGsapRegistered();
    const mm = gsap.matchMedia();
    mm.add(MEDIA_QUERIES.tabletUpMotion, () => {
      gsap.from(title, {
        y: 18,
        duration: MOTION.duration.base,
        ease: MOTION.ease,
        clearProps: "transform",
        scrollTrigger: { trigger: title, start: MOTION.triggerStart, once: true },
      });
    });
    return () => mm.revert();
  }, [off]);

  return (
    <section id={id} ref={sectionRef} className={cn(className)}>
      {children}
    </section>
  );
}
