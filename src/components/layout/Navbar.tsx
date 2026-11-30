"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Mail, Menu, MessageCircle, Phone, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { useScrollLock } from "@/lib/useScrollLock";
import { cn } from "@/lib/utils";

const OBSERVED_SECTION_IDS = [
  "home",
  "about",
  "services",
  "projects",
  "why-choose-us",
  "contact",
] as const;

/**
 * Sticky Creative Industrial Luxury header with live active-section tracking,
 * precision scroll-progress hairline, and official clickable phone/WhatsApp actions.
 */
export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track currently visible section for refined navigation wayfinding
  useEffect(() => {
    const elements = OBSERVED_SECTION_IDS.map((id) =>
      document.getElementById(id)
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0, 0.15, 0.4],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useScrollLock(isMobileMenuOpen);

  // Close the drawer if the viewport grows into the desktop navigation breakpoint
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const desktopQuery = window.matchMedia("(min-width: 1280px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMobileMenuOpen(false);
    };
    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const {
    telephone,
    telephoneHref,
    whatsappHref,
    email,
    emailHref,
    shortLocation,
    mapsDirectionsHref,
  } = siteConfig.contact;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled
          ? "bg-carbon-950/95 backdrop-blur-md border-b border-white/12 shadow-[0_12px_34px_rgba(0,0,0,0.6)]"
          : "bg-carbon-950 border-b border-white/[0.08]"
      )}
    >
      {/* Architectural top utility bar (desktop) */}
      <div className="hidden lg:block border-b border-white/[0.06] bg-carbon-900/80">
        <Container className="flex h-9 items-center justify-between gap-6 text-[11px] font-mono tracking-[0.1em] text-steel-300">
          <div className="flex min-w-0 items-center gap-3 uppercase">
            <a
              href={mapsDirectionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-steel-100 transition-colors hover:text-forge-400"
            >
              <span className="h-1.5 w-1.5 bg-forge-500" aria-hidden="true" />
              <span>
                {shortLocation}, {siteConfig.country}
              </span>
            </a>
            <span aria-hidden="true" className="hidden xl:inline shrink-0 text-white/20">
              /
            </span>
            <span className="hidden xl:inline truncate text-steel-400">
              {siteConfig.divisions.map((d) => d.title).join(" • ")}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-5">
            <a
              href={emailHref}
              className="inline-flex items-center gap-1.5 text-steel-300 transition-colors hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
              <span>{email}</span>
            </a>
            <span aria-hidden="true" className="text-white/20">
              |
            </span>
            <a
              href={telephoneHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-forge-400"
            >
              <Phone className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
              <span>{telephone}</span>
            </a>
          </div>
        </Container>
      </div>

      {/* Primary navigation bar */}
      <Container>
        <div className="flex h-20 sm:h-[5.5rem] items-center justify-between gap-3 sm:gap-6">
          <div className="min-w-0 shrink">
            <BrandLogo theme="dark" size="md" priority />
          </div>

          {/* Desktop Navigation with Live Active-Section Indicator */}
          <nav aria-label="Primary navigation" className="hidden xl:block shrink-0">
            <ul className="flex items-center gap-1 2xl:gap-2">
              {siteConfig.navigation
                .filter((item) => item.href !== "/#contact")
                .map((item) => {
                  const sectionId = item.href.replace("/#", "");
                  const isActive = activeSection === sectionId;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "location" : undefined}
                        onClick={(e) => handleSectionAnchorClick(e, item.href)}
                        className={cn(
                          "group relative inline-flex items-center gap-1.5 px-3 2xl:px-3.5 py-2 text-xs font-display font-medium uppercase tracking-[0.1em] transition-colors",
                          isActive
                            ? "text-white"
                            : "text-steel-300 hover:text-white"
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-[10px] transition-colors",
                            isActive
                              ? "text-forge-400"
                              : "text-steel-500 group-hover:text-forge-400"
                          )}
                        >
                          {item.index}
                        </span>
                        <span>{item.label}</span>

                        {isActive ? (
                          <motion.span
                            layoutId="activeNavbarUnderline"
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.25,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            aria-hidden="true"
                            className="absolute inset-x-3 2xl:inset-x-3.5 bottom-0.5 h-[2px] bg-forge-500"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-3 2xl:inset-x-3.5 bottom-0.5 h-[2px] origin-left scale-x-0 bg-white/30 transition-transform duration-200 group-hover:scale-x-100"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </nav>

          {/* Call Link (Mobile/Tablet), Primary Contact CTA & Mobile Drawer Trigger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href={telephoneHref}
              aria-label={`Call ${telephone}`}
              className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm border border-white/15 bg-carbon-900 px-3 font-mono text-xs font-medium text-steel-100 transition-colors hover:border-forge-500 hover:text-white lg:hidden"
            >
              <Phone className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
              <span className="hidden md:inline">{telephone}</span>
            </a>

            <div className="hidden sm:block">
              <Button href="/#contact" variant="primary" size="sm">
                <span>Contact Us</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={
                isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/15 bg-carbon-900 text-steel-100 transition-colors hover:border-forge-500 hover:text-white xl:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Precision Scroll-Progress Hairline */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-forge-600 via-forge-500 to-forge-400"
        />
      )}

      {/* Mobile & Tablet Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              onClick={closeMobileMenu}
              aria-hidden="true"
              className="fixed inset-x-0 top-20 z-40 h-[calc(100dvh-5rem)] bg-black/75 backdrop-blur-sm sm:top-[5.5rem] sm:h-[calc(100dvh-5.5rem)] xl:hidden"
            />

            <motion.div
              key="mobile-drawer"
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
              }
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: "easeOut" }}
              className="fixed inset-x-0 top-20 sm:top-[5.5rem] z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain sm:max-h-[calc(100dvh-5.5rem)] border-b border-white/15 bg-carbon-950 bg-architectural-grid-dark xl:hidden"
            >
              <Container className="py-6 sm:py-8">
                <nav aria-label="Mobile navigation">
                  <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    {siteConfig.navigation.map((item) => {
                      const sectionId = item.href.replace("/#", "");
                      const isActive = activeSection === sectionId;

                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={(e) =>
                              handleSectionAnchorClick(
                                e,
                                item.href,
                                closeMobileMenu
                              )
                            }
                            className="group flex items-center justify-between py-4 transition-colors hover:text-white"
                          >
                            <span className="flex items-baseline gap-4">
                              <span className="font-mono text-xs text-forge-400">
                                {item.index}
                              </span>
                              <span
                                className={cn(
                                  "font-display text-lg font-semibold uppercase tracking-wide transition-colors",
                                  isActive
                                    ? "text-forge-400"
                                    : "text-steel-100 group-hover:text-white"
                                )}
                              >
                                {item.label}
                              </span>
                            </span>
                            <ArrowUpRight
                              className="h-4 w-4 text-steel-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forge-400"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {/* Direct Contact Quick Actions in Mobile Drawer */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <a
                    href={telephoneHref}
                    onClick={closeMobileMenu}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-white/15 bg-carbon-900 px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-forge-500"
                  >
                    <Phone className="h-4 w-4 text-forge-500" aria-hidden="true" />
                    <span>Call {telephone}</span>
                  </a>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeMobileMenu}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-forge-500 px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-forge-accent transition-colors hover:bg-forge-400"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                </div>
              </Container>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
