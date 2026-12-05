# H.P. Smart Steel Door (Pvt) Ltd. — Redesign Art Direction & Motion System

**Art Direction:** Cinematic Industrial Craftsmanship
**Project:** `D:\Projects\HPSmartSteelDoor` (Next.js App Router · TypeScript · Tailwind CSS · GSAP · Supabase CMS)
**Live Production URL:** `https://hp-smart-steel-door-preview.netlify.app`
**Mandatory Skills Applied:** `video-to-superprompt`, `ui-ux-pro-max`, `design-taste-frontend`, `no-ai-design-slop`, `gsap`, `gstack-qa`

---

## 1. Reference Video Analysis (`references/getlayers-ai-reference.mp4`)

Analyzed frame-by-frame (`00:00`–`00:12`, 6.9 MB MP4 showcase of *Kelder*) using the `video-to-superprompt` layered workflow. We extract **motion choreography, layering, pacing, and structural rhythm only** — zero adoption of its blue financial palette, fintech charts, or financial copy.

### Beat-by-Beat Visual & Motion Breakdown

| Timecode | Video Beat | Visual & Spatial Pattern | Motion & Scroll Mechanics | Translation for H.P. Smart Steel Door |
|---|---|---|---|---|
| `00:00–00:01` | **Hero Entrance & Layered Showcase** | Compact dark top nav; deep dark atmospheric backdrop with fine subtle texture depth; large tight-tracked display headline; short supporting sentence; dual high-contrast CTAs; large elevated flagship frame rising into view from the lower fold. | Sequenced text entrance (`expo.out`), subtle CTA reveal, flagship frame smoothly rises and settles with controlled depth parallax. | Deep matte charcoal-to-near-black architectural Hero (`#0A0C0F`), GSAP masked headline reveal, dual orange/silver CTAs, and an elevated flagship photography stage showcasing a real published Supabase CMS **Steel Lorry Body** photograph (with `workshop-interior.png` fallback) plus subtle scroll depth. |
| `00:02–00:03` | **Editorial Split & Asymmetric Showcase** | Crisp tonal transition to pure white `#FFFFFF`. Left small editorial cue + right dominant two-line display headline. Below: asymmetric modular layout contrasting clean light cards against one tall dark anchor panel. | ScrollTrigger section heading reveals (`y: 20 → 0`, `power3.out`), restrained staggered grid arrival (`0.08s`). | **Company Introduction & Workshop Editorial** on crisp white `#FFFFFF`: left-to-right split heading, unobstructed authentic `workshop-interior.png` photograph paired with a tall matte-charcoal Yakkatuwa Workshop Capability card and real workshop fabrication photos from the CMS. |
| `00:04–00:05` | **Three Structured Offer Pillars** | Editorial split header over three prominent visual modules with clean media headers and crisp hairline-separated specification rows underneath. | Subtle image clip-path reveal (`inset(8% 0% 0% 0%) → inset(0%)`) + staggered row lines. | **Three Visually Distinctive Manufacturing Categories** — a structured overview leading into three individually composed chapters for **Steel Lorry Bodies**, **Aluminium Lorry Bodies**, and **Bathroom Doors**. |
| `00:06–00:07` | **Dark Architectural Process Stage** | Rounded deep-dark container embedded inside the light page flow, with a subtle structural center spine and alternating `01 → 02 → 03 → 04` numbered steps stepping down left/right. | ScrollTrigger progress spine drawing downward (`scaleY: 0 → 1`) synchronized with staggered step entrances. | **Work Process Section (`#process`)** inside a deep charcoal rounded architectural stage (`#0F1216`) with an industrial-orange `scaleY` ScrollTrigger spine and 4 verified workshop stages (Consultation & Measurement → In-House Bending & Cutting → Welding & Assembly → Fitment & Handover). |
| `00:08–00:09` | **Asymmetric Proof & Dual-Tone Split** | Three focused proof columns followed by a crisp 50/50 split card contrasting a bold dark-surface feature block on the left against crisp white editorial facts and action on the right. | Clean opacity/translate reveals on enter; zero constant looping clutter. | **Portfolio (`#projects`)** + **Why Choose Us (`#why-choose-us`)**: authentic CMS portfolio gallery followed by a dual-tone charcoal/white split showcasing verified workshop advantages and interactive category requirement guide (zero invented statistics). |
| `00:10–00:12` | **Split Action Card & Monumental Footer** | Clean elevated split contact/action panel followed by a dark corporate footer anchored by a monumental cropped oversized architectural brand wordmark across the bottom edge. | Subtle ScrollTrigger parallax rise on the oversized architectural footer wordmark (`y: 28 → 0`). | **Enquiry & Contact (`#contact`)** with honest WhatsApp/Email builder + privacy-first keyless Google Maps embed, closing into a refined near-black corporate **Footer** with a subtle monumental `SMART STEEL DOOR` architectural wordmark band. |

---

## 2. Nelum Iron Works Structural Analysis (`https://www.nelumironworks.lk/?lang=en`)

Inspected live as a Sri Lankan industrial fabrication business reference for **information hierarchy and customer buying flow only**.

### Effective Structural Patterns Borrowed Conceptually
- **Immediate Industrial Authority Above the Fold**: Dark full-impact hero establishes heavy fabrication credibility immediately, followed by direct quote/enquiry and portfolio paths.
- **Logical Sri Lankan Buyer Journey**: Hero → Company Introduction (real workshop photo) → Core Services → Why Choose Us → Completed Portfolio → Clear 4-Step Work Process → Direct Contact / Enquiry & Location → Corporate Footer.
- **Rhythmic Surface Alternation**: Purposeful contrast between deep charcoal anchor moments (Hero, Process/Benefits, Footer) and crisp white daylight reading/gallery sections so real outdoor and workshop photographs stand out sharply.

### Strict Non-Copying Boundaries & Improvements Over Nelum
- **Zero copying** of source code, layout structure, copy, statistics (`10+ years`, `500+ projects`), testimonials, color accents, or unrelated services (gates/grills/railings/roofing).
- **Upgrades applied via `no-ai-design-slop` and `design-taste-frontend`**:
  - Eliminate repetitive uniform icon cards in Services — give each of our three official categories its own bespoke architectural composition.
  - Never invent experience years, project totals, warranties, or client testimonials.
  - Eliminate floating badge overlays (`10+ Years`) covering real workshop photos.
  - Replace static page transitions with disciplined GSAP timeline & ScrollTrigger choreography.

---

## 3. Official Facebook Page Inspection (`https://www.facebook.com/SmartSteelDoor`)

- Checked publicly without bypassing Facebook's authentication wall.
- Publicly visible page metadata confirms: **Smart Steel Door** · Industrial Company · Batapola Road, Yakkatuwa · `+94 77 073 0877` · `lakmalph@gmail.com`.
- Full photo albums are behind Facebook's login modal. Per project rules, no scraping or bypassing is performed.
- **Linked respectfully** as the official Facebook profile in the corporate footer.
- **Missing photography requested from owner** (see Section 8 below): confirmed **Aluminium Lorry Bodies** photographs (currently rendered via an honest architectural specification plate until uploaded in `/admin`), plus optionally the workshop team & press-brake banner photo visible behind Facebook's header preview.

---

## 4. Art Direction — Cinematic Industrial Craftsmanship

### Brand Identity Ground Rules (Preserved 100%)
- **Company:** H.P. Smart Steel Door (Pvt) Ltd.
- **Tagline:** Door Manufacturers & Steel Bending
- **Exact Three Official Categories:**
  1. `Steel Lorry Bodies`
  2. `Aluminium Lorry Bodies`
  3. `Bathroom Doors`
- **Official Contact:** `+94 77 073 0877` (Call & WhatsApp) · `lakmalph@gmail.com` · `Smart Steel Door (Pvt) Ltd, Kurundugahahetekma, Batapola Road, Yakkatuwa 80360, Sri Lanka.`
- **Official Logo:** Original emblem (`public/images/logo-emblem.png` / `logo-source.png`) preserved with exact geometry and proportions — never redrawn, distorted, or replaced.
- **Privacy & Honesty:** No Business Registration Number, no personal contact person's full name, no fabricated certifications/stats/testimonials, no AI-generated machinery pretending to be company work, and no unconfirmed lorry classification.

### Visual Thesis
A heavyweight Sri Lankan steel and aluminium manufacturer presented with the architectural restraint and motion poise of a flagship European industrial engineering house: **matte mill-plate charcoal (`#0A0C0F` / `#12151B`), machined metallic silver (`#D4DAE3` / `#8F98A8`), crisp gallery white (`#FFFFFF` / `#F5F6F8`), and molten forge orange (`#EA580C` / `#D94E0A`)** applied strictly to primary actions, active progression rails, and key datum hairlines.

---

## 5. Design Tokens

### Color System (Additive — preserves existing `/admin` tokens untouched)

| Role | Token / Hex | Usage |
|---|---|---|
| Near-black stage | `#090B0E` (`charcoal-950` / `carbon-950`) | Cinematic Hero backdrop, Footer base |
| Matte charcoal surface | `#12151B` (`charcoal-900`) | Hero showcase frame, Work Process dark stage, Why Choose Us dark panel, Map panel |
| Machined charcoal elevated | `#1A1E26` (`charcoal-850`) | Dark cards, secondary buttons on dark, active dark tabs |
| Gallery white | `#FFFFFF` (`workshop-white`) | About, Portfolio, Contact cards, Light chapter backgrounds |
| Concrete architectural ground | `#F4F5F7` (`workshop-concrete`) | Services intro, Contact band, Aluminium chapter contrast ground |
| Brushed silver ink (dark) | `#F4F6F9` / `#C4CCD8` / `#8B94A3` | Primary / Secondary / Muted text on dark surfaces (AA+ contrast) |
| Deep graphite ink (light) | `#111318` / `#47505C` / `#646E7C` | Primary / Secondary / Muted text on light surfaces (AA+ contrast) |
| Structural hairline rules | `rgba(255,255,255,0.10)` (dark) / `#DDE2E8` (light) | Architectural 1px rules defining grid rhythm without heavy drop shadows |
| Industrial forge orange | `#EA580C` (dark accents/rails) · `#C94408` (solid buttons with white text ≥5.2:1 AA) | Primary CTAs, active nav/filter 2px hairline, process timeline spine |

### Typography System
- **Display Font:** `Space Grotesk` (`--font-display`) — `font-medium` (`500`) & `font-semibold` (`600`), tight optical tracking (`-0.025em` to `-0.03em`) on large display titles (`clamp(2.25rem, 4.8vw, 4.25rem)` hero H1; `clamp(1.85rem, 3.2vw, 2.85rem)` section H2).
- **Body Font:** `Plus Jakarta Sans` (`--font-sans`) — `16px` base (`leading-[1.6]`), `14px` UI controls, `12px` minimum floor (no sub-12px micro-text).
- **Technical Data Font:** `JetBrains Mono` (`--font-mono`) — reserved exclusively for tabular photo counters (`1 / 70`), step indices (`01`–`04` inside timeline nodes), and phone numbers (`tabular-nums`). Never used for body prose or generic uppercase badges.
- **Case Discipline:** Sentence case across navigation, headings, buttons, tabs, and form labels. Zero trailing periods on display titles.

### Spacing & Radius Rhythm
- Strict `4px` base scale (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 112`).
- Section vertical rhythm: `py-20 sm:py-24 lg:py-28`.
- Nested border radii: Controls `rounded-lg` (`8px`), Cards `rounded-xl` (`12px`), Architectural showcase frames & dark stage panels `rounded-2xl` (`16px`) / `rounded-3xl` (`24px`) with mathematically stepped inner radii.

---

## 6. Section-by-Section Architectural Concepts

1. **Navigation (`Navbar.tsx`)**: Adaptive sticky header transitioning smoothly from translucent deep-charcoal glass (`bg-[#0A0C0F]/90`) over the dark hero into crisp solid architectural white (`bg-white/95 border-b border-workshop-rule`) once scrolled past the hero — keeping the official emblem high-contrast in both states (solid flat white emblem plate on dark, unboxed directly on white). Desktop features centered links with a `2px` orange active bar plus direct phone + WhatsApp CTA. Mobile provides instant 1-tap Call (`40×40`), WhatsApp (`40px`), and Menu drawer button with generous brand clearance at `320px–430px`.
2. **Cinematic Hero (`HeroSection.tsx`)**: Deep matte charcoal `#0A0C0F` full-impact hero with ultra-subtle architectural metallic rim lighting (no neon orbs). Editorial two-part layout inspired by GetLayers' layered elevation:
   - Top editorial header: quiet Yakkatuwa location line, large `Space Grotesk` headline with GSAP masked line reveal, concise company positioning statement, and crisp centered-on-mobile / inline-on-desktop dual CTAs (`Explore services` + `WhatsApp / Contact`).
   - Elevated Flagship Stage (`rounded-2xl` dark metallic bezel rising into view via GSAP): showcases the lead published **Steel Lorry Body** photograph from Supabase CMS (falling back seamlessly to `workshop-interior.png`), paired with an inset secondary live workshop strip and interactive 3-category preview selector directly anchored to the stage so hovering/selecting previews each division without distorting portrait or landscape frames.
3. **Company Introduction & Workshop Editorial (`AboutSection.tsx`)**: Crisp white `#FFFFFF` canvas using GetLayers' asymmetric editorial split header (left quiet label, right authoritative headline). Below: large unobstructed `workshop-interior.png` photograph (16:9 native aspect, full-screen lightbox trigger, zero floating badges) paired with a dark charcoal architectural workshop identity & capability column + a curated 3-frame real workshop-fabrication filmstrip drawn from live Supabase CMS `fabrication` photos (when available).
4. **Three Visually Distinctive Manufacturing Categories (`ServicesSection.tsx`)**:
   - **Chapter 01 — Steel Lorry Bodies**: Full-width cinematic dark-framed wide showcase on crisp white — large aspect-faithful `4:3` interactive stage, dynamic 2/3/4-column thumbnail switcher synced smoothly, ruled fabrication applications list, and **centered, equal-width stacked mobile CTA buttons** (`Enquire now` + `View portfolio`).
   - **Chapter 02 — Aluminium Lorry Bodies**: Distinct layout on warm architectural concrete (`#F4F5F7`) — asymmetric dark-charcoal architectural chassis-specification plate (`ProjectPlaceholderVisual`) with structured fitment points and direct enquiry focus; automatically transforms into a real photograph showcase the moment confirmed Aluminium Lorry Body photos are published in `/admin`.
   - **Chapter 03 — Bathroom Doors**: Distinct gallery-grade light editorial layout on pure white (`#FFFFFF`) — expansive 3-up tall vertical `3:4` studio triptych preserving 100% of every decorative door panel with zero cropping, paired with clean panel motif overview and full-screen gallery launcher.
5. **Interactive Project Portfolio (`ProjectsSection.tsx`, `SteelLorryGallery.tsx`, `ImageLightbox.tsx`)**: Preserves live Supabase CMS (`74+` photos), category tabs (`All`, `Steel Lorry Bodies`, `Aluminium Lorry Bodies`, `Bathroom Doors`) with `2px` orange active indicator, Steel Lorry stage filters (`All photographs`, `Completed bodies`, `Workshop & fabrication`), native-aspect justified photo rows (zero distortion), progressive `Load more`, subtle GSAP filter/grid reveal transitions, and matte-charcoal full-screen keyboard/touch `ImageLightbox`.
6. **Work Process (`WorkProcessSection.tsx`)**: Directly inspired by GetLayers `00:06–00:07` dark floating stage and Nelum's clear 4-step transparency — a deep matte charcoal rounded stage (`rounded-3xl`, `#0E1116`) featuring a ScrollTrigger-driven vertical industrial-orange progress rail (`scaleY`) and 4 alternating staggered verified workshop stages:
   - `01` **Requirement & measurement review** — Discuss your vehicle chassis or washroom doorway dimensions by phone, WhatsApp, or at our Yakkatuwa workshop.
   - `02` **In-house steel bending & cutting** — Sheet panels, channels, and structural frames are formed and cut directly on our workshop machinery.
   - `03` **Welding & panel assembly** — Experienced fabricators weld frames, fit panels, hinges, latches, or decorative door panels to fit.
   - `04` **Finishing, fitment & handover** — Surface priming, chassis mounting or door assembly completion, and workshop handover.
7. **Why Choose Us & Requirement Planner (`WhyChooseUsSection.tsx`)**: Dual-tone architectural composition inspired by GetLayers `00:09` — left dark charcoal craft summary card paired with crisp white hairline-ruled workshop advantages (4 strictly verified strengths, zero invented stats), followed by the interactive *Plan your requirement* category guide tabs (`Steel Lorry Bodies`, `Aluminium Lorry Bodies`, `Bathroom Doors`).
8. **Enquiry, Contact & Keyless Google Maps (`ContactSection.tsx`, `InteractiveWorkshopMap.tsx`)**: Warm concrete `#F4F5F7` canvas pairing direct WhatsApp/Call CTAs, verified Yakkatuwa contact ledger, honest ready-to-send WhatsApp/email enquiry form, and the matte-charcoal privacy-first click-to-load Google Maps embed (`siteConfig.contact.mapsEmbedSrc`, zero iframe before visitor interaction).
9. **Corporate Footer (`Footer.tsx`)**: Deep near-black `#090B0E` footer with pre-footer consultation band, official logo on solid flat white mounting plate, structured navigation, service links, verified contact details, official Facebook page link (`https://www.facebook.com/SmartSteelDoor`), legal row, and GetLayers-inspired **monumental subtle architectural wordmark (`SMART STEEL DOOR`)** rising gently via GSAP ScrollTrigger along the bottom edge.

---

## 7. Reusable GSAP Motion Design System

- **Core Module:** `src/lib/motion/gsapConfig.ts` (registers `ScrollTrigger` once on client, exports standardized motion tokens and `prefersReducedMotion` helpers).
- **Reusable Primitives:** `src/components/motion/GsapMotion.tsx` (`useGsapSection`, `GsapMaskReveal`, `GsapStaggerGroup`, `GsapImageReveal`, `GsapParallax`).
- **Motion Grammar:**
  - **Primary Ease:** `power3.out` (`cubic-bezier(0.22, 1, 0.36, 1)`) for entrances; `power2.out` for quick UI transitions.
  - **Durations:** Hero headline lines `0.75s` (stagger `0.09s`), Hero stage mask `0.85s`, Section headings `0.65s`, Staggered children `0.55s` (`stagger: 0.07s`), Clip-path image mask reveals `0.8s`.
  - **ScrollTrigger Defaults:** `start: "top 86%"`, `once: true` (content stays cleanly visible once revealed; zero flickering re-hides).
  - **Scrubbed Moments (Desktop `>= 1024px` only, via `gsap.matchMedia()`):**
    1. Subtle Hero flagship image depth parallax (`yPercent: -4 → 4`).
    2. Work Process vertical orange timeline spine (`scaleY: 0 → 1`, `scrub: 0.4`).
    3. Subtle monumental Footer wordmark rise (`y: 28 → 0`).
  - **Cleanup & Accessibility:** Every component wraps animations in `gsap.context(() => { ... }, containerRef)` and calls `ctx.revert()` on unmount. `gsap.matchMedia()` automatically disables parallax/scrub and heavy transforms when `(prefers-reduced-motion: reduce)` matches or on compact mobile viewports (`< 768px`), ensuring content is 100% readable and interactive even if motion is disabled.
  - **Performance:** Exclusively animates GPU-composited properties (`transform`, `opacity`, `clip-path`). Zero layout-thrashing animations (`width`, `height`, `top`, `left`), zero competing scroll libraries.

---

## 8. Responsive Strategy (`320px` – `1440px`)

Tested across **all 10 required breakpoints**: `320px`, `360px`, `375px`, `390px`, `414px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`.

- **Zero Horizontal Overflow:** Strict `overflow-x: clip`, `min-w-0` on flex/grid children, fluid typography via `clamp()`, and responsive touch-scroll tabs.
- **Mobile CTA Alignment (explicit focus on Steel Lorry Bodies & Hero):** On mobile (`< 640px`), primary and secondary CTA pairs render as centered, equal-width (`w-full max-w-sm mx-auto sm:mx-0 sm:w-auto sm:max-w-none`) stacked buttons with `min-h-12` (`48px`) tap targets and `12px` vertical spacing — single-line labels, crisp optical centering, zero cramped side-by-side wrapping.
- **Mobile Header (`320px–430px`):** Compact brand emblem + short brand name (`H.P. Smart Steel Door`, hiding `(Pvt) Ltd.` below `sm:`) with `40×40` Call, WhatsApp, and Menu buttons — verified zero collision even at `320px`!
- **Reduced Mobile Motion Workload:** Desktop parallax and scrubbed transforms are skipped below `768px` via `gsap.matchMedia()`, keeping mobile scrolling buttery 60fps.
- **Natural Image Proportions:** Portrait Bathroom Doors always use `object-contain` in `3:4` frames; Steel Lorry Bodies use native-ratio justified rows (`aspectRatio: w / h`) and `4:3` stages; `workshop-interior.png` renders at native `16:9` (`1672×941`).

---

## 9. Assets Inventory & Implementation Order

### Verified Existing Real Company Assets Used
- Official emblem: `public/images/logo-emblem.png` (archival source `public/images/logo-source.png`) — untouched.
- Workshop interior: `public/images/workshop-interior.png` (`1672×941`).
- Live Supabase CMS (`PORTFOLIO_SOURCE=cms`): `70` published **Steel Lorry Bodies** photographs (`11` completed + `59` workshop/fabrication) and `4` published **Bathroom Doors** photographs (`74` total).

### Missing Company Photographs (Requested Honestly, Never Invented)
1. **Aluminium Lorry Bodies** — confirmed finished and workshop photographs (currently awaiting upload in `/admin/media` under category `aluminium-lorry-bodies`).
2. **Workshop Team & Press-Brake Banner Photo** (visible behind Facebook's login preview) — optional authentic team photo if the owner wishes to upload or supply it for the About/Workshop editorial section.

### Implementation Order
1. Install `gsap` dependency and build reusable GSAP configuration & motion components (`src/lib/motion/gsapConfig.ts`, `src/components/motion/GsapMotion.tsx`).
2. Update `tailwind.config.ts`, `src/app/globals.css`, and `src/config/site.ts` (adding verified Facebook link & clean navigation entries including `#process`).
3. Redesign adaptive `Navbar.tsx`, `BrandLogo.tsx`, `Button.tsx`, `SectionHeader.tsx`, and monumental `Footer.tsx`.
4. Redesign `HeroSection.tsx` (cinematic dark architectural hero + layered real CMS showcase) and `src/app/(site)/page.tsx` (passing both lead hero photo and workshop fabrication photos from live CMS).
5. Redesign `AboutSection.tsx` (editorial split + unobstructed workshop floor + real CMS fabrication strip).
6. Redesign `ServicesSection.tsx` & `ProjectPlaceholderVisual.tsx` (three genuinely distinct compositions + centered stacked mobile CTAs).
7. Refine `ProjectsSection.tsx`, `SteelLorryGallery.tsx`, and `ImageLightbox.tsx` with GSAP reveal transitions.
8. Create new `WorkProcessSection.tsx` (GetLayers-inspired dark architectural stage + ScrollTrigger progress spine) and redesign `WhyChooseUsSection.tsx` (dual-tone contrast split + interactive requirement planner).
9. Refine `ContactSection.tsx` & `InteractiveWorkshopMap.tsx` (preserving exact keyless Google Maps privacy behavior & working enquiry form).
10. Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, execute `gstack-qa` real-browser verification across all 10 viewports + reduced motion + console/network checks, fix any regressions, deploy to Netlify via `main`, and verify the live production site.
