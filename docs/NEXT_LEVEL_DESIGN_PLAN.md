# Industrial precision — crafted in steel

Product and fabrication service for commercial vehicle operators and customers fitting bathroom doors in Sri Lanka. Primary action — contact the workshop with chassis or opening dimensions.

## Audit before implementation

Inspected main at 3372b73, CLAUDE.md, the public Next layouts, portfolio mapping, navigation, GSAP and lightbox sources. Captured the four routes on Netlify and local Next production at 1440 and 390 in Chrome. In the live sample the first photo started around y=577 on desktop. At 390 the entrance still dimmed the CTAs and left the lower screen empty at capture. The centred sales copy repeated the navigation, address and category descriptions. Nested rounded frames, small grey type, CMS instructions, repeated authenticity claims and identical heading rows diluted the work. The long alternating process timeline spent half its width on whitespace.

The public RPC yielded 70 steel and four door pictures, no confirmed aluminium builds. Keep the existing source boundary, empty states and original emblem. Workshop views must be identified as such. No assumptions about unclassified vehicles. Keep static fallback and direct category, gallery, map and enquiry paths.

GSAP matchMedia scopes the photo layers well, but the 11-second infinite drift competes with scroll and pointer movement. Initial tile, group and section opacity tweens overlap. The lightbox supports arrows and swipe but lacks focus containment and restoration. OS reduced motion alone cannot serve a visitor who wants to turn effects off mid-visit.

## Composition and voice

Take the emphasis on industrial process and product scale from the [manufacturing design archive](https://www.webdesignawards.io/categories/manufacturing), using only company imagery. Use the existing charcoal, white and steel palette, orange for actions, active edges and heat. Pair a narrow heavy display face with existing sans text and mono counters. Speak as the workshop, name the material and operation, and give the customer a concrete next step.

- Home — one screen of workshop action, oversize left-aligned product names, two stable actions, manual photo controls and numbered service index. Small screens stack with photography visible.
- About — workshop equipment and working details, fewer declarations of authenticity.
- Services — steel panorama and build chooser, reversed aluminium workshop spread, portrait door collection. Keep direct enquiries and route links.
- Projects — image-first selected work, uncropped inspection, thumbnail strip, one transition per filter change, honest empty category.
- Process — sticky photography alongside a compact sequence of four operations. Keep native scroll and linear mobile reading order.
- Why and contact — retain the project planner, form and on-demand map. Keep text still, focus visible and buttons comfortably sized.
- Category routes — share display hierarchy, control treatment, lightbox and preferences.

## Motion and acceptance

Use readable staggered headline lines, a finite push, masked photo swaps, tablet-up scroll depth and fine-pointer response. Keep GSAP scopes reversible. A site-only preference must suppress decorative movement alongside system settings. Canvas sparks use a bounded pool of 80, capped DPR, elapsed time, natural cooling and idle shutdown. No spark work on touch-only devices, in forms, navigation, dialogs or admin.

Check all eleven requested widths, a short laptop, four routes, zero overflow, focus and keyboard escape, contact validation without sending customer data, gallery selection and loading, reduced motion, visibility and idle cleanup. Run lint, typecheck, tests and build. Compare Chrome lab LCP and CLS, with goals of 2500 ms and 0.1. Measure interaction latency against 200 ms as a lab proxy only. No field INP claim. Review screenshot evidence and score each dimension before release. Verify main SHA, Netlify publication and the live pages.
