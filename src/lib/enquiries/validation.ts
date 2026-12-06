import { createHash, randomBytes } from "node:crypto";
import {
  ENQUIRY_CATEGORIES,
  ENQUIRY_STATUSES,
  type EnquiryCategory,
  type EnquiryStatus,
} from "@/lib/enquiries/types";

export interface ValidatedEnquiryPayload {
  readonly category: EnquiryCategory;
  readonly customerName: string;
  readonly phone: string;
  readonly normalizedPhone: string;
  readonly email: string | null;
  readonly location: string | null;
  readonly message: string;
  readonly sourcePath: string;
  readonly dedupHash: string;
}

export type EnquiryValidationOutcome =
  | { readonly ok: true; readonly spamTrap: false; readonly data: ValidatedEnquiryPayload }
  | { readonly ok: true; readonly spamTrap: true }
  | {
      readonly ok: false;
      readonly error: string;
      readonly fieldErrors: Partial<Record<string, string>>;
    };

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /(?:https?:\/\/|www\.)\S+/gi;

/** Minimum elapsed milliseconds before a real person could reasonably complete the form. */
export const MIN_HUMAN_FILL_MS = 1200;

function stripControl(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(CONTROL_CHARS_RE, "").trim();
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export function computeEnquiryDedupHash(input: {
  readonly normalizedPhone: string;
  readonly category: EnquiryCategory;
  readonly message: string;
}): string {
  const canonicalMessage = input.message.toLowerCase().replace(/\s+/g, " ").trim();
  const payload = `${input.normalizedPhone}|${input.category}|${canonicalMessage}`;
  return createHash("sha256").update(payload).digest("hex");
}

export function hashClientIp(ip: string | null, salt: string): string | null {
  if (!ip) return null;
  const cleaned = ip.trim();
  if (!cleaned) return null;
  return createHash("sha256").update(`${salt}:${cleaned}`).digest("hex");
}

export function generateEnquiryReference(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase().slice(0, 5);
  return `ENQ-${y}${m}${d}-${suffix}`;
}

export function parseEnquiryStatus(value: unknown): EnquiryStatus | null {
  if (typeof value === "string" && (ENQUIRY_STATUSES as readonly string[]).includes(value)) {
    return value as EnquiryStatus;
  }
  return null;
}

/**
 * Validates and sanitises raw public enquiry payloads on the server.
 * Also evaluates honeypot and minimum fill-duration spam checks.
 */
export function validateEnquiryPayload(
  raw: unknown,
  nowMs = Date.now()
): EnquiryValidationOutcome {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      error: "Invalid request payload.",
      fieldErrors: {},
    };
  }

  const body = raw as Record<string, unknown>;

  // Honeypot trap: real visitors never see or populate `website`
  const honeypot = stripControl(body.website);
  if (honeypot.length > 0) {
    return { ok: true, spamTrap: true };
  }

  // Timing trap: reject instant automated bot submissions (< 1.2s after mount)
  if (typeof body.formStartedAt === "number" && Number.isFinite(body.formStartedAt)) {
    const elapsedMs = nowMs - body.formStartedAt;
    if (elapsedMs >= 0 && elapsedMs < MIN_HUMAN_FILL_MS) {
      return {
        ok: false,
        error: "Please take a moment to review your details before submitting.",
        fieldErrors: {},
      };
    }
  }

  const fieldErrors: Partial<Record<string, string>> = {};

  const rawCategory = stripControl(body.service ?? body.category);
  const category = (ENQUIRY_CATEGORIES as readonly string[]).includes(rawCategory)
    ? (rawCategory as EnquiryCategory)
    : null;
  if (!category) {
    fieldErrors.service = "Please choose a valid product category.";
  }

  const customerName = stripControl(body.name ?? body.customerName);
  if (customerName.length < 2) {
    fieldErrors.name = "Please enter your name or company name (at least 2 characters).";
  } else if (customerName.length > 120) {
    fieldErrors.name = "Name must be 120 characters or fewer.";
  }

  const phone = stripControl(body.phone);
  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length < 7 || digitsOnly.length > 16 || phone.length > 32) {
    fieldErrors.phone = "Please enter a valid telephone or WhatsApp number.";
  }

  const emailRaw = stripControl(body.email).toLowerCase();
  let email: string | null = null;
  if (emailRaw.length > 0) {
    if (emailRaw.length > 320 || !EMAIL_RE.test(emailRaw)) {
      fieldErrors.email = "Please enter a valid email address or leave this field blank.";
    } else {
      email = emailRaw;
    }
  }

  const locationRaw = stripControl(body.location);
  let location: string | null = null;
  if (locationRaw.length > 0) {
    if (locationRaw.length > 160) {
      fieldErrors.location = "Location must be 160 characters or fewer.";
    } else {
      location = locationRaw;
    }
  }

  const message = stripControl(body.message);
  if (message.length < 10) {
    fieldErrors.message = "Please describe your requirement (at least 10 characters).";
  } else if (message.length > 3000) {
    fieldErrors.message = "Requirement details must be 3,000 characters or fewer.";
  } else {
    const urls = message.match(URL_RE);
    if (urls && urls.length > 3) {
      fieldErrors.message = "Please avoid including multiple links in your enquiry message.";
    }
  }

  if (Object.keys(fieldErrors).length > 0 || !category) {
    return {
      ok: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors,
    };
  }

  const rawSourcePath = stripControl(body.sourcePath);
  const sourcePath =
    rawSourcePath.startsWith("/") && rawSourcePath.length <= 120
      ? rawSourcePath
      : "/";

  const normalizedPhone = normalizePhoneDigits(phone);
  const dedupHash = computeEnquiryDedupHash({
    normalizedPhone,
    category,
    message,
  });

  return {
    ok: true,
    spamTrap: false,
    data: {
      category,
      customerName,
      phone,
      normalizedPhone,
      email,
      location,
      message,
      sourcePath,
      dedupHash,
    },
  };
}
