import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { PlaceholderTag } from "@/components/ui/PlaceholderTag";

/**
 * Architectural multi-column Creative Industrial Luxury footer.
 * Uses explicit PlaceholderTag markers for unsupplied company contact details.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const { pendingContactDetails } = siteConfig;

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
              Custom Fabrication & Industrial Engineering
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Built in steel and aluminium for demanding specifications.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Button href="/#contact" variant="primary" size="lg">
              <span>Start an Enquiry</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/#projects" variant="metallic" size="lg">
              <span>View Our Projects</span>
            </Button>
          </div>
        </Container>
      </div>

      {/* Main Architectural Footer Columns */}
      <Container className="py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Official Emblem & Corporate Overview */}
          <div className="lg:col-span-4 lg:pr-6">
            <BrandLogo theme="dark" size="lg" />
            <p className="mt-6 text-sm leading-relaxed text-steel-400">
              {siteConfig.companyName} is a Sri Lankan manufacturing specialist
              delivering custom lorry body manufacturing, precision steel door
              manufacturing, architectural aluminium fabrication, and modern
              bathroom solutions.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 border border-white/10 bg-carbon-900 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-steel-300">
              <span className="h-1.5 w-1.5 bg-forge-500" aria-hidden="true" />
              <span>Manufactured in {siteConfig.country}</span>
            </div>
          </div>

          {/* Column 2: Website Sections */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs uppercase tracking-industrial text-steel-100">
              Navigation
            </h3>
            <ul className="mt-5 space-y-3">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-2 text-sm text-steel-400 transition-colors hover:text-white"
                  >
                    <span className="font-mono text-[11px] text-steel-500 transition-colors group-hover:text-forge-400">
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Manufacturing Divisions */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs uppercase tracking-industrial text-steel-100">
              Core Divisions
            </h3>
            <ul className="mt-5 space-y-3.5">
              {siteConfig.divisions.map((division) => (
                <li key={division.id}>
                  <Link
                    href={division.href}
                    className="group block text-sm text-steel-300 transition-colors hover:text-white"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 bg-forge-500 transition-all group-hover:w-2.5"
                      />
                      {division.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Corporate Contact Details (Explicit Placeholders) */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs uppercase tracking-industrial text-steel-100">
              Contact & Location
            </h3>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <MapPin className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>{pendingContactDetails.address.label}</span>
                </dt>
                <dd className="mt-1.5">
                  <PlaceholderTag
                    text={pendingContactDetails.address.placeholderText}
                  />
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <Phone className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>{pendingContactDetails.phone.label}</span>
                </dt>
                <dd className="mt-1.5">
                  <PlaceholderTag
                    text={pendingContactDetails.phone.placeholderText}
                  />
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <Mail className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>{pendingContactDetails.email.label}</span>
                </dt>
                <dd className="mt-1.5">
                  <PlaceholderTag
                    text={pendingContactDetails.email.placeholderText}
                  />
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-steel-400">
                  <Clock className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
                  <span>{pendingContactDetails.hours.label}</span>
                </dt>
                <dd className="mt-1.5">
                  <PlaceholderTag
                    text={pendingContactDetails.hours.placeholderText}
                  />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>

      {/* Bottom Legal & Back-to-Top Bar */}
      <div className="border-t border-white/[0.08] bg-black/40">
        <Container className="flex flex-col gap-4 py-6 text-xs text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {siteConfig.companyName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-mono uppercase tracking-wider text-steel-400">
              {siteConfig.tagline}
            </span>
            <a
              href="#home"
              className="font-mono uppercase tracking-wider text-steel-300 transition-colors hover:text-forge-400"
            >
              Back to Top &uarr;
            </a>
          </div>
        </Container>
      </div>
    </footer>
  );
}
