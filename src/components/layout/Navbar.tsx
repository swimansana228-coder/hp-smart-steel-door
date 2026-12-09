"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionOff as useReducedMotion } from "@/components/motion/MotionPreferences";
import { ArrowUpRight, Mail, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { MotionToggle } from "@/components/motion/MotionPreferences";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { SERVICE_PAGE_PATHS } from "@/lib/seo/structuredData";
import { useScrollLock } from "@/lib/useScrollLock";
import { cn } from "@/lib/utils";

const SECTION_IDS = [
  "home",
  "about",
  "services",
  "projects",
  "process",
  "why-choose-us",
  "contact",
] as const;

/**
 * Adaptive cinematic navigation header:
 * - Matte charcoal over the dark Hero stage for seamless architectural depth
 * - Transitions cleanly to crisp white with subtle hairline rule once scrolled
 *   into the light editorial sections
 * - Always provides direct 1-tap Call, WhatsApp, and Menu access on mobile
 */
export function Navbar() {
  const pathname = usePathname();
  const isServiceSubpage = Object.values(SERVICE_PAGE_PATHS).includes(
    pathname || ""
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(
    isServiceSubpage ? "services" : "home"
  );
  const [isOverHero, setIsOverHero] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setActiveSection(isServiceSubpage ? "services" : "home");
  }, [isServiceSubpage]);

  useScrollLock(mobileMenuOpen);

  useEffect(() => {
    const updateHeaderTheme = () => {
      const heroEl = document.getElementById("home");
      if (!heroEl) {
        setIsOverHero(false);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      setIsOverHero(rect.bottom > 88);
    };

    updateHeaderTheme();
    window.addEventListener("scroll", updateHeaderTheme, { passive: true });
    window.addEventListener("resize", updateHeaderTheme, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateHeaderTheme);
      window.removeEventListener("resize", updateHeaderTheme);
    };
  }, [pathname]);

  useEffect(() => {
    if (isServiceSubpage) {
      setActiveSection("services");
      return;
    }

    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const id = visible[0].target.id;
          setActiveSection(id === "why-choose-us" ? "process" : id);
        }
      },
      {
        rootMargin: "-22% 0px -58% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname, isServiceSubpage]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        document.querySelector<HTMLElement>('[aria-controls="mobile-navigation-drawer"]')?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const {
    telephone,
    telephoneHref,
    whatsappHref,
    email,
    emailHref,
    shortLocation,
    mapsDirectionsHref,
  } = siteConfig.contact;

  const darkChrome = isOverHero && !mobileMenuOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-200",
        darkChrome
          ? "border-white/10 bg-charcoal-950 text-ink-dark-primary"
          : "border-workshop-rule bg-workshop-white text-ink-primary"
      )}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-2 sm:h-[72px] lg:gap-6">
          {/* Official Brand Lockup */}
          <BrandLogo
            theme={darkChrome ? "dark" : "light"}
            size="sm"
            showTagline={false}
            compactMobile
            priority
            className="min-w-0"
          />

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {siteConfig.navigation.map((item) => {
              const targetId = item.href.replace("/#", "");
              const isActive = activeSection === targetId;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleSectionAnchorClick(e, item.href)}
                  className={cn(
                    "relative inline-flex h-16 items-center px-3 text-sm font-medium transition-colors duration-150 sm:h-[72px] xl:px-3.5",
                    darkChrome
                      ? isActive
                        ? "text-white"
                        : "text-ink-dark-secondary hover:text-white"
                      : isActive
                        ? "text-ink-primary"
                        : "text-ink-secondary hover:text-ink-primary"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0 h-[2px] bg-forge-500 xl:inset-x-3.5"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Direct Contact Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <MotionToggle />
            <a
              href={telephoneHref}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium tabular-nums transition-colors duration-150",
                darkChrome
                  ? "text-ink-dark-secondary hover:text-white"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <Phone
                className={cn(
                  "h-4 w-4 shrink-0",
                  darkChrome ? "text-ink-dark-muted" : "text-ink-muted"
                )}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="hidden xl:inline">{telephone}</span>
              <span className="xl:hidden">Call</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-forge-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Mobile & Tablet Direct Call + WhatsApp + Menu */}
          <div className="flex shrink-0 items-center gap-1.5 xs:gap-2 lg:hidden">
            <MotionToggle />
            <a
              href={telephoneHref}
              aria-label={`Call ${telephone}`}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 sm:w-auto sm:gap-2 sm:px-3",
                darkChrome
                  ? "border-white/15 bg-charcoal-900 text-white hover:bg-charcoal-850"
                  : "border-workshop-rule bg-workshop-white text-ink-primary hover:bg-workshop-concrete"
              )}
            >
              <Phone
                className={cn(
                  "h-4 w-4 shrink-0",
                  darkChrome ? "text-ink-dark-secondary" : "text-ink-secondary"
                )}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="hidden text-sm font-medium sm:inline">Call</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message on WhatsApp"
              className="inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-lg bg-forge-600 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700 xs:w-auto xs:px-3"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="hidden xs:inline">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150",
                darkChrome
                  ? "border-white/15 bg-charcoal-900 text-white hover:bg-charcoal-850"
                  : "border-workshop-rule bg-workshop-white text-ink-primary hover:bg-workshop-concrete"
              )}
            >
              {mobileMenuOpen ? (
                <X className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              key="nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-16 z-40 bg-charcoal-950/55 sm:top-[72px] lg:hidden"
              aria-hidden="true"
            />
            <motion.nav
              key="nav-drawer"
              id="mobile-navigation-drawer"
              aria-label="Mobile navigation"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-workshop-rule bg-workshop-white text-ink-primary sm:top-[72px] sm:max-h-[calc(100dvh-4.5rem)] lg:hidden"
            >
              <Container className="py-5">
                <ul className="divide-y divide-workshop-rule-subtle">
                  {siteConfig.navigation.map((item) => {
                    const targetId = item.href.replace("/#", "");
                    const isActive = activeSection === targetId;

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          onClick={(e) =>
                            handleSectionAnchorClick(e, item.href, () =>
                              setMobileMenuOpen(false)
                            )
                          }
                          className={cn(
                            "flex min-h-12 items-center justify-between py-3 text-base font-medium transition-colors duration-150",
                            isActive
                              ? "text-ink-primary"
                              : "text-ink-secondary hover:text-ink-primary"
                          )}
                        >
                          <span>{item.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="h-[2px] w-5 bg-forge-500"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                {/* Direct Service Division Pages inside Mobile Drawer */}
                <div className="mt-4 border-t border-workshop-rule pt-4">
                  <p className="text-xs font-medium text-ink-muted">
                    Dedicated division pages
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {siteConfig.divisions.map((division) => {
                      const path = SERVICE_PAGE_PATHS[division.categoryKey];
                      const active = pathname === path;
                      return (
                        <Link
                          key={division.id}
                          href={path}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors",
                            active
                              ? "border-charcoal-950 bg-charcoal-950 text-white"
                              : "border-workshop-rule bg-workshop-concrete text-ink-primary hover:border-charcoal-950"
                          )}
                        >
                          <span>{division.title}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 space-y-3 border-t border-workshop-rule pt-5">
                  <div className="mx-auto flex max-w-sm flex-col gap-2.5 xs:max-w-none xs:grid xs:grid-cols-2">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forge-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
                    >
                      <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>WhatsApp us</span>
                    </a>
                    <a
                      href={telephoneHref}
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 text-sm font-medium tabular-nums text-ink-primary transition-colors duration-150 hover:bg-workshop-concrete"
                    >
                      <Phone className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                      <span>{telephone}</span>
                    </a>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1 text-sm text-ink-secondary">
                    <a
                      href={emailHref}
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-10 items-center gap-2.5 hover:text-ink-primary"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                      <span className="truncate">{email}</span>
                    </a>
                    <a
                      href={mapsDirectionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-10 items-center gap-2.5 hover:text-ink-primary"
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                      <span>
                        {shortLocation}, {siteConfig.country}
                      </span>
                    </a>
                  </div>
                </div>
              </Container>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
