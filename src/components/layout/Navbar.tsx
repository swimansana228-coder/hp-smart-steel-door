"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Sticky, mobile-first Creative Industrial Luxury header & navigation drawer.
 */
export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll and close on Escape when mobile drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled
          ? "bg-carbon-950/95 backdrop-blur-md border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          : "bg-carbon-950 border-b border-white/[0.08]"
      )}
    >
      {/* Architectural top utility bar (desktop) */}
      <div
        className={cn(
          "hidden lg:block border-b border-white/[0.06] bg-carbon-900/70 transition-all duration-300 overflow-hidden",
          isScrolled ? "max-h-0 opacity-0 border-b-0" : "max-h-10 opacity-100"
        )}
      >
        <Container className="flex h-9 items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-steel-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-steel-200">
              <span className="h-1.5 w-1.5 bg-forge-500" aria-hidden="true" />
              {siteConfig.country} Manufacturing
            </span>
            <span aria-hidden="true" className="text-white/20">
              /
            </span>
            <span>
              Lorry Bodies • Steel Doors • Aluminium • Bathroom Solutions
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-forge-400">
              Direct Line: [Placeholder: Telephone Pending]
            </span>
          </div>
        </Container>
      </div>

      {/* Primary navigation bar */}
      <Container>
        <div className="flex h-20 items-center justify-between gap-4">
          <BrandLogo theme="dark" size="md" priority />

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-display font-medium uppercase tracking-[0.12em] text-steel-300 transition-colors hover:text-white"
                  >
                    <span className="font-mono text-[10px] text-steel-500 transition-colors group-hover:text-forge-400">
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 bottom-0.5 h-[2px] origin-left scale-x-0 bg-forge-500 transition-transform duration-200 group-hover:scale-x-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop CTA & Mobile Drawer Trigger */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <Button href="/#contact" variant="primary" size="sm">
                <span>Enquire Now</span>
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
              className="fixed inset-0 top-20 z-40 bg-black/75 backdrop-blur-sm xl:hidden"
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
              className="fixed inset-x-0 top-20 z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-white/15 bg-carbon-950 bg-architectural-grid-dark xl:hidden"
            >
              <Container className="py-6 sm:py-8">
                <nav aria-label="Mobile navigation">
                  <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    {siteConfig.navigation.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeMobileMenu}
                          className="group flex items-center justify-between py-4 transition-colors hover:text-white"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="font-mono text-xs text-forge-500">
                              {item.index}
                            </span>
                            <span className="font-display text-lg font-semibold uppercase tracking-wide text-steel-100 group-hover:text-white">
                              {item.label}
                            </span>
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 text-steel-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forge-400"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>

                {/* Core Divisions & Mobile CTA */}
                <div className="mt-6 grid gap-6 sm:grid-cols-2 sm:items-end">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-400">
                      Core Manufacturing Divisions
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-steel-300">
                      {siteConfig.divisions.map((division) => (
                        <li key={division.id} className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 bg-forge-500"
                          />
                          <span>{division.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Button
                      href="/#contact"
                      variant="primary"
                      size="lg"
                      onClick={closeMobileMenu}
                      className="w-full"
                    >
                      <span>Request Customer Enquiry</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Container>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
