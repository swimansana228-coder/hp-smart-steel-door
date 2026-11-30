"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  EyeOff,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Shield,
} from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Privacy-first, click-to-load Google Maps section for H.P. Smart Steel Door.
 *
 * - Uses the company's official keyless Google Maps embed URL (`siteConfig.contact.mapsEmbedSrc`).
 * - The iframe does NOT exist in the DOM until the visitor clicks "Load Interactive Map",
 *   so no request is made to Google before that interaction.
 * - "Get Directions" works at all times without loading the map.
 */
export function InteractiveWorkshopMap() {
  const [isMapRequested, setIsMapRequested] = useState(false);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  const {
    mapDisplayName,
    streetAddress,
    mapsEmbedSrc,
    mapsDirectionsHref,
    telephone,
    telephoneHref,
    email,
    emailHref,
  } = siteConfig.contact;

  const handleLoadMap = () => {
    setIsIframeLoaded(false);
    setIsMapRequested(true);
  };

  const handleHideMap = () => {
    setIsMapRequested(false);
    setIsIframeLoaded(false);
  };

  return (
    <div className="mt-12 overflow-hidden rounded-xl border border-white/10 bg-carbon-950 text-steel-50 shadow-industrial-card sm:mt-16">
      {/* Header Strip: company name, phone, email */}
      <div className="relative flex flex-col gap-3 border-b border-white/10 bg-gradient-to-r from-carbon-900 via-carbon-950 to-carbon-900 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-forge-600 via-forge-500 to-steel-300/40"
        />

        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-forge-500/40 bg-forge-500/15 text-forge-400">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-industrial text-forge-400">
              Official Factory Location
            </p>
            <h3 className="truncate font-display text-sm font-bold tracking-wide text-white sm:text-base">
              {mapDisplayName}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4">
          <a
            href={telephoneHref}
            className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] text-steel-200 transition-colors hover:text-forge-400"
          >
            <Phone className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
            <span>{telephone}</span>
          </a>
          <span aria-hidden="true" className="hidden text-white/20 sm:inline">
            |
          </span>
          <a
            href={emailHref}
            className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] text-steel-200 transition-colors hover:text-forge-400"
          >
            <Mail className="h-3.5 w-3.5 text-forge-500" aria-hidden="true" />
            <span>{email}</span>
          </a>

          {isMapRequested && (
            <button
              type="button"
              onClick={handleHideMap}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-carbon-900 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-steel-200 transition-colors hover:border-forge-400 hover:text-white"
            >
              <EyeOff className="h-3 w-3 text-forge-400" aria-hidden="true" />
              <span>Hide Map</span>
            </button>
          )}
        </div>
      </div>

      {/* Map Stage */}
      <div className="p-2 sm:p-3">
        {isMapRequested ? (
          /* Live map — iframe only exists in the DOM after visitor clicks "Load Interactive Map" */
          <div className="relative aspect-[4/3] min-h-[300px] w-full overflow-hidden rounded-lg border border-steel-300/20 bg-carbon-900 sm:aspect-video sm:min-h-0">
            {!isIframeLoaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-carbon-950 bg-architectural-grid-dark px-4 text-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-forge-500" />
                <p className="font-mono text-xs uppercase tracking-industrial text-steel-300">
                  Loading Google Map&hellip;
                </p>
              </div>
            )}

            <iframe
              src={mapsEmbedSrc}
              title="Google Maps location of Smart Steel Door (Pvt) Ltd"
              width="100%"
              height="100%"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setIsIframeLoaded(true)}
              style={{ border: 0 }}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        ) : (
          /* Branded placeholder — rendered locally, zero requests to Google */
          <div className="group/map relative flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-steel-300/20 bg-carbon-950 px-5 py-10 text-center xs:aspect-[4/3] sm:aspect-video sm:px-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-architectural-grid-dark opacity-90"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 520"
              preserveAspectRatio="xMidYMid slice"
              className="pointer-events-none absolute inset-0 h-full w-full text-steel-300 opacity-30 transition-transform duration-700 ease-out group-hover/map:scale-[1.02]"
              fill="none"
            >
              <path
                d="M-60 410 C 190 365, 390 295, 600 260 C 815 225, 985 160, 1260 95"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="2.2"
              />
              <path
                d="M-60 418 C 190 373, 390 303, 600 268 C 815 233, 985 168, 1260 103"
                stroke="#EA580C"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="8 6"
              />
              <path
                d="M180 -30 C 310 120, 460 195, 600 260 C 735 322, 860 415, 995 555"
                stroke="currentColor"
                strokeOpacity="0.32"
                strokeWidth="1.8"
              />
              <path d="M420 -20 L 340 540" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
              <path d="M845 -20 L 760 540" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
              <path d="M-40 155 Q 560 185 1240 245" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
              <circle cx="600" cy="260" r="68" stroke="#EA580C" strokeOpacity="0.28" strokeWidth="1.2" />
              <circle
                cx="600"
                cy="260"
                r="138"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1"
                strokeDasharray="5 5"
              />
              <circle cx="600" cy="260" r="215" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
            </svg>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(234,88,12,0.16),transparent_62%)]"
            />

            {/* Metallic corner reticles */}
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 hidden h-5 w-5 border-l-2 border-t-2 border-steel-400/45 sm:block" />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 hidden h-5 w-5 border-r-2 border-t-2 border-steel-400/45 sm:block" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 hidden h-5 w-5 border-b-2 border-l-2 border-steel-400/45 sm:block" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 hidden h-5 w-5 border-b-2 border-r-2 border-steel-400/45 sm:block" />

            {/* Branded preview card */}
            <div className="relative z-10 mx-auto w-full max-w-2xl rounded-xl border border-white/15 bg-carbon-900/90 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-forge-400/50 bg-forge-500/15 text-forge-400 shadow-[0_0_28px_rgba(234,88,12,0.3)] transition-transform duration-300 group-hover/map:scale-105">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </div>

              <h4 className="mt-4 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {mapDisplayName}
              </h4>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-steel-200 sm:text-base">
                {streetAddress}
              </p>

              <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleLoadMap}
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-forge-400/60 bg-forge-500 px-6 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-forge-accent transition-all duration-200 hover:-translate-y-0.5 hover:bg-forge-400 sm:text-sm"
                >
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Load Interactive Map</span>
                </button>

                <a
                  href={mapsDirectionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/dir inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-steel-300/35 bg-carbon-950 px-6 py-3 font-display text-xs font-semibold uppercase tracking-wider text-steel-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-forge-400 hover:text-white sm:text-sm"
                >
                  <Navigation
                    className="h-4 w-4 shrink-0 text-forge-400 transition-transform duration-200 group-hover/dir:-translate-y-0.5 group-hover/dir:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>Get Directions</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Strip: address, privacy notice, directions (always available) */}
      <div className="flex flex-col gap-3 border-t border-white/10 bg-carbon-900/90 px-5 py-4 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs text-steel-300">
            <span className="font-semibold text-white">{mapDisplayName}</span>
            <span aria-hidden="true" className="mx-1.5 text-white/25">
              •
            </span>
            <span>{streetAddress}</span>
          </p>
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-steel-400">
            <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel-300" aria-hidden="true" />
            <span>
              Privacy notice: the map is not loaded until you click{" "}
              <strong className="font-medium text-steel-200">Load Interactive Map</strong>.
              Loading it connects your browser to Google Maps, and Google may
              process data such as your IP address under its{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-steel-500 underline-offset-2 transition-colors hover:text-forge-400"
              >
                privacy policy
              </a>
              .
            </span>
          </p>
        </div>

        <a
          href={mapsDirectionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wider text-forge-400 transition-colors hover:text-forge-300"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Get Directions</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
