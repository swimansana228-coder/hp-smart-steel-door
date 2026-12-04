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
 * Privacy-first, click-to-load Google Maps panel for H.P. Smart Steel Door.
 *
 * - Uses the exact company-supplied keyless Google Maps embed URL (`siteConfig.contact.mapsEmbedSrc`).
 * - The iframe does NOT exist in the DOM until the visitor clicks "Load interactive map",
 *   so no request is made to Google prior to visitor interaction.
 * - "Get directions" works at all times without loading the map.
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
    <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-charcoal-950 text-ink-dark-primary sm:mt-16">
      {/* Header Strip */}
      <div className="flex flex-col gap-4 border-b border-white/10 bg-charcoal-900 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2.5 text-xs font-medium text-ink-dark-muted">
            <span aria-hidden="true" className="h-[2px] w-5 bg-forge-500" />
            <span>Factory location</span>
          </div>
          <h3 className="mt-1 truncate font-display text-base font-medium text-ink-dark-primary sm:text-lg">
            {mapDisplayName}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={telephoneHref}
            className="inline-flex min-h-10 items-center gap-2 text-sm tabular-nums text-ink-dark-secondary transition-colors duration-150 hover:text-ink-dark-primary"
          >
            <Phone className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
            <span>{telephone}</span>
          </a>

          <a
            href={emailHref}
            className="inline-flex min-h-10 items-center gap-2 text-sm text-ink-dark-secondary transition-colors duration-150 hover:text-ink-dark-primary"
          >
            <Mail className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
            <span>{email}</span>
          </a>

          {isMapRequested && (
            <button
              type="button"
              onClick={handleHideMap}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-charcoal-950 px-3 text-sm font-medium text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-ink-dark-primary"
            >
              <EyeOff className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Hide map</span>
            </button>
          )}
        </div>
      </div>

      {/* Map Stage */}
      <div className="p-3">
        {isMapRequested ? (
          /* Live Google Maps iframe — created only after clicking "Load interactive map" */
          <div className="relative aspect-[4/3] min-h-[300px] w-full overflow-hidden rounded-lg border border-white/10 bg-charcoal-900 sm:aspect-video sm:min-h-0">
            {!isIframeLoaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-charcoal-900 px-4 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-forge-500" />
                <p className="text-sm text-ink-dark-secondary">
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
          /* Local matte charcoal preview panel — zero network requests to Google until clicked */
          <div className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-lg border border-white/10 bg-charcoal-900 px-5 py-12 text-center sm:aspect-video sm:px-10">
            <div className="mx-auto w-full max-w-xl">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950 text-ink-dark-secondary">
                <MapPin className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              </div>

              <h4 className="mt-5 font-display text-xl font-medium tracking-tight text-ink-dark-primary sm:text-2xl">
                {mapDisplayName}
              </h4>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-dark-secondary sm:text-base">
                {streetAddress}
              </p>

              <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleLoadMap}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forge-600 px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
                >
                  <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>Load interactive map</span>
                </button>

                <a
                  href={mapsDirectionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/20 bg-charcoal-950 px-6 text-sm font-medium text-ink-dark-primary transition-colors duration-150 hover:border-white/35 hover:bg-charcoal-850"
                >
                  <Navigation className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
                  <span>Get directions</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Strip: address, privacy notice, always-available directions */}
      <div className="flex flex-col gap-4 border-t border-white/10 bg-charcoal-900 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <p className="text-sm text-ink-dark-secondary">
            <span className="font-medium text-ink-dark-primary">
              {mapDisplayName}
            </span>
            <span aria-hidden="true" className="mx-2 text-white/25">
              ·
            </span>
            <span>{streetAddress}</span>
          </p>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-dark-muted">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
            <span>
              Privacy notice: Google Maps is not loaded until you click{" "}
              <strong className="font-medium text-ink-dark-secondary">
                Load interactive map
              </strong>
              . Loading it connects your browser to Google Maps, which may
              process data such as your IP address under Google&apos;s{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/30 underline-offset-2 transition-colors duration-150 hover:text-ink-dark-primary"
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
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-medium text-forge-400 transition-colors duration-150 hover:text-white"
        >
          <Navigation className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Get directions</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
