"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionOff as useReducedMotion } from "@/components/motion/MotionPreferences";
import { MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Context-aware floating quick-contact dock:
 * Appears smoothly after scrolling past the opening hero and hides automatically
 * when the Contact section enters view so it never overlaps or feels cluttered.
 */
export function FloatingQuickContact() {
  const [isPastHero, setIsPastHero] = useState(false);
  /** True while the Contact section or the footer (which repeat these actions) is on screen. */
  const [isContactVisible, setIsContactVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setIsPastHero(window.scrollY > 520);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const targets = [
      document.getElementById("contact"),
      document.querySelector("footer"),
    ].filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        setIsContactVisible(visible.size > 0);
      },
      { threshold: 0 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const isVisible = isPastHero && !isContactVisible;
  const { telephoneHref, whatsappHref } = siteConfig.contact;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="floating-quick-contact"
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-sm border border-white/15 bg-carbon-950/92 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-md sm:bottom-20 sm:right-6"
        >
          <a
            href={telephoneHref}
            aria-label="Call H.P. Smart Steel Door"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/10 bg-carbon-900 text-steel-100 transition-colors hover:border-forge-500 hover:text-white"
          >
            <Phone className="h-4 w-4 text-forge-400" aria-hidden="true" />
          </a>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-sm bg-forge-500 px-4 font-display text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-forge-400"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
