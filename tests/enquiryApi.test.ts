import { describe, expect, it, vi } from "vitest";
import { buildEnquiryEmailContent } from "@/lib/enquiries/mailer";

describe("enquiry notification email builder", () => {
  it("builds safe HTML and plain-text notifications without raw HTML injection", () => {
    const email = buildEnquiryEmailContent({
      referenceCode: "ENQ-20261206-AB12C",
      category: "aluminium-lorry-bodies",
      customerName: "Nimal <script>alert(1)</script> Logistics",
      phone: "+94 77 555 0199",
      email: "nimal@example.lk",
      location: "Matara",
      message: "Need an enclosed aluminium lorry body with side door & rear double doors.",
      sourcePath: "/aluminium-lorry-bodies",
      createdAt: "2026-12-06T08:00:00.000Z",
    });

    expect(email.subject).toContain("ENQ-20261206-AB12C");
    expect(email.subject).toContain("Aluminium Lorry Bodies");
    expect(email.text).toContain("Reference: ENQ-20261206-AB12C");
    expect(email.text).toContain("Submitted From: /aluminium-lorry-bodies");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});

vi.mock("server-only", () => ({}));
