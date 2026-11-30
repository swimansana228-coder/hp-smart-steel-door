# Admin CMS — Architecture & Implementation

H.P. Smart Steel Door (Pvt) Ltd. — private, invitation-only content management for the project portfolio.

Status of each part is tracked in the **Delivery status** section at the end of this document.

---

## 1. Goals and hard rules

- Staff manage every project photograph without editing code or redeploying.
- Exactly three **public** categories: `steel-lorry-bodies`, `aluminium-lorry-bodies`, `bathroom-doors`.
  "Needs Classification" is an internal admin queue (category = `NULL`), never a public category.
- Visitors only ever receive images that are: approved category **and** `published` **and** not deleted
  **and** have a public WebP object.
- Originals, drafts, held-back and privacy-flagged images live only in a **private** bucket.
- Unredacted registration-plate originals (git-ignored archive) are **never** imported.
- No public sign-up. Accounts exist only through Owner/Administrator invitation.
- Privileged keys are server-only. Every privileged operation re-verifies the session and role on the server.

## 2. Architecture overview

```
Browser (public visitor)
  └─ Next.js page (server component, ISR) ──RPC (publishable key)──► list_published_project_images()
                                                                    (SECURITY DEFINER, safe columns only)
  └─ <Image> ◄── Netlify Image CDN ◄── Supabase public bucket  project-media-public/published/*.webp

Browser (staff, /admin)
  ├─ proxy.ts ── refreshes Supabase auth cookies, redirects anonymous users away from /admin
  ├─ Server Components ── requireStaff() → getUser() (Auth server) + staff_members row (active?) + role
  ├─ Server Actions ── requirePermission(action) → service-role client → DB + Storage → audit_logs
  └─ Direct upload ── XHR PUT to a short-lived *signed upload URL* in project-media-private/incoming/
                      (issued by a server action after permission + rate-limit checks)
```

Why direct-to-storage uploads: Netlify Functions cap request bodies at ~6 MB, so photographs cannot be
proxied through a server action. The server never trusts the upload: `finalizeUpload` re-downloads the
object, sniffs magic bytes, decodes it with `sharp`, hashes it, and deletes anything invalid.

Why not TUS/resumable: company photographs are typically 0.2–8 MB and the CMS caps uploads at 20 MB
(Supabase Free allows 50 MB). Per-file retry with signed URLs gives the needed resilience without adding the
`tus-js-client` dependency and without granting browsers direct storage INSERT rights. If staff later need
>20 MB uploads, switch the uploader to TUS against the same `incoming/` prefix (see §11).

## 3. Database model (`supabase/migrations/`)

### Enums / checks
- `staff_role`: `owner` | `administrator` | `editor`
- `project_image_status`: `draft` | `published` | `archived`
- `project_images.category`: `text NULL` + `CHECK (category IN ('steel-lorry-bodies','aluminium-lorry-bodies','bathroom-doors'))`
  `NULL` = Needs Classification.

### `staff_members`
| column | notes |
|---|---|
| `user_id uuid PK → auth.users` | one row per invited staff account |
| `email text` | copy for the Team screen (never public) |
| `role staff_role` | |
| `is_active boolean` | disabled staff lose access on the next request |
| `is_protected_owner boolean` | the bootstrap Owner; a trigger blocks deletion, deactivation or downgrade |
| `invited_by uuid → auth.users` | |
| `created_at`, `updated_at` | `updated_at` maintained by trigger |

### `project_images`
All columns requested in the brief, plus:
- `content_hash text` — SHA-256 of the original (duplicate detection; partial unique index on non-deleted rows).
- `source_key text UNIQUE` — stable key for migrated static files (makes the migration idempotent).
- `project_stage text` — `completed` | `fabrication` (keeps the existing Steel gallery filter).
- `hold_reason text` — private reviewer note.
- `public_width`, `public_height` — dimensions of the published WebP derivative.

Integrity constraints (enforced in PostgreSQL, not only in the app):
- `status = 'published'` ⇒ `category IS NOT NULL`, `public_storage_path IS NOT NULL`,
  `privacy_review_required = false`, `deleted_at IS NULL`, `published_at IS NOT NULL`.
- `width > 0`, `height > 0`, `file_size > 0`, `mime_type IN (jpeg, png, webp)`.

### `audit_logs`
`id`, `actor_id`, `actor_email`, `action`, `target_type` (`image` | `staff` | `system`), `target_id`,
`metadata jsonb`, `created_at`. Insert-only (no UPDATE/DELETE policies, and a trigger rejects updates).

## 4. Security design

| Layer | Control |
|---|---|
| Auth | Supabase Auth, email + password, cookie sessions via `@supabase/ssr`. Sign-ups disabled in the dashboard **and** no sign-up UI/route exists. |
| Route protection | `proxy.ts` redirects anonymous `/admin/*` requests (optimistic). Every admin page and server action independently calls `requireStaff()` — the real check. |
| Session verification | `supabase.auth.getUser()` (validated by the Auth server, so revoked sessions fail) + active `staff_members` row. |
| Authorisation | One permission matrix (`src/lib/cms/permissions.ts`), unit-tested. Role/status/category values from the browser are re-validated server-side. |
| Role escalation | Only Owner can create/raise Administrators; Administrators manage Editors only; nobody can change their own role; protected Owner cannot be deleted/downgraded (DB trigger). |
| PostgreSQL RLS | Enabled on all CMS tables. `authenticated` active staff: SELECT only. No INSERT/UPDATE/DELETE policies — all writes go through server actions using the service role after permission checks. `anon`: no table access; public data only via the RPC. |
| Storage RLS | Private bucket: no anon access; staff read via server-generated short-lived signed URLs. Public bucket: public read; no INSERT/UPDATE/DELETE policy for anon/authenticated (service role only). Buckets restrict MIME types and size. |
| Uploads | Extension + declared MIME + magic bytes + full `sharp` decode; SVG/HEIC/GIF/executables rejected; 20 MB cap; pixel cap; per-user rate limit (uploads, invites) counted from `audit_logs`. |
| Data minimisation | Public RPC returns only id, title, description, alt text, category, stage, public URL path, public dimensions, sort order, featured flag. Never filenames, private paths, staff ids, notes. EXIF (incl. GPS) is stripped from public WebP copies. |
| Headers | `/admin/*`: `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`. `robots.txt` disallows `/admin`. |
| Logout | `signOut({ scope: 'global' })` revokes all refresh tokens; `getUser()` rejects the old access token. |
| Disabling staff | `is_active=false` + Auth ban → immediate loss of access. |

## 5. Storage structure

```
project-media-private/              (private, 20 MB, image/jpeg|png|webp)
  incoming/<ticket-uuid>/<safe-name>   transient upload target; removed after finalize
  originals/<image-uuid>.<ext>         original photograph (never public)
project-media-public/               (public read, image/webp only)
  published/<image-uuid>-<hash8>.webp  optimised derivative, max 2400 px long edge, no crop, EXIF stripped
```

## 6. Publishing workflow

**Publish** (server action): permission → load row (not deleted, has category, not privacy-held) → download
original → `sharp().rotate().resize({fit:'inside', withoutEnlargement})` → WebP → upload to public bucket →
update row (`status`, `public_storage_path`, `published_at`) → on DB failure delete the just-uploaded object
(compensation) → audit → `revalidatePath('/')`.

**Unpublish**: DB first (status → `draft`, public path → `NULL`) so the image disappears from the site even if
storage cleanup fails → remove public object → on failure write `storage.cleanup_failed` audit entry.
The Owner's **System health** panel lists orphaned public objects and removes them.

## 7. Roles

| Capability | Owner | Administrator | Editor |
|---|:-:|:-:|:-:|
| Upload, edit, categorise, reorder, feature, publish/unpublish, preview | ✓ | ✓ | ✓ |
| Move to Trash / restore | ✓ | ✓ | — |
| Permanently delete (with confirmation) | ✓ | ✓ | — |
| Clear privacy-review hold / confirm Needs Classification | ✓ | ✓ | — |
| Invite / disable / remove Editors | ✓ | ✓ | — |
| Invite / disable / remove / change Administrators | ✓ | — | — |
| Change any role, system settings, backups, storage repair | ✓ | — (exports only) | — |
| Remove or downgrade the protected Owner | — | — | — |

The brief allows "Only Owner/Administrator may permanently delete" while the Administrator capability list
omits it; the stricter reading is used for Editors and Administrators are permitted, matching the
Delete-and-Recovery section.

## 8. Existing photograph migration (`scripts/migrate-existing-project-images.ts`)

Modes: `--dry-run` (default, no network writes), `--execute`, `--verify`, `--cutover`.

1. Inventory every file under `public/images/projects/**` and `asset-sources/**/private/held/**`.
2. SHA-256 every file; detect duplicates by hash.
3. Match each file to existing metadata (`src/config/steelLorryPhotos.ts`, bathroom/unclassified entries in
   `src/config/projects.ts`, `asset-sources/steel-lorry-bodies/manifest.json`).
4. Classify: **publish** (current public portfolio), **private draft** (held-back, privacy review required),
   **needs classification** (unclassified lorry photos), **excluded** (plate originals, site artwork).
5. `--execute`: upload originals privately, create rows by `source_key` (upsert → idempotent), publish
   eligible ones through the same derivative pipeline, preserve order/featured/stage/titles/alt text.
6. Write `migration-reports/<timestamp>.json|md`.
7. `--verify`: re-read DB + both buckets, compare counts, hashes, dimensions and public URLs.
8. Backup: before `--execute`, copies static files to `asset-sources/backups/<timestamp>/` (git-ignored).
9. `--cutover` (only after a passing `--verify`): removes migrated static portfolio files from `public/`
   so old static URLs can no longer serve images that staff later unpublish. Static data remains in git history.

## 9. Public website integration

`PORTFOLIO_SOURCE=static|cms` (server-only). Default `static` = current behaviour (safe fallback).
With `cms`, the home page loads published images through the RPC, revalidates every 5 minutes and
immediately after any publish change (`revalidatePath`). If the CMS query fails in `cms` mode the gallery
shows an empty state rather than stale static files. Gallery layouts, lightbox, featured homepage images and
aspect ratios are unchanged — the components receive data as props instead of importing static config.

## 10. Backups (honest limits)

- Admin **Settings → Backup**: downloadable JSON/CSV metadata export (Owner/Administrator).
- `npm run cms:backup`: downloads all originals + public derivatives + metadata + SHA-256 checksums into
  a local folder (run from a trusted computer with the service-role key in `.env.local`).
- **Supabase Free plan: no automatic backups you can restore yourself and no point-in-time recovery.**
  Storage objects are never included in database backups on any plan. The CMS therefore does *not* claim
  automatic backups; schedule `npm run cms:backup` (e.g. weekly) and keep copies off-site.
- Soft-deleted images stay restorable in Trash until permanently deleted.

## 11. Known limits / future work

- Uploads ≤ 20 MB via signed URLs (no TUS). Larger files: adopt TUS on the same prefix.
- Rate limits are counted from `audit_logs` (per user, per action, sliding window); Supabase Auth applies
  its own login/email rate limits.
- Image transformations happen once at publish time (sharp); Supabase paid image transformations are not used.

## 12. Delivery status

See `docs/SUPABASE_SETUP.md` for the remaining external setup. Items that require a live Supabase project
(running migrations, RLS tests, real uploads, executing the photo migration, cutover, deployment) are
**not done until those steps are completed and verified**.
