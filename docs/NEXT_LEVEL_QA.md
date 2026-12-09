# Public design review · 9 December 2026

## Scope and evidence

Chrome on Windows, local Next production builds with the public Supabase source. The four routes are /, /steel-lorry-bodies, /aluminium-lorry-bodies and /bathroom-doors. Captured each route at 1440 and 390 before, during and after the main redesign. The final text polish lets long door summaries wrap. The independent width check covers all four routes at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920. It includes a 320 × 568 phone and 1280 × 640 laptop. Browser captures and a 4.7 second Chrome recording stay outside Git so the repository does not create a second public copy of CMS imagery.

## Measurements

Unthrottled lab observations in milliseconds, one navigation per cell. Cache warmth, image optimization and competing checks vary. These samples cannot establish field performance or a statistically reliable speedup.

| Page | Local desktop before → after | Local phone before → after |
| --- | --- | --- |
| Home | 1896 → 1224 | 180 → 212 |
| Steel | 120 → 188 | 96 → 104 |
| Aluminium | 56 → 116 | 68 → 64 |
| Doors | 48 → 120 | 56 → 56 |

These LCP samples include small regressions on mobile home, both steel runs, desktop aluminium and desktop doors. The old live home measured 2808 and 2200 ms. Local home CLS stayed below 0.001 in both layouts. Peak interaction durations were 208 and 232 ms during concurrent testing and 128 ms on a separate pass. This is Event Timing, not field INP. A single Latin display face adds a 22,444-byte WOFF2 file. No new animation runtime.

## Findings and fixes

- The original first screen delayed imagery and controls. Both actions now render in HTML with the workshop photograph. A short phone initially showed a transient CTA overlap. A shorter entrance and compact short-screen spacing fixed it.
- Two contrast findings led to a darker orange link and removal of a low-contrast duplicate footer wordmark. The axe WCAG A/AA scan then reported zero violations across four routes. Automated checks do not establish full conformance.
- The skill's general-purpose design checker flagged repeated photographs, mixed button styles, real contact details, captions, pinned content, section heights and clipped summaries. Removed summary clamping. Retained verified contact details, labelled gallery controls, repeated workshop views where no aluminium build is confirmed, native sticky process media and content-sized sections. The template checker is not a clean pass.
- Verified the published-only data path with 70 steel photographs, four doors and no confirmed aluminium photographs. One local build read a truncated Next fetch-cache entry. Isolated that generated entry and rebuilt from the public RPC. No database changes.
- Checked pointer emission and idle shutdown, touch suppression, OS settings and persisted opt-out, project filters, next/previous, thumbnails, lightbox focus return, keyboard navigation, load more, mobile drawer, direct category enquiries, WhatsApp destinations, map opt-in and client validation. Intercepted the enquiry POST in Chrome for the success receipt. No live submission or email delivery test. Admin writes, auth sessions and database policies were outside the public UI test.
- Lint, typecheck and production build passed. Vitest passed 61 tests with two conditional static-photo migration tests skipped. New tests cover touch-only allocation, DPR, visibility and cleanup.

## Editorial assessment

| Dimension | /10 | Basis |
| --- | ---: | --- |
| Originality and art direction | 8 | Working weld and indexed product links give the hero its identity. Workshop fallback repeats. |
| Typography | 9 | Condensed product titles and readable body copy, tested down to 320. |
| Visual hierarchy | 9 | Photograph, product names, two actions and category index replace the long lead-in. |
| Animation craftsmanship | 8 | Finite camera work and load-aware transitions. No cross-engine motion testing. |
| Welding sparks | 9 | A pointer sweep reached 79 active particles under the 80 limit and stopped drawing after decay. |
| Brand consistency | 9 | Original emblem, verified product names, local photography and forge palette. |
| Mobile | 8 | Stacked actions and all target widths checked in emulation. No physical-device run. |
| Accessibility | 8 | Automated scan, keyboard and motion checks. No screen-reader session. |
| Performance | 8 | Low local CLS and LCP, variable timings and one interaction above target. |
| Functional reliability | 8 | Public browser journeys and unit tests passed. Live delivery remains untested. |

## Skill coverage

Applied design-taste-frontend, ui-ux-pro-max, design-system, ui-styling, better-motion and better-accessibility. Followed the project brief where template defaults conflict with the existing CMS, brand, navigation or motion requirements. No skill installations or edits.

Unavailable by the requested names in Codex — build-awwwards-quality-sites, frontend-design, audit-ai-design-slop, no-ai-design-slop, unslop, gsap, mengto-skills, video-to-superprompt, tailwindcss, gstack-qa, gstack-review, iterate-until-verified, workflow-progress-screenshots and workflow-score-to-target. Used the installed GSAP and Tailwind libraries, Playwright, axe and manual review.
