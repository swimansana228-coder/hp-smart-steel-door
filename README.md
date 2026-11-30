# H.P. Smart Steel Door (Pvt) Ltd. — Corporate Website

Official corporate website for **H.P. Smart Steel Door (Pvt) Ltd.** (*"Door Manufacturers & Steel Bending"*), Sri Lanka.

## Approved Categories
1. Steel Lorry Bodies
2. Aluminium Lorry Bodies
3. Bathroom Doors
4. Room Doors & Windows

Source of truth: `src/config/categories.ts` and `OfficialCategoryKey` in `src/types/index.ts`.

## Photographs
- Public company photographs: `public/images/projects/`.
- Steel Lorry Bodies photo list (stage, titles, publish status): `src/config/steelLorryPhotos.ts`.
- Internal source manifest (original filenames, not served by the site): `asset-sources/steel-lorry-bodies/manifest.json`.
- Held photos and registration-plate originals stay in `asset-sources/**/private/` (git-ignored, never in `public/`). Only plate-redacted copies are published.

## Design Direction
**Creative Industrial Luxury** — Deep charcoal/obsidian surfaces (`#090A0C`), metallic brushed silver (`#DCE0E7` / `#8E97A6`), industrial forge orange accents (`#EA580C`), clean white architectural sections (`#FFFFFF` / `#F8F9FB`), and editorial typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).

## Branding Preservation
- Archival source emblem: `public/images/logo-source.png` (untouched).
- Web-optimized transparent emblem: `public/images/logo-emblem.png` & `public/images/logo-emblem.webp` (exact geometry, proportions, and metallic shading preserved).

## Local Development

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:3000)
npm run dev

# Run TypeScript check, ESLint, and production build
npm run typecheck
npm run lint
npm run build
```
