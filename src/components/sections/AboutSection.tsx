"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Expand, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { LightboxImageItem } from "@/types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

const workshopZones = [
  {
    title: "Material racks and forming rollers",
    detail:
      "Organized metal profile storage racks alongside mechanical roller-forming equipment for structural channels and frames.",
  },
  {
    title: "Sheet metal forming and cutting",
    detail:
      "Industrial press-brake and cutting machinery along the main workshop floor for accurate panel bending.",
  },
  {
    title: "Welding and frame assembly",
    detail:
      "Hands-on welding, grinding, and lorry body or door frame assembly carried out directly by our workshop team.",
  },
] as const;

const workshopLightboxItem: readonly LightboxImageItem[] = [
  {
    id: "about-workshop-photo",
    src: "/images/workshop-interior.png",
    alt: "Interior view of the H.P. Smart Steel Door (Pvt) Ltd. manufacturing workshop showing forming machinery, profile storage racks, frame assemblies, and technicians at work",
    width: 1672,
    height: 941,
    categoryLabel: "Inside our workshop",
    title: "H.P. Smart Steel Door — Main workshop floor",
    summary:
      "Active metal forming, cutting, and assembly operations inside our Kurundugahahetekma, Yakkatuwa manufacturing facility.",
  },
];

/**
 * Bright white editorial About section showcasing the authentic unobstructed
 * Yakkatuwa workshop photograph paired with a calm 3-column workshop ledger.
 */
export function AboutSection() {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  return (
    <section
      id="about"
      className="border-b border-workshop-rule bg-workshop-white py-20 text-ink-primary sm:py-24 lg:py-28"
    >
      <Container>
        {/* Top Editorial Introduction */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow="About us"
              title="In-house metalwork and fabrication in Yakkatuwa"
              theme="light"
            />
          </div>

          <div className="space-y-4 text-base leading-relaxed text-ink-secondary lg:col-span-6 lg:pt-8">
            <p>
              <strong className="font-medium text-ink-primary">
                {siteConfig.companyName}
              </strong>{" "}
              is a Sri Lankan manufacturing workshop operating from
              Kurundugahahetekma, Batapola Road, Yakkatuwa. We focus on three
              core product lines: custom{" "}
              <strong className="font-medium text-ink-primary">
                Steel Lorry Bodies
              </strong>
              , custom{" "}
              <strong className="font-medium text-ink-primary">
                Aluminium Lorry Bodies
              </strong>
              , and framed{" "}
              <strong className="font-medium text-ink-primary">
                Bathroom Doors
              </strong>
              .
            </p>
            <p>
              With our own sheet-metal bending, cutting, and welding equipment on
              the floor, we build directly around your commercial vehicle chassis
              or washroom doorway measurements.
            </p>
          </div>
        </div>

        {/* Unobstructed Authentic Workshop Photograph */}
        <figure className="mt-12 overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-concrete p-2">
          <div className="overflow-hidden rounded-lg bg-charcoal-950">
            <Image
              src="/images/workshop-interior.png"
              alt="Interior view of the H.P. Smart Steel Door (Pvt) Ltd. manufacturing workshop showing steel forming machinery, profile storage racks, frame assemblies, and technicians at work"
              width={1672}
              height={941}
              sizes="(max-width: 1024px) 100vw, 1340px"
              className="block h-auto w-full object-contain"
            />
          </div>

          <figcaption className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-primary">
                Inside our workshop
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                Main fabrication floor · Kurundugahahetekma, Yakkatuwa
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950 hover:bg-workshop-concrete"
            >
              <Expand className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
              <span>View full screen</span>
            </button>
          </figcaption>
        </figure>

        {/* Three-Column Workshop Floor Ledger */}
        <div className="mt-8 grid grid-cols-1 divide-y divide-workshop-rule overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white md:grid-cols-3 md:divide-x md:divide-y-0">
          {workshopZones.map((zone) => (
            <div key={zone.title} className="p-6">
              <h3 className="font-display text-base font-medium text-ink-primary">
                {zone.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {zone.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Brand Identity & Workshop Directions Strip */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-workshop-rule pt-8 sm:flex-row sm:items-center">
          <BrandLogo
            theme="light"
            layout="horizontal"
            size="sm"
            showTagline
            asLink={false}
          />

          <a
            href={siteConfig.contact.mapsDirectionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink-primary"
          >
            <MapPin className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {siteConfig.contact.shortLocation}, {siteConfig.country}
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </Container>

      <ImageLightbox
        items={workshopLightboxItem}
        currentIndex={isLightboxOpen ? 0 : null}
        onClose={() => setIsLightboxOpen(false)}
        onChangeIndex={() => undefined}
      />
    </section>
  );
}
