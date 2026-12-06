import "server-only";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";
import {
  ENQUIRY_CATEGORY_LABELS,
  type EmailNotificationStatus,
  type EnquiryCategory,
} from "@/lib/enquiries/types";

export interface EnquiryEmailInput {
  readonly referenceCode: string;
  readonly category: EnquiryCategory;
  readonly customerName: string;
  readonly phone: string;
  readonly email: string | null;
  readonly location: string | null;
  readonly message: string;
  readonly sourcePath: string;
  readonly createdAt: string;
}

export interface EmailDispatchResult {
  readonly status: EmailNotificationStatus;
  readonly error: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildEnquiryEmailContent(input: EnquiryEmailInput): {
  readonly subject: string;
  readonly text: string;
  readonly html: string;
} {
  const categoryLabel = ENQUIRY_CATEGORY_LABELS[input.category];
  const subject = `[${input.referenceCode}] New ${categoryLabel} enquiry — ${input.customerName}`;

  const textLines = [
    `New website enquiry received for ${siteConfig.companyName}`,
    "",
    `Reference: ${input.referenceCode}`,
    `Category: ${categoryLabel}`,
    `Customer Name: ${input.customerName}`,
    `Phone / WhatsApp: ${input.phone}`,
    input.email ? `Customer Email: ${input.email}` : null,
    input.location ? `Town / District: ${input.location}` : null,
    `Submitted From: ${input.sourcePath}`,
    `Timestamp (UTC): ${input.createdAt}`,
    "",
    "Requirement Details:",
    input.message,
  ].filter((line): line is string => line !== null);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111318; max-width: 620px; margin: 0 auto;">
      <div style="background: #0A0C0F; color: #FFFFFF; padding: 20px 24px; border-bottom: 3px solid #EA580C;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #C2CAD6;">
          ${escapeHtml(siteConfig.companyName)}
        </p>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 600;">
          New Customer Enquiry (${escapeHtml(input.referenceCode)})
        </h1>
      </div>
      <div style="padding: 24px; border: 1px solid #DDE2E8; border-top: none; background: #FFFFFF;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #646E7C; width: 150px;">Category</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(categoryLabel)}</td></tr>
          <tr><td style="padding: 8px 0; color: #646E7C;">Customer Name</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(input.customerName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #646E7C;">Phone / WhatsApp</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(input.phone)}</td></tr>
          ${input.email ? `<tr><td style="padding: 8px 0; color: #646E7C;">Email</td><td style="padding: 8px 0;">${escapeHtml(input.email)}</td></tr>` : ""}
          ${input.location ? `<tr><td style="padding: 8px 0; color: #646E7C;">Location</td><td style="padding: 8px 0;">${escapeHtml(input.location)}</td></tr>` : ""}
          <tr><td style="padding: 8px 0; color: #646E7C;">Source Page</td><td style="padding: 8px 0;">${escapeHtml(input.sourcePath)}</td></tr>
        </table>
        <div style="margin-top: 18px; padding: 16px; background: #F4F5F7; border-radius: 8px;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 600; color: #646E7C; text-transform: uppercase;">Requirement Details</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(input.message)}</p>
        </div>
      </div>
    </div>
  `.trim();

  return { subject, text: textLines.join("\n"), html };
}

export function isEnquiryEmailConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
  return hasResend || hasSmtp;
}

/**
 * Dispatches notification email to the official company email (`lakmalph@gmail.com`
 * or `ENQUIRY_NOTIFICATION_TO`) using either Resend API or SMTP (nodemailer).
 * Never leaks secrets or throws unhandled errors that would fail enquiry persistence.
 */
export async function sendEnquiryNotificationEmail(
  input: EnquiryEmailInput
): Promise<EmailDispatchResult> {
  const recipient =
    process.env.ENQUIRY_NOTIFICATION_TO?.trim() || siteConfig.contact.email;
  const content = buildEnquiryEmailContent(input);

  // 1. Resend HTTPS API (recommended for serverless Netlify deployments)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromAddress =
        process.env.ENQUIRY_EMAIL_FROM?.trim() ||
        "H.P. Smart Steel Door Website <onboarding@resend.dev>";

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          reply_to: input.email ?? undefined,
          subject: content.subject,
          text: content.text,
          html: content.html,
        }),
      });

      if (!response.ok) {
        const bodyText = (await response.text()).slice(0, 300);
        return {
          status: "failed",
          error: `Email API error (${response.status}): ${bodyText}`,
        };
      }

      return { status: "sent", error: null };
    } catch (err) {
      return {
        status: "failed",
        error: err instanceof Error ? err.message.slice(0, 300) : "Resend delivery failed",
      };
    }
  }

  // 2. Standard SMTP via nodemailer (Gmail App Password, Google Workspace, Zoho, Brevo, etc.)
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT?.trim() || "587");
      const secure =
        process.env.SMTP_SECURE?.trim() === "true" || port === 465;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const fromAddress =
        process.env.ENQUIRY_EMAIL_FROM?.trim() ||
        `"${siteConfig.shortBrandName}" <${smtpUser}>`;

      await transporter.sendMail({
        from: fromAddress,
        to: recipient,
        replyTo: input.email ?? undefined,
        subject: content.subject,
        text: content.text,
        html: content.html,
      });

      return { status: "sent", error: null };
    } catch (err) {
      return {
        status: "failed",
        error: err instanceof Error ? err.message.slice(0, 300) : "SMTP delivery failed",
      };
    }
  }

  return { status: "not_configured", error: null };
}
