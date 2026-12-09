"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { ServiceCategoryKey } from "@/types";
import type { EnquirySubmissionResponse } from "@/lib/enquiries/types";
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
  /** Invisible honeypot field for automated spam filtering. */
  website: string;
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

function createInitialFormState(
  defaultService?: ServiceCategoryKey
): EnquiryFormState {
  return {
    name: "",
    phone: "",
    email: "",
    service:
      defaultService ??
      siteConfig.divisions[0]?.categoryKey ??
      "steel-lorry-bodies",
    location: "",
    message: "",
    website: "",
  };
}

function formatWhatsAppFollowUp(
  form: EnquiryFormState,
  referenceCode?: string
): string {
  const selectedLabel =
    serviceOptions.find((o) => o.value === form.service)?.label ?? form.service;

  return [
    `Hello ${siteConfig.companyName},`,
    referenceCode ? `Website Enquiry Ref: ${referenceCode}` : null,
    "",
    `Name: ${form.name}`,
    `Phone / WhatsApp: ${form.phone}`,
    `Category: ${selectedLabel}`,
    form.location ? `Location: ${form.location}` : null,
    "",
    "Requirement Details:",
    form.message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

interface ContactSectionProps {
  /** Pre-selects a division when embedded on dedicated service pages. */
  readonly defaultService?: ServiceCategoryKey;
  /** Optional override for the section heading on dedicated service pages. */
  readonly heading?: string;
  /** Optional hide-map toggle when embedded as a compact service enquiry band. */
  readonly hideMap?: boolean;
}

/**
 * Contact & live enquiry section pairing direct WhatsApp/Call actions,
 * verified Yakkatuwa contact details, a real server-validated enquiry backend
 * (`POST /api/enquiries`), and the click-to-load Google Maps embed.
 */
export function ContactSection({
  defaultService,
  heading = "Speak with our workshop team",
  hideMap = false,
}: ContactSectionProps = {}) {
  const pathname = usePathname();
  const [form, setForm] = useState<EnquiryFormState>(() =>
    createInitialFormState(defaultService)
  );
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<string, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [duplicateRef, setDuplicateRef] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    readonly referenceCode: string;
    readonly emailNotified: boolean;
    readonly snapshot: EnquiryFormState;
  } | null>(null);

  const receiptRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (submittedReceipt) receiptRef.current?.focus();
  }, [submittedReceipt]);

  const formStartedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    const handleServiceSelect = (event: Event) => {
      const customEvent = event as CustomEvent<ServiceCategoryKey>;
      if (customEvent.detail) {
        setForm((prev) => ({ ...prev, service: customEvent.detail }));
        setSubmitError(null);
        setDuplicateRef(null);
        setSubmittedReceipt(null);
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
  } = siteConfig.contact;

  const updateField = <K extends keyof EnquiryFormState>(
    key: K,
    value: EnquiryFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
    if (duplicateRef) setDuplicateRef(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    // Fast client-side check before hitting the API (server enforces all rules independently)
    const localErrors: Partial<Record<string, string>> = {};
    if (form.name.trim().length < 2) {
      localErrors.name = "Please enter your name or company name.";
    }
    if (form.phone.replace(/\D/g, "").length < 7) {
      localErrors.phone = "Please enter a valid telephone or WhatsApp number.";
    }
    if (form.message.trim().length < 10) {
      localErrors.message =
        "Please describe your requirement (at least 10 characters).";
    }
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      document.getElementById(`enquiry-${Object.keys(localErrors)[0]}`)?.focus();
      setSubmitError("Please check the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);
    setDuplicateRef(null);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: form.service,
          name: form.name,
          phone: form.phone,
          email: form.email,
          location: form.location,
          message: form.message,
          website: form.website,
          sourcePath: pathname || "/",
          formStartedAt: formStartedAtRef.current,
        }),
      });

      const payload = (await response.json()) as EnquirySubmissionResponse;

      if (!response.ok || !payload.ok) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        if (payload.duplicate && payload.referenceCode) {
          setDuplicateRef(payload.referenceCode);
        }
        setSubmitError(
          payload.error ||
            "We could not submit your enquiry right now. Please reach us directly on WhatsApp or telephone."
        );
        return;
      }

      const snapshot = { ...form };
      setSubmittedReceipt({
        referenceCode: payload.referenceCode ?? "ENQ-RECEIVED",
        emailNotified: Boolean(payload.emailNotified),
        snapshot,
      });
      setForm(createInitialFormState(defaultService));
      formStartedAtRef.current = Date.now();
    } catch {
      setSubmitError(
        "Network error while sending your enquiry. Please check your connection or message us directly on WhatsApp (+94 77 073 0877)."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const receiptWhatsAppHref = submittedReceipt
    ? `https://wa.me/94770730877?text=${encodeURIComponent(
        formatWhatsAppFollowUp(
          submittedReceipt.snapshot,
          submittedReceipt.referenceCode
        )
      )}`
    : whatsappHref;

  const fallbackWhatsAppHref = `https://wa.me/94770730877?text=${encodeURIComponent(
    formatWhatsAppFollowUp(form, duplicateRef ?? undefined)
  )}`;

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
              title={heading}
              description="Submit an enquiry online, call, message on WhatsApp, email, or visit our workshop at Kurundugahahetekma, Batapola Road, Yakkatuwa."
              theme="light"
            />

            {/* Centered Mobile Stacked / Inline Desktop Direct Actions */}
            <div data-scroll-actions className="mx-auto mt-8 flex w-full max-w-sm flex-col gap-3 sm:mx-0 sm:max-w-none sm:flex-row lg:flex-col xl:flex-row">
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

          {/* Right Column: Live Server-Backed Customer Enquiry Form */}
          <div className="lg:col-span-7">
            <div
              data-gsap="fade"
              className="rounded-2xl border border-workshop-rule bg-workshop-white p-6 sm:p-8 lg:p-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-workshop-rule pb-5">
                <div>
                  <h3 className="font-display text-2xl font-medium tracking-tight text-ink-primary">
                    Send an enquiry
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-secondary">
                    Submit your lorry body or bathroom door requirement directly
                    to our workshop team for review and callback.
                  </p>
                </div>
                <span className="text-xs text-ink-muted">* Required</span>
              </div>

              {/* Confirmed Submission Receipt */}
              {submittedReceipt && (
                <div
                  ref={receiptRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                  className="mt-6 rounded-xl border border-emerald-600/35 bg-emerald-50/70 p-5 text-ink-primary"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-semibold text-ink-primary">
                        Enquiry received — Ref:{" "}
                        <span className="font-mono text-emerald-800">
                          {submittedReceipt.referenceCode}
                        </span>
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        Thank you, {submittedReceipt.snapshot.name}. Your
                        enquiry has been logged securely for our Yakkatuwa
                        workshop team. Need an immediate response? You can also
                        share your reference directly on WhatsApp or call us.
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <a
                          href={receiptWhatsAppHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-forge-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-forge-700"
                        >
                          <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                          <span>Follow up on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmittedReceipt(null)}
                          className="inline-flex min-h-10 items-center rounded-lg border border-workshop-rule-strong bg-workshop-white px-4 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-charcoal-950"
                        >
                          Send another enquiry
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Server Validation / Duplicate / Rate-Limit Error Banner */}
              {submitError && (
                <div
                  role="alert"
                  className="mt-6 rounded-xl border border-red-500/35 bg-red-50 p-4 text-sm text-red-900"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-relaxed">{submitError}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <a
                          href={fallbackWhatsAppHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-forge-600 px-3.5 text-xs font-medium text-white hover:bg-forge-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Message on WhatsApp instead</span>
                        </a>
                        <a
                          href={telephoneHref}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 text-xs font-medium text-red-900 hover:bg-red-50"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Call {telephone}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {/* Honeypot anti-spam trap (hidden from real visitors and screen readers) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="enquiry-website">Leave this field blank</label>
                  <input
                    id="enquiry-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => updateField("website", e.target.value)}
                  />
                </div>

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
                          onClick={() => updateField("service", option.value)}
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
                  {fieldErrors.service && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {fieldErrors.service}
                    </p>
                  )}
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
                      maxLength={120}
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? "enquiry-name-error" : undefined
                      }
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Full name or company"
                      className={cn(
                        "mt-2 w-full rounded-lg border bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:outline-none sm:text-sm",
                        fieldErrors.name
                          ? "border-red-500 focus:border-red-600"
                          : "border-workshop-rule-strong focus:border-forge-500"
                      )}
                    />
                    {fieldErrors.name && (
                      <p
                        id="enquiry-name-error"
                        className="mt-1.5 text-xs font-medium text-red-600"
                      >
                        {fieldErrors.name}
                      </p>
                    )}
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
                      maxLength={32}
                      autoComplete="tel"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={
                        fieldErrors.phone ? "enquiry-phone-error" : undefined
                      }
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="Preferred callback number"
                      className={cn(
                        "mt-2 w-full rounded-lg border bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:outline-none sm:text-sm",
                        fieldErrors.phone
                          ? "border-red-500 focus:border-red-600"
                          : "border-workshop-rule-strong focus:border-forge-500"
                      )}
                    />
                    {fieldErrors.phone && (
                      <p
                        id="enquiry-phone-error"
                        className="mt-1.5 text-xs font-medium text-red-600"
                      >
                        {fieldErrors.phone}
                      </p>
                    )}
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
                      maxLength={160}
                      value={form.location}
                      onChange={(e) => updateField("location", e.target.value)}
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
                      maxLength={320}
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "enquiry-email-error" : undefined
                      }
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="Optional email for quotations"
                      className={cn(
                        "mt-2 w-full rounded-lg border bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:outline-none sm:text-sm",
                        fieldErrors.email
                          ? "border-red-500 focus:border-red-600"
                          : "border-workshop-rule-strong focus:border-forge-500"
                      )}
                    />
                    {fieldErrors.email && (
                      <p
                        id="enquiry-email-error"
                        className="mt-1.5 text-xs font-medium text-red-600"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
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
                    maxLength={3000}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message ? "enquiry-message-error" : undefined
                    }
                    value={form.message}
                    onChange={(e) => updateField("message", e.target.value)}
                    placeholder="Briefly describe your steel lorry body, aluminium lorry body, or bathroom door requirement..."
                    className={cn(
                      "mt-2 w-full resize-y rounded-lg border bg-workshop-white px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:outline-none sm:text-sm",
                      fieldErrors.message
                        ? "border-red-500 focus:border-red-600"
                        : "border-workshop-rule-strong focus:border-forge-500"
                    )}
                  />
                  {fieldErrors.message && (
                    <p
                      id="enquiry-message-error"
                      className="mt-1.5 text-xs font-medium text-red-600"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-center gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                    className="w-full max-w-sm sm:w-auto sm:max-w-none"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span>Sending enquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit enquiry</span>
                        <Send
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </Button>

                  <p className="text-center text-xs text-ink-muted sm:text-right">
                    Saved directly for our Yakkatuwa team · Or reach us on WhatsApp anytime.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Full-Width Matte Charcoal Click-to-Load Google Maps Panel */}
        {!hideMap && <InteractiveWorkshopMap />}
      </Container>
    </GsapSection>
  );
}
