"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
} from "@/lib/motion/gsapConfig";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { SERVICE_PAGE_PATHS } from "@/lib/seo/structuredData";

/**
 * Refined corporate near-black footer featuring consultation bar, structured
 * navigation, official Facebook link, verified contact ledger, and a subtle
 * monumental architectural wordmark anchored cleanly along the bottom edge.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  const {
    telephone,
    telephoneHref,
    whatsappHref,
    email,
    emailHref,
    factoryAddress,
    mapsDirectionsHref,
    facebookHref,
    operatingHours,
  } = siteConfig.contact;

  useEffect(() => {
    const footer = footerRef.current;
    const wordmark = wordmarkRef.current;
    if (!footer || !wordmark) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add(MEDIA_QUERIES.desktopMotion, () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          wordmark,
          { y: 24, opacity: 0.45 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: wordmark,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.4,
            },
          }
        );
      }, footer);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="overflow-hidden border-t border-white/10 bg-charcoal-950 text-ink-dark-secondary"
    >
      {/* Pre-Footer Consultation Band */}
      <div className="border-b border-white/10 bg-charcoal-900">
        <Container className="flex flex-col gap-6 py-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary">
              <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
              <span>Workshop enquiries</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-medium leading-snug tracking-tight text-white sm:text-3xl">
              Discuss your lorry body or bathroom door build directly with our team
            </h2>
          </div>

          <div className="mx-auto flex w-full max-w-sm flex-col gap-3 sm:mx-0 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forge-600 px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>WhatsApp us</span>
            </a>
            <Button
              href="/#contact"
              variant="metallic"
              size="lg"
              className="w-full sm:w-auto"
            >
              <span>Enquiry form</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </div>

      {/* Main Footer Columns */}
      <Container className="py-14 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-y-12 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Official Emblem & Corporate Overview */}
          <div className="col-span-2 lg:col-span-4 lg:pr-6">
            <BrandLogo theme="dark" size="md" showTagline />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-dark-secondary">
              {siteConfig.companyName} manufactures custom steel lorry bodies,
              aluminium lorry bodies, and framed bathroom doors in Kurundugahahetekma,
              Yakkatuwa.
            </p>
            {facebookHref && (
              <div className="mt-5">
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-charcoal-900 px-3.5 text-sm font-medium text-ink-dark-primary transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850"
                >
                  <Globe className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
                  <span>Official Facebook page</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {/* Column 2: Navigation */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-sm font-medium text-white">Navigation</h3>
            <ul className="mt-4 space-y-1">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleSectionAnchorClick(e, item.href)}
                    className="inline-flex min-h-10 items-center text-sm text-ink-dark-secondary transition-colors duration-150 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Official Categories (Dedicated SEO Service Pages) */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-sm font-medium text-white">Services</h3>
            <ul className="mt-4 space-y-1">
              {siteConfig.divisions.map((division) => (
                <li key={division.id}>
                  <Link
                    href={SERVICE_PAGE_PATHS[division.categoryKey]}
                    className="inline-flex min-h-10 items-center text-sm text-ink-dark-secondary transition-colors duration-150 hover:text-white"
                  >
                    {division.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Verified Contact Details */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="text-sm font-medium text-white">Contact</h3>

            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="flex items-center gap-2 text-xs font-medium text-ink-dark-muted">
                  <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>Workshop address</span>
                </dt>
                <dd className="mt-1.5 leading-relaxed text-ink-dark-secondary">
                  <p>{factoryAddress}</p>
                  <a
                    href={mapsDirectionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-forge-400 transition-colors duration-150 hover:text-white"
                  >
                    <Navigation className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Get directions</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium text-ink-dark-muted">
                  <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>Telephone &amp; WhatsApp</span>
                </dt>
                <dd className="mt-1 flex flex-col items-start">
                  <a
                    href={telephoneHref}
                    className="inline-flex min-h-10 items-center font-medium tabular-nums text-white transition-colors duration-150 hover:text-forge-400"
                  >
                    {telephone}
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 text-sm text-ink-dark-secondary transition-colors duration-150 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium text-ink-dark-muted">
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={emailHref}
                    className="inline-flex min-h-10 items-center break-all text-ink-dark-secondary transition-colors duration-150 hover:text-white"
                  >
                    {email}
                  </a>
                </dd>
              </div>

              {operatingHours && (
                <div>
                  <dt className="flex items-center gap-2 text-xs font-medium text-ink-dark-muted">
                    <Clock className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Hours</span>
                  </dt>
                  <dd className="mt-1 text-ink-dark-secondary">{operatingHours}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </Container>

      {/* Bottom Legal & Back-to-Top Row */}
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-xs text-ink-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {siteConfig.companyName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="text-ink-dark-secondary">{siteConfig.tagline}</span>
            <a
              href="#home"
              onClick={(e) => handleSectionAnchorClick(e, "/#home")}
              className="inline-flex min-h-10 items-center gap-1.5 text-ink-dark-secondary transition-colors duration-150 hover:text-white"
            >
              <span>Back to top</span>
              <ArrowUp className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </Container>
      </div>

      {/* Monumental Architectural Wordmark Band (GetLayers-inspired footer anchor) */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        className="pointer-events-none select-none border-t border-white/[0.06] bg-[#060709] pt-4 pb-2"
      >
        <Container className="overflow-hidden">
          <p className="whitespace-nowrap text-center font-display text-[clamp(2.2rem,9.2vw,8.5rem)] font-semibold leading-[0.86] tracking-[-0.04em] text-white/[0.07]">
            SMART STEEL DOOR
          </p>
        </Container>
      </div>
    </footer>
  );
}
