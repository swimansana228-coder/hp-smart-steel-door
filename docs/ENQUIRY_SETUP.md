# Customer Enquiry Backend & Email Notification Setup

The public website enquiry form submits securely to `POST /api/enquiries`, validates payloads server-side, protects against spam and duplicate submissions, stores records in Supabase, and surfaces them in the private staff dashboard at `/admin/enquiries`.

## 1. Apply the Dedicated Enquiries SQL Migration (Recommended)

In **Supabase Dashboard → SQL Editor → New query**, paste and run:

- `supabase/migrations/20261206120000_customer_enquiries.sql`

> Until this migration is run, the backend automatically stores enquiries safely in the existing RLS-protected `audit_logs` table so zero customer leads are ever lost. Once you run the migration, new enquiries write directly to `public.customer_enquiries` while `/admin/enquiries` continues showing any earlier entries seamlessly.

## 2. Enable Instant Email Alerts to `lakmalph@gmail.com`

Configure **either** Resend (recommended for Netlify serverless) **or** standard SMTP in Netlify (`Site configuration → Environment variables`, marked **Contains secret values** — never commit credentials to Git):

### Option A — Resend API (Recommended)
- `RESEND_API_KEY` — Server-side Resend API key
- `ENQUIRY_EMAIL_FROM` — Verified sender (e.g. `H.P. Smart Steel Door <enquiries@yourdomain.lk>`)
- `ENQUIRY_NOTIFICATION_TO` — Optional override (defaults to `lakmalph@gmail.com`)

### Option B — Standard SMTP (Google Workspace / Gmail App Password / Zoho / Brevo)
- `SMTP_HOST` — e.g. `smtp.gmail.com`
- `SMTP_PORT` — `587` (STARTTLS) or `465` (SSL)
- `SMTP_SECURE` — `true` for port `465`, `false` for `587`
- `SMTP_USER` — SMTP username / email
- `SMTP_PASS` — SMTP app password (secret)
- `ENQUIRY_EMAIL_FROM` — Optional sender address
- `ENQUIRY_NOTIFICATION_TO` — Optional override (defaults to `lakmalph@gmail.com`)
