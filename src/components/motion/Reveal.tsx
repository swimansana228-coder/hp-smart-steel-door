"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useMotionOff as useReducedMotion } from "@/components/motion/MotionPreferences";
import { cn } from "@/lib/utils";

interface RevealProps {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly yOffset?: number;
  readonly className?: string;
}

/**
 * Purposeful, accessible viewport reveal wrapper powered by Framer Motion.
 * Automatically disables transform motion when `prefers-reduced-motion` is enabled.
 */
export function Reveal({
  children,
  delay = 0,
  yOffset = 20,
  className,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: yOffset }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.55,
        delay: prefersReducedMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
