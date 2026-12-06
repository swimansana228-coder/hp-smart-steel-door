import { describe, expect, it } from "vitest";
import {
  computeEnquiryDedupHash,
  generateEnquiryReference,
  hashClientIp,
  MIN_HUMAN_FILL_MS,
  validateEnquiryPayload,
} from "@/lib/enquiries/validation";

describe("enquiry server validation & spam protection", () => {
  const validPayload = {
    service: "steel-lorry-bodies",
    name: "Kasun Transport Services",
    phone: "+94 77 123 4567",
    email: "kasun@example.lk",
    location: "Galle",
    message: "Need a custom drop-side steel lorry body for an Isuzu Elf chassis.",
    sourcePath: "/steel-lorry-bodies",
    formStartedAt: 10_000,
    website: "",
  };

  it("accepts a clean customer enquiry and produces a stable dedup hash", () => {
    const res = validateEnquiryPayload(validPayload, 10_000 + MIN_HUMAN_FILL_MS + 500);
    expect(res.ok).toBe(true);
    if (res.ok && !res.spamTrap) {
      expect(res.data.category).toBe("steel-lorry-bodies");
      expect(res.data.email).toBe("kasun@example.lk");
      expect(res.data.sourcePath).toBe("/steel-lorry-bodies");
      expect(res.data.dedupHash).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("triggers silent spam trap when honeypot field is filled", () => {
    const res = validateEnquiryPayload(
      { ...validPayload, website: "https://spam.example" },
      20_000
    );
    expect(res).toEqual({ ok: true, spamTrap: true });
  });

  it("blocks sub-second automated submissions", () => {
    const res = validateEnquiryPayload(validPayload, 10_200);
    expect(res.ok).toBe(false);
  });

  it("rejects missing required fields, bad email, invalid category, and URL spam", () => {
    const bad = validateEnquiryPayload(
      {
        service: "invalid-cat",
        name: "A",
        phone: "123",
        email: "not-an-email",
        message: "Check https://a.com https://b.com https://c.com https://d.com now",
        formStartedAt: 1000,
      },
      20_000
    );
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.fieldErrors.service).toBeTruthy();
      expect(bad.fieldErrors.name).toBeTruthy();
      expect(bad.fieldErrors.phone).toBeTruthy();
      expect(bad.fieldErrors.email).toBeTruthy();
      expect(bad.fieldErrors.message).toBeTruthy();
    }
  });

  it("normalizes whitespace and casing when computing duplicate hashes", () => {
    const h1 = computeEnquiryDedupHash({
      normalizedPhone: "+94771234567",
      category: "bathroom-doors",
      message: "Need  3  framed bathroom doors",
    });
    const h2 = computeEnquiryDedupHash({
      normalizedPhone: "+94771234567",
      category: "bathroom-doors",
      message: "need 3 framed   bathroom doors ",
    });
    expect(h1).toBe(h2);
  });

  it("generates reference codes matching the SQL check constraint", () => {
    const ref = generateEnquiryReference(new Date("2026-12-06T08:00:00Z"));
    expect(ref).toMatch(/^ENQ-20261206-[A-Z0-9]{4,8}$/);
  });

  it("hashes client IP deterministically with salt without exposing raw IP", () => {
    const ip = "203.115.10.22";
    const hashed = hashClientIp(ip, "salt-1");
    expect(hashed).toMatch(/^[0-9a-f]{64}$/);
    expect(hashed).not.toContain(ip);
    expect(hashClientIp(null, "salt-1")).toBeNull();
  });
});
