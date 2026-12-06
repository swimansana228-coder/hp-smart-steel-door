import { NextResponse, type NextRequest } from "next/server";
import { sendEnquiryNotificationEmail } from "@/lib/enquiries/mailer";
import {
  createCustomerEnquiry,
  recordEnquiryEmailStatus,
} from "@/lib/enquiries/store";
import type { EnquirySubmissionResponse } from "@/lib/enquiries/types";
import {
  generateEnquiryReference,
  hashClientIp,
  validateEnquiryPayload,
} from "@/lib/enquiries/validation";

const RESPONSE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

function extractClientIp(request: NextRequest): string | null {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip");
  if (netlifyIp) return netlifyIp.split(",")[0]?.trim() || null;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;

  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || null;
}

function jsonResponse(body: EnquirySubmissionResponse, status: number) {
  return NextResponse.json(body, { status, headers: RESPONSE_HEADERS });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse(
      { ok: false, error: "Invalid content type. Expected JSON." },
      415
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, error: "Could not parse your submission. Please try again." },
      400
    );
  }

  const validation = validateEnquiryPayload(rawBody);

  // Silent honeypot success so automated bots do not probe further
  if (validation.ok && validation.spamTrap) {
    return jsonResponse(
      {
        ok: true,
        referenceCode: generateEnquiryReference(),
        emailNotified: false,
        message: "Thank you. Your enquiry has been received.",
      },
      200
    );
  }

  if (!validation.ok) {
    return jsonResponse(
      {
        ok: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      },
      400
    );
  }

  const ipSalt =
    process.env.ENQUIRY_IP_SALT?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    "hp-smart-steel-door";
  const ipHash = hashClientIp(extractClientIp(request), ipSalt);

  const created = await createCustomerEnquiry(validation.data, ipHash);

  if (!created.ok) {
    if (created.reason === "duplicate") {
      return jsonResponse(
        {
          ok: false,
          duplicate: true,
          referenceCode: created.existingReferenceCode,
          error: `We already received this enquiry recently (Ref: ${created.existingReferenceCode}). Our workshop team has your details, or you can reach us immediately via WhatsApp or telephone.`,
        },
        409
      );
    }
    if (created.reason === "rate_limited") {
      return jsonResponse(
        {
          ok: false,
          error:
            "Too many enquiries were submitted from this connection recently. Please wait a few minutes or contact our workshop directly on +94 77 073 0877.",
        },
        429
      );
    }
    return jsonResponse(
      {
        ok: false,
        error:
          "We could not record your enquiry right now. Please contact our team directly on WhatsApp or call +94 77 073 0877.",
      },
      503
    );
  }

  // Send notification email if configured (never fails a saved customer submission)
  const emailResult = await sendEnquiryNotificationEmail({
    referenceCode: created.record.referenceCode,
    category: created.record.category,
    customerName: created.record.customerName,
    phone: created.record.phone,
    email: created.record.email,
    location: created.record.location,
    message: created.record.message,
    sourcePath: created.record.sourcePath,
    createdAt: created.record.createdAt,
  });

  await recordEnquiryEmailStatus(
    created.record,
    emailResult.status,
    emailResult.error
  );

  return jsonResponse(
    {
      ok: true,
      referenceCode: created.record.referenceCode,
      emailNotified: emailResult.status === "sent",
      message:
        "Your enquiry has been securely received by our workshop team. Please keep your reference code for follow-up.",
    },
    201
  );
}
