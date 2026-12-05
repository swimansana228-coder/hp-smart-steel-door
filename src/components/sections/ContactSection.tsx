"use client";

import { type FormEvent, useEffect, useState } from "react";
import {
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
import { GsapSection } from "@/components/motion/GsapMotion";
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
 * Contact & enquiry section on architectural warm concrete pairing direct
 * WhatsApp/Call actions, verified Yakkatuwa contact ledger, honest ready-to-send
 * enquiry form, and privacy-first keyless Google Maps embed.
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
    <GsapSection
      id="contact"
      className="bg-workshop-concrete py-20 text-ink-primary sm:py-24 lg:py-28"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Official Contact Information */}
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Contact us"
              title="Speak with our workshop team"
              description="Call, message on WhatsApp, email, or visit our workshop at Kurundugahahetekma, Batapola Road, Yakkatuwa to discuss your requirement."
              theme="light"
            />

            {/* Centered Mobile Stacked / Inline Desktop Direct Actions */}
            <div className="mx-auto mt-8 flex w-full max-w-sm flex-col gap-3 sm:mx-0 sm:max-w-none sm:flex-row lg:flex-col xl:flex-row">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-forge-600 px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
              >
                <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>WhatsApp us</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </a>

              <a
                href={telephoneHref}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-charcoal-950 px-5 text-sm font-medium tabular-nums text-white transition-colors duration-150 hover:bg-charcoal-850"
              >
                <Phone className="h-4 w-4 shrink-0 text-ink-dark-muted" strokeWidth={1.5} aria-hidden="true" />
                <span>Call {telephone}</span>
              </a>
            </div>

            {/* Official Contact Ledger */}
            <div
              data-gsap="fade"
              className="mt-8 divide-y divide-workshop-rule overflow-hidden rounded-xl border border-workshop-rule bg-workshop-white"
            >
              {/* Factory & Workshop Address */}
              <div className="flex items-start gap-3.5 p-5">
                <MapPin
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-ink-muted">
                    Workshop address
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-ink-primary">
                    {factoryAddress}
                  </p>
                  <div className="mt-3">
                    <a
                      href={mapsDirectionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950 hover:bg-workshop-concrete"
                    >
                      <Navigation
                        className="h-4 w-4 shrink-0 text-ink-muted"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>Get directions</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Telephone & WhatsApp */}
              <div className="flex items-start gap-3.5 p-5">
                <Phone
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink-muted">
                    Telephone &amp; WhatsApp
                  </p>
                  <a
                    href={telephoneHref}
                    className="mt-0.5 inline-flex min-h-10 items-center font-display text-lg font-medium tabular-nums text-ink-primary transition-colors duration-150 hover:text-forge-600"
                  >
                    {telephone}
                  </a>
                  <div className="flex flex-wrap items-center gap-x-4 text-sm">
                    <a
                      href={telephoneHref}
                      className="inline-flex min-h-10 items-center text-ink-secondary underline decoration-workshop-rule-strong underline-offset-4 transition-colors duration-150 hover:text-ink-primary"
                    >
                      Tap to call
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center font-medium text-forge-600 underline decoration-forge-500/40 underline-offset-4 transition-colors duration-150 hover:text-ink-primary"
                    >
                      Message on WhatsApp
                      <span className="hidden sm:inline">&nbsp;({whatsapp})</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Official Email */}
              <div className="flex items-start gap-3.5 p-5">
                <Mail
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink-muted">Email</p>
                  <a
                    href={emailHref}
                    className="mt-0.5 inline-flex min-h-10 items-center break-all text-base font-medium text-ink-primary transition-colors duration-150 hover:text-forge-600"
                  >
                    {email}
                  </a>
                </div>
              </div>

              {operatingHours && (
                <div className="flex items-start gap-3.5 p-5">
                  <Clock
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-muted"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      Operating hours
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-primary">
                      {operatingHours}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Honest WhatsApp / Email Enquiry Builder */}
          <div className="lg:col-span-7">
            <div
              data-gsap="fade"
              className="rounded-2xl border border-workshop-rule bg-workshop-white p-6 sm:p-8 lg:p-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-workshop-rule pb-5">
                <div>
                  <h3 className="font-display text-2xl font-medium tracking-tight text-ink-primary">
                    Prepare your enquiry
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-secondary">
                    Fill in your details below to prepare a message you can send
                    directly via WhatsApp or email.
                  </p>
                </div>
                <span className="text-xs text-ink-muted">* Required</span>
              </div>

              {/* Honest Prepared-Message Panel */}
              {showPreparedActions && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 rounded-xl border border-forge-500/40 bg-workshop-concrete p-5"
                >
                  <p className="font-display text-base font-medium text-ink-primary">
                    Your enquiry message is ready to send
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    This form prepares your message locally and does not send it
                    automatically. Choose WhatsApp, email, or copy the text
                    below to reach our team:
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <a
                      href={preparedWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forge-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
                    >
                      <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </a>

                    <a
                      href={preparedMailtoHref}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950"
                    >
                      <Mail className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                      <span>Open in email app</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-workshop-rule bg-workshop-white px-4 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:border-workshop-rule-strong hover:text-ink-primary"
                    >
                      {copiedToClipboard ? (
                        <>
                          <Check className="h-4 w-4 text-forge-600" strokeWidth={1.5} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                          <span>Copy text</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Category Selector Chips */}
                <fieldset>
                  <legend className="block text-sm font-medium text-ink-primary">
                    Category required <span className="text-forge-600">*</span>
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
                            "inline-flex min-h-10 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors duration-150",
                            isSelected
                              ? "border-charcoal-950 bg-charcoal-950 text-white"
                              : "border-workshop-rule bg-workshop-concrete text-ink-secondary hover:border-workshop-rule-strong hover:text-ink-primary"
                          )}
                        >
                          {option.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-sm font-medium text-ink-primary"
                    >
                      Your name <span className="text-forge-600">*</span>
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
                      className="mt-2 w-full rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:border-forge-500 focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-sm font-medium text-ink-primary"
                    >
                      Telephone / WhatsApp{" "}
                      <span className="text-forge-600">*</span>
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
                      className="mt-2 w-full rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:border-forge-500 focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-location"
                      className="block text-sm font-medium text-ink-primary"
                    >
                      Town / district{" "}
                      <span className="font-normal text-ink-muted">(optional)</span>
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
                      placeholder="Vehicle or project location"
                      className="mt-2 w-full rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:border-forge-500 focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-sm font-medium text-ink-primary"
                    >
                      Email address{" "}
                      <span className="font-normal text-ink-muted">(optional)</span>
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
                      className="mt-2 w-full rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:border-forge-500 focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-sm font-medium text-ink-primary"
                  >
                    Requirement details <span className="text-forge-600">*</span>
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
                    placeholder="Briefly describe your steel lorry body, aluminium lorry body, or bathroom door requirement..."
                    className="mt-2 w-full resize-y rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:border-forge-500 focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="flex flex-col items-center gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full max-w-sm sm:w-auto sm:max-w-none"
                  >
                    <span>Prepare enquiry</span>
                    <Send className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </Button>

                  <p className="text-center text-xs text-ink-muted sm:text-right">
                    Prepares your message for WhatsApp or email dispatch.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Full-Width Matte Charcoal Click-to-Load Google Maps Panel */}
        <InteractiveWorkshopMap />
      </Container>
    </GsapSection>
  );
}
