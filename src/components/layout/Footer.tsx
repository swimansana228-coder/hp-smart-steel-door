"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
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
import { handleSectionAnchorClick } from "@/lib/navigation";

/**
 * Customer-facing Creative Industrial Luxury footer displaying verified official
 * H.P. Smart Steel Door (Pvt) Ltd. address, clickable phone, WhatsApp, email, and Maps directions.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const {
    telephone,
    telephoneHref,
    whatsappHref,
    email,
    emailHref,
    factoryAddress,
    shortLocation,
    mapsDirectionsHref,
    operatingHours,
  } = siteConfig.contact;

  return (
    <footer className="relative border-t border-white/10 bg-carbon-950 text-steel-300">
      {/* Precision industrial accent hairline */}
      <div aria-hidden="true" className="flex h-[2px] w-full bg-white/[0.06]">
        <div className="h-full w-32 sm:w-56 bg-forge-500" />
      </div>

      {/* Editorial Pre-Footer Consultation Band */}
      <div className="border-b border-white/[0.08] bg-carbon-900/50">
        <Container className="flex flex-col gap-6 py-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-industrial text-forge-400">
              Custom Manufacturing &amp; Fabrication
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Practical steel and aluminium builds tailored to your requirement.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-forge-400/50 bg-forge-500 px-6 sm:px-7 py-3.5 font-display text-xs sm:text-sm font-semibold uppercase tracking-wider text-white shadow-forge-accent transition-all duration-200 hover:bg-forge-400"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </a>
            <Button href="/#contact" variant="metallic" size="lg">
              <span>Enquiry Form</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </div>

      {/* Main Architectural Footer Columns */}
      <Container className="py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-y-12 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Official Emblem & Corporate Overview */}
          <div className="col-span-2 md:col-span-1 lg:col-span-4 lg:pr-6">
            <BrandLogo theme="dark" size="lg" />
            <p className="mt-6 text-sm leading-relaxed text-steel-300">
              {siteConfig.companyName} manufactures custom steel lorry bodies,
              custom aluminium lorry bodies, framed bathroom doors, and custom
              room doors &amp; windows built for practical everyday performance.
            </p>
            <a
              href={mapsDirectionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-10 items-center gap-2 border border-white/10 bg-carbon-900 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-steel-200 transition-colors hover:border-forge-500 hover:text-white"
            >
              <span className="h-1.5 w-1.5 bg-forge-500" aria-hidden="true" />
              <span>
                {shortLocation}, {siteConfig.country}
              </span>
            </a>
          </div>

          {/* Column 2: Website Sections */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-mono text-xs uppercase tracking-industrial text-steel-100">
              Navigation
            </h3>
            <ul className="mt-3 space-y-0.5">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleSectionAnchorClick(e, item.href)}
                    className="group inline-flex min-h-10 items-center gap-2 text-sm text-steel-300 transition-colors hover:text-white"
                  >
                    <span className="font-mono text-[11px] text-steel-400 transition-colors group-hover:text-forge-400">
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Manufacturing Divisions */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="font-mono text-xs uppercase tracking-industrial text-steel-100">
              Our Services
            </h3>
            <ul className="mt-3 space-y-0.5">
              {siteConfig.divisions.map((division) => (
                <li key={division.id}>
                  <Link
                    href={division.href}
                    onClick={(e) => handleSectionAnchorClick(e, division.href)}
                    className="group flex min-h-10 items-center text-sm text-steel-200 transition-colors hover:text-white"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 bg-forge-500 transition-all group-hover:w-2.5"
                      />
                      {division.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Official Contact Details */}
          <div className="col-span-2 md:col-span-1 lg:col-span-3">
            <h3 className="font-mono text-xs uppercase tracking-industrial text-steel-100">
              Contact Us
            </h3>

            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <MapPin className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>Address</span>
                </dt>
                <dd className="mt-1.5 leading-relaxed text-steel-200">
                  <p>{factoryAddress}</p>
                  <a
                    href={mapsDirectionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-forge-400 transition-colors hover:text-forge-300"
                  >
                    <Navigation className="h-3 w-3" aria-hidden="true" />
                    <span>Get Directions on Google Maps</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <Phone className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>Telephone &amp; WhatsApp</span>
                </dt>
                <dd className="flex flex-col items-start">
                  <a
                    href={telephoneHref}
                    className="inline-flex min-h-10 items-center font-medium text-white transition-colors hover:text-forge-400"
                  >
                    {telephone}
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-steel-300 transition-colors hover:text-forge-400"
                  >
                    <MessageCircle className="h-3 w-3 text-forge-500" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <Mail className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd>
                  <a
                    href={emailHref}
                    className="inline-flex min-h-10 items-center break-all text-steel-200 transition-colors hover:text-forge-400"
                  >
                    {email}
                  </a>
                </dd>
              </div>

              {operatingHours && (
                <div>
                  <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                    <Clock className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                    <span>Hours</span>
                  </dt>
                  <dd className="mt-1 text-steel-200">{operatingHours}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </Container>

      {/* Bottom Legal & Back-to-Top Bar */}
      <div className="border-t border-white/[0.08] bg-black/40">
        <Container className="flex flex-col gap-4 py-6 text-xs text-steel-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {siteConfig.companyName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span className="font-mono uppercase tracking-wider text-steel-300">
              {siteConfig.tagline}
            </span>
            <a
              href="#home"
              onClick={(e) => handleSectionAnchorClick(e, "/#home")}
              className="inline-flex min-h-10 items-center font-mono uppercase tracking-wider text-steel-200 transition-colors hover:text-forge-400"
            >
              Back to Top &uarr;
            </a>
          </div>
        </Container>
      </div>
    </footer>
  );
}
