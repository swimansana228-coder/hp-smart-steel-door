# Supabase setup — Admin CMS

Follow these steps in order. Never paste keys or passwords into chat, tickets or commits.
Architecture and security design: `docs/ADMIN_CMS_IMPLEMENTATION.md`.

---

## 1. Create the Supabase project
1. Sign in at https://supabase.com/dashboard with the company account → **New project**.
2. Name: `hp-smart-steel-door-cms`. Generate a strong database password and store it in the company password manager.
3. Plan: Free is sufficient to start (see §13 for backup limits).

## 2. Region
Choose **South Asia (Mumbai) `ap-south-1`** — the closest region to Sri Lanka. Southeast Asia (Singapore) is the alternative.
The region cannot be changed later.

## 3. Configure Authentication
Dashboard → **Authentication**:
- **Sign In / Providers → Email**: enabled. **Allow new users to sign up: OFF.** Confirm email: ON.
- **Anonymous sign-ins: OFF.** Leave all social providers disabled.
- **Password requirements**: minimum length 12 (the CMS also enforces 12).
- **URL Configuration**
  - Site URL: `https://hp-smart-steel-door-preview.netlify.app`
  - Redirect URLs: `https://hp-smart-steel-door-preview.netlify.app/**` and `http://localhost:3000/**`
- **Emails → Templates** (so links land on the server-side verifier):
  - *Invite user* — link: `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/reset-password`
  - *Reset password* — link: `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/reset-password`

## 4. Apply the database migrations
Option A — Dashboard (simplest): **SQL Editor → New query**, paste and run, in order:
1. `supabase/migrations/20261130120000_cms_schema.sql`
2. `supabase/migrations/20261130120100_cms_storage.sql`

Option B — CLI:
```powershell
npx supabase login
npx supabase init          # only if supabase/config.toml does not exist (keeps existing migrations)
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

## 5. Storage buckets
The storage migration creates both buckets. Confirm under **Storage**:
- `project-media-private` — **Private**, 20 MB limit, JPEG/PNG/WebP only.
- `project-media-public` — **Public**, 10 MB limit, WebP only.
Do **not** add bucket policies in the dashboard; the migration installs restrictive policies that block all browser writes.

## 6. Row Level Security
Run in the SQL editor and confirm `rowsecurity = true` for all three tables:
```sql
select tablename, rowsecurity from pg_tables
where schemaname = 'public' and tablename in ('staff_members','project_images','audit_logs');
```
Optional automated check (local Docker or a staging project — the test rolls back everything):
`npx supabase test db` runs `supabase/tests/database/cms_security.test.sql`.

## 7. Bootstrap the first Owner (order matters)
1. **Authentication → Users → Invite user** → enter the Owner's company email. (Do not click the email link yet.)
2. **SQL Editor** → run once:
   ```sql
   select public.bootstrap_first_owner('owner@company-email');
   ```
   It refuses to run if any staff account already exists, and the Owner it creates is protected from
   deletion, deactivation and downgrade by a database trigger.
3. Now the Owner opens the invitation email → sets a password (min. 12 characters) → lands in `/admin`.
4. The Owner invites Administrators/Editors from **/admin/team** (no other way to create accounts).

No initial password is ever generated or shared.

## 8. SMTP for invitations and password resets
Supabase's built-in email sender is for testing only (very low rate limit and it may only deliver to project team
members). Configure a real provider: **Authentication → Emails → SMTP Settings → Enable custom SMTP**
(e.g. Resend, Brevo, Zoho, or Google Workspace SMTP with an app password). Sender name: *H.P. Smart Steel Door CMS*.
Send yourself a password reset to confirm delivery.

## 9. Local environment (`.env.local`)
Copy `.env.example` to `.env.local` (git-ignored) and fill in from **Project Settings → API Keys**:
```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=<secret key — server only>
PORTFOLIO_SOURCE=static
CMS_MIGRATION_ACTOR_EMAIL=<the Owner's email>
```
Then `npm run dev` and sign in at http://localhost:3000/admin/login.

## 10. Netlify environment variables
Netlify → the existing **hp-smart-steel-door-preview** site → **Site configuration → Environment variables**
(do not create a new Netlify project):

| Key | Scopes | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Builds, Functions, Runtime | |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Builds, Functions, Runtime | publishable key only |
| `SUPABASE_SERVICE_ROLE_KEY` | Functions, Runtime | tick **Contains secret values**; never in Builds-only or public vars |
| `NEXT_PUBLIC_SITE_URL` | All | `https://hp-smart-steel-door-preview.netlify.app` |
| `PORTFOLIO_SOURCE` | All | `static` until §11 verification passes, then `cms` |

Environment changes need a new deploy (**Deploys → Trigger deploy → Clear cache and deploy site**).

## 11. Run the media migration
From the project folder with `.env.local` filled in:
```powershell
npm run cms:migrate                  # dry run: writes migration-reports/*-dry-run.md — review it
npm run cms:migrate -- --execute     # backup to asset-sources/backups/, then idempotent import
npm run cms:migrate -- --verify      # must print VERIFY PASS
```
Expected plan for the current repository: **76 publish** (72 Steel + 4 Bathroom), **4 private drafts** (held-back,
privacy hold), **3 Needs Classification**, **6 excluded** (unredacted plate originals — never imported).
Re-running `--execute` skips anything already imported.

Cut-over (only after VERIFY PASS and after checking `/admin` and a local `PORTFOLIO_SOURCE=cms` preview):
1. Set `PORTFOLIO_SOURCE=cms` in `.env.local` and in Netlify.
2. `npm run cms:migrate -- --cutover` moves the migrated static portfolio files out of `public/`
   (kept in `asset-sources/backups/cutover-*`), so old static URLs stop serving photos staff later unpublish.
3. Commit, push, let Netlify deploy, then re-check §12.

## 12. Verify the live CMS
- [ ] `/admin` redirects to `/admin/login` when signed out; `/admin/api/export` returns 403.
- [ ] Wrong password → "Invalid email or password." No sign-up option exists.
- [ ] Owner, Administrator and Editor test accounts see only their permitted pages/buttons.
- [ ] Disabling an Editor in **/admin/team** signs them out on their next request.
- [ ] Upload: single file, 10-file batch (progress per file + overall), retry after cancelling, a `.svg`/renamed
      `.exe` is rejected, a >20 MB file is rejected, re-uploading the same photo reports a duplicate.
- [ ] Publish a draft → it appears on the homepage within seconds; unpublish → it disappears; Trash → disappears;
      Restore → returns as a draft.
- [ ] Held-back and Needs Classification images are not in `list_published_project_images()`.
- [ ] Mobile (320–414 px), tablet (768/1024) and desktop (1280/1440) layouts of `/admin/media`.
- [ ] Settings → Storage consistency shows 0 orphaned / 0 missing.

## 13. Backups (Supabase Free plan limitations)
- Free plan: **no restorable automatic backups and no point-in-time recovery.** Storage files are not part of
  database backups on any plan.
- Use **/admin/settings → Metadata export** for quick JSON/CSV exports.
- Run `npm run cms:backup` regularly (e.g. weekly) on a trusted computer; it saves originals, published copies,
  metadata, the audit log and SHA-256 checksums to `cms-backups/<date>/`. Zip it
  (`Compress-Archive cms-backups\<date> backup.zip`) and store it off-site.
- Upgrading to Pro adds daily database backups (still not storage) — the backup command remains necessary.
