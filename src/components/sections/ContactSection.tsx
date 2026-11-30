"use client";

import { type FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { ServiceCategoryKey } from "@/types";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { InteractiveWorkshopMap } from "@/components/sections/InteractiveWorkshopMap";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/Button";
import { SELECT_ENQUIRY_SERVICE_EVENT } from "@/lib/events";
import { cn } from "@/lib/utils";

type ServiceSelectOption = ServiceCategoryKey | "general";

interface EnquiryFormState {
  name: string;
  phone: string;
  email: string;
  service: ServiceSelectOption;
  location: string;
  message: string;
}

/**
 * Dynamically generated from `siteConfig.divisions` so adding new categories in
 * `src/config/categories.ts` automatically adds corresponding 1-tap chips here.
 */
const serviceOptions: readonly {
  readonly value: ServiceSelectOption;
  readonly shortLabel: string;
  readonly label: string;
}[] = [
  ...siteConfig.divisions.map((division) => ({
    value: division.categoryKey,
    shortLabel: division.shortLabel,
    label: division.title,
  })),
  {
    value: "general",
    shortLabel: "Multiple / General",
    label: "Multiple Categories / General Enquiry",
  },
];

const initialFormState: EnquiryFormState = {
  name: "",
  phone: "",
  email: "",
  service: siteConfig.divisions[0]?.categoryKey ?? "steel-lorry-bodies",
  location: "",
  message: "",
};

function formatEnquiryPlainText(form: EnquiryFormState): string {
  const selectedLabel =
    serviceOptions.find((o) => o.value === form.service)?.label ?? form.service;

  return [
    `Hello ${siteConfig.companyName},`,
    "",
    `Name: ${form.name}`,
    `Phone / WhatsApp: ${form.phone}`,
    form.email ? `Email: ${form.email}` : null,
    `Category: ${selectedLabel}`,
    form.location ? `Location: ${form.location}` : null,
    "",
    "Requirement Details:",
    form.message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

/**
 * Official customer-facing Contact & Enquiry section with tactile 1-tap Category Chips,
 * verified physical workshop location & Google Maps Get Directions button,
 * clickable phone/WhatsApp/email, and honest form handling.
 */
export function ContactSection() {
  const [form, setForm] = useState<EnquiryFormState>(initialFormState);
  const [showPreparedActions, setShowPreparedActions] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);

  useEffect(() => {
    const handleServiceSelect = (event: Event) => {
      const customEvent = event as CustomEvent<ServiceCategoryKey>;
      if (customEvent.detail) {
        setForm((prev) => ({ ...prev, service: customEvent.detail }));
        setShowPreparedActions(false);
      }
    };

    window.addEventListener(SELECT_ENQUIRY_SERVICE_EVENT, handleServiceSelect);
    return () => {
      window.removeEventListener(
        SELECT_ENQUIRY_SERVICE_EVENT,
        handleServiceSelect
      );
    };
  }, []);

  const {
    telephone,
    telephoneHref,
    whatsapp,
    whatsappHref,
    email,
    emailHref,
    factoryAddress,
    mapsDirectionsHref,
    operatingHours,
    isFormBackendActive,
  } = siteConfig.contact;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCopiedToClipboard(false);

    if (!isFormBackendActive) {
      setShowPreparedActions(true);
    }
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(formatEnquiryPlainText(form));
      setCopiedToClipboard(true);
      window.setTimeout(() => setCopiedToClipboard(false), 3000);
    } catch {
      setCopiedToClipboard(false);
    }
  };

  const selectedServiceLabel =
    serviceOptions.find((o) => o.value === form.service)?.label ?? form.service;
  const preparedPlainText = formatEnquiryPlainText(form);
  const preparedWhatsAppHref = `https://wa.me/94770730877?text=${encodeURIComponent(
    preparedPlainText
  )}`;
  const preparedMailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    `Website Enquiry — ${selectedServiceLabel} (${form.name || "Customer"})`
  )}&body=${encodeURIComponent(preparedPlainText)}`;

  return (
    <section
      id="contact"
      className="relative bg-white bg-architectural-grid-light py-20 text-carbon-950 sm:py-28 lg:py-32"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Official Contact Information, WhatsApp & Google Maps Directions */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <Reveal>
              <SectionHeader
                index="05"
                eyebrow="Contact Us"
                title="Speak With H.P. Smart Steel Door."
                description="Reach us directly by phone, WhatsApp, or email, or visit our workshop at Kurundugahahetekma, Batapola Road, Yakkatuwa to discuss your steel lorry body, aluminium lorry body, bathroom door, or room door & window requirement."
                theme="light"
              />

              {/* Direct Call & Pre-Filled WhatsApp Action Buttons */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2.5 rounded-sm border border-forge-400/50 bg-forge-500 px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white shadow-forge-accent transition-colors hover:bg-forge-400"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={telephoneHref}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2.5 rounded-sm border border-carbon-950 bg-carbon-950 px-5 py-3 font-display text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-carbon-850"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 text-forge-400"
                    aria-hidden="true"
                  />
                  <span>Call {telephone}</span>
                </a>
              </div>

              {/* Official Contact Ledger */}
              <div className="mt-8 divide-y divide-carbon-950/12 overflow-hidden rounded-md border border-carbon-950/12">
                {/* Factory & Workshop Address + Google Maps Get Directions Button */}
                <div className="flex items-start gap-4 bg-steel-50/90 p-5 sm:p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-carbon-950/12 bg-white text-forge-600">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-600">
                      Official Location &amp; Directions
                    </p>
                    <p className="mt-1.5 font-display text-sm font-bold leading-relaxed text-carbon-950">
                      {factoryAddress}
                    </p>
                    <div className="mt-4">
                      <a
                        href={mapsDirectionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-carbon-950 bg-white px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-carbon-950 shadow-sm transition-colors hover:border-forge-500 hover:bg-forge-500 hover:text-white sm:w-auto"
                      >
                        <Navigation
                          className="h-3.5 w-3.5 shrink-0 text-forge-500 transition-colors group-hover:text-white"
                          aria-hidden="true"
                        />
                        <span>Get Directions</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Official Telephone */}
                <div className="flex items-start gap-4 bg-white p-5 sm:p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-carbon-950/12 bg-steel-50 text-forge-600">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-600">
                      Telephone &amp; WhatsApp
                    </p>
                    <a
                      href={telephoneHref}
                      className="inline-flex min-h-11 items-center font-display text-lg font-bold tracking-tight text-carbon-950 transition-colors hover:text-forge-600"
                    >
                      {telephone}
                    </a>
                    <div className="flex flex-wrap items-center gap-x-3 text-xs">
                      <a
                        href={telephoneHref}
                        className="inline-flex min-h-10 items-center font-mono uppercase tracking-wider text-steel-600 underline decoration-carbon-950/25 underline-offset-4 hover:text-forge-600"
                      >
                        Tap to Call
                      </a>
                      <span aria-hidden="true" className="text-steel-300">
                        •
                      </span>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center font-mono uppercase tracking-wider text-forge-600 underline decoration-forge-500/40 underline-offset-4 hover:text-carbon-950"
                      >
                        Message on WhatsApp<span className="hidden sm:inline">&nbsp;({whatsapp})</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Official Email */}
                <div className="flex items-start gap-4 bg-steel-50/90 p-5 sm:p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-carbon-950/12 bg-white text-forge-600">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-600">
                      Official Email
                    </p>
                    <a
                      href={emailHref}
                      className="flex min-h-10 items-center break-all font-display text-base font-bold text-carbon-950 transition-colors hover:text-forge-600"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                {operatingHours && (
                  <div className="flex items-start gap-4 bg-white p-5 sm:p-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-carbon-950/12 bg-steel-50 text-forge-600">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-600">
                        Operating Hours
                      </p>
                      <p className="mt-1 font-display text-sm font-semibold text-carbon-950">
                        {operatingHours}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>

          {/* Right Column: Deep Charcoal Architectural Enquiry Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="relative overflow-hidden rounded-md border border-carbon-950 bg-carbon-950 p-6 text-steel-50 shadow-industrial-card sm:p-10 lg:p-12">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-forge-500"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-6">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-industrial text-forge-400">
                      Customer Enquiry Form
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-white">
                      Prepare Your Project Enquiry
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-steel-300">
                    * Required fields
                  </span>
                </div>

                {/* Honest Status Panel — Never Claims Automatic Backend Delivery */}
                {showPreparedActions && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="mt-6 rounded-sm border border-forge-500/50 bg-forge-500/10 p-4 text-steel-100 sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-forge-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-sm font-bold uppercase tracking-wide text-white">
                          Automated Form Delivery Not Enabled — Send Directly Below
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-steel-200 sm:text-sm">
                          Server-side form submission is not yet connected, so
                          your message has <strong>not</strong> been delivered
                          automatically. Choose an option below to send your
                          prepared enquiry directly via WhatsApp or Email:
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                          <a
                            href={preparedWhatsAppHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-forge-500 px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-forge-400"
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Send via WhatsApp</span>
                          </a>

                          <a
                            href={preparedMailtoHref}
                            className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-white/20 bg-carbon-900 px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-steel-100 transition-colors hover:border-forge-400 hover:text-white"
                          >
                            <Mail
                              className="h-4 w-4 text-forge-400"
                              aria-hidden="true"
                            />
                            <span>Open in Email App</span>
                          </a>

                          <button
                            type="button"
                            onClick={handleCopyDraft}
                            className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-white/15 bg-carbon-950 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-steel-200 transition-colors hover:border-white/35 hover:text-white"
                          >
                            {copiedToClipboard ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5 text-forge-400"
                                  aria-hidden="true"
                                />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copy Text</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  {/* Tactile 1-Tap Official Category Selector Chips */}
                  <fieldset>
                    <legend className="block font-mono text-[11px] uppercase tracking-wider text-steel-200">
                      Category Required <span className="text-forge-400">*</span>
                    </legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {serviceOptions.map((option) => {
                        const isSelected = form.service === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setShowPreparedActions(false);
                              setForm((prev) => ({
                                ...prev,
                                service: option.value,
                              }));
                            }}
                            className={cn(
                              "inline-flex min-h-10 items-center gap-2 rounded-sm border px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-wider transition-all",
                              isSelected
                                ? "border-forge-500 bg-forge-500 text-white shadow-sm"
                                : "border-white/15 bg-carbon-900 text-steel-300 hover:border-white/30 hover:text-white"
                            )}
                          >
                            <span>{option.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="block font-mono text-[11px] uppercase tracking-wider text-steel-200"
                      >
                        Your Name <span className="text-forge-400">*</span>
                      </label>
                      <input
                        id="enquiry-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => {
                          setShowPreparedActions(false);
                          setForm((prev) => ({ ...prev, name: e.target.value }));
                        }}
                        placeholder="Full name or company"
                        className="mt-2 w-full rounded-sm border border-white/15 bg-carbon-900 px-4 py-3 text-base text-white sm:text-sm placeholder:text-steel-400/70 transition-colors focus:border-forge-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-phone"
                        className="block font-mono text-[11px] uppercase tracking-wider text-steel-200"
                      >
                        Telephone / WhatsApp{" "}
                        <span className="text-forge-400">*</span>
                      </label>
                      <input
                        id="enquiry-phone"
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => {
                          setShowPreparedActions(false);
                          setForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }));
                        }}
                        placeholder="Preferred callback number"
                        className="mt-2 w-full rounded-sm border border-white/15 bg-carbon-900 px-4 py-3 text-base text-white sm:text-sm placeholder:text-steel-400/70 transition-colors focus:border-forge-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-location"
                        className="block font-mono text-[11px] uppercase tracking-wider text-steel-200"
                      >
                        Town / District{" "}
                        <span className="text-steel-400">(Optional)</span>
                      </label>
                      <input
                        id="enquiry-location"
                        name="location"
                        type="text"
                        value={form.location}
                        onChange={(e) => {
                          setShowPreparedActions(false);
                          setForm((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }));
                        }}
                        placeholder="Project or vehicle location"
                        className="mt-2 w-full rounded-sm border border-white/15 bg-carbon-900 px-4 py-3 text-base text-white sm:text-sm placeholder:text-steel-400/70 transition-colors focus:border-forge-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block font-mono text-[11px] uppercase tracking-wider text-steel-200"
                      >
                        Email Address{" "}
                        <span className="text-steel-400">(Optional)</span>
                      </label>
                      <input
                        id="enquiry-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => {
                          setShowPreparedActions(false);
                          setForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }));
                        }}
                        placeholder="Optional email for quotations"
                        className="mt-2 w-full rounded-sm border border-white/15 bg-carbon-900 px-4 py-3 text-base text-white sm:text-sm placeholder:text-steel-400/70 transition-colors focus:border-forge-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="block font-mono text-[11px] uppercase tracking-wider text-steel-200"
                    >
                      Requirement Details{" "}
                      <span className="text-forge-400">*</span>
                    </label>
                    <textarea
                      id="enquiry-message"
                      name="message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => {
                        setShowPreparedActions(false);
                        setForm((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }));
                      }}
                      placeholder="Briefly describe your steel lorry body, aluminium lorry body, bathroom door, or room door & window requirement..."
                      className="mt-2 w-full resize-y rounded-sm border border-white/15 bg-carbon-900 px-4 py-3 text-base text-white sm:text-sm placeholder:text-steel-400/70 transition-colors focus:border-forge-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      <span>Continue Enquiry</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </Button>

                    <p className="font-mono text-[11px] text-steel-400">
                      Prepares your details for direct WhatsApp or Email
                      dispatch.
                    </p>
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Full-Width Click-to-Load Interactive Google Map Showcase */}
        <Reveal delay={0.12}>
          <InteractiveWorkshopMap />
        </Reveal>
      </Container>
    </section>
  );
}
