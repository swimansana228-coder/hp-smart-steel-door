import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { PlaceholderTag } from "@/components/ui/PlaceholderTag";

/**
 * Phase 1 Foundation Stage:
 * Demonstrates the Creative Industrial Luxury design system, official emblem preservation
 * across dark and clean white surfaces, and structural section anchors awaiting Phase 2 homepage approval.
 */
export default function HomePage() {
  const plannedSections = [
    {
      id: "about",
      index: "02",
      title: "About Us",
      surface: "Clean White Editorial Section",
      summary:
        "Reserved for authentic company background, workshop capabilities, and steel bending craftsmanship once verified details are supplied.",
    },
    {
      id: "services",
      index: "03",
      title: "Services",
      surface: "Deep Charcoal Architectural Showcase",
      summary:
        "Custom Lorry Body Manufacturing, Steel Door Manufacturing, Aluminium Fabrication, and Bathroom Solutions.",
    },
    {
      id: "projects",
      index: "04",
      title: "Our Projects",
      surface: "Editorial Photography Gallery",
      summary:
        "Reserved for real manufacturing photography and completed fabrication work without stock clichés.",
    },
    {
      id: "why-choose-us",
      index: "05",
      title: "Why Choose Us",
      surface: "Clean White Engineering Proof",
      summary:
        "Structural precision, custom fabrication tolerances, material durability, and dependable Sri Lankan manufacturing.",
    },
    {
      id: "contact",
      index: "06",
      title: "Contact Us",
      surface: "Direct Customer Enquiry Architecture",
      summary:
        "Customer enquiry form and direct factory/showroom contact channels (awaiting official contact details).",
    },
  ] as const;

  return (
    <>
      {/* 01 / Home — Architectural Foundation Stage (Dark Charcoal Canvas) */}
      <section
        id="home"
        className="relative overflow-hidden border-b border-white/10 bg-carbon-950 bg-architectural-grid-dark py-20 sm:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-0 h-[420px] w-[420px] bg-forge-glow blur-3xl"
        />

        <Container className="relative">
          <div className="inline-flex items-center gap-2.5 border border-white/10 bg-carbon-900/90 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-industrial text-steel-300">
            <span className="h-2 w-2 bg-forge-500" aria-hidden="true" />
            <span>Phase 01 • Architecture & Design Foundation Initialized</span>
          </div>

          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-display text-4xl font-bold tracking-editorial text-white sm:text-5xl lg:text-6xl">
                <span className="text-metallic">{siteConfig.companyName}</span>
              </h1>
              <p className="mt-4 font-mono text-xs uppercase tracking-industrial text-forge-400 sm:text-sm">
                {siteConfig.tagline}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-steel-300 sm:text-lg">
                Creative Industrial Luxury design foundation, Next.js App Router
                architecture, official company emblem assets, and reusable
                navigation and footer components are configured and ready for
                homepage design approval.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button href="/#services" variant="primary" size="lg">
                  Explore Planned Structure
                </Button>
                <Button href="/#brand-foundation" variant="metallic" size="lg">
                  Inspect Brand Foundation
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="border border-white/10 bg-carbon-900/90 p-6 shadow-industrial-card">
                <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-400">
                  Core Manufacturing Scope
                </p>
                <ul className="mt-4 divide-y divide-white/[0.08]">
                  {siteConfig.divisions.map((division) => (
                    <li
                      key={division.id}
                      className="flex items-center justify-between py-3 text-sm text-steel-100"
                    >
                      <span>{division.title}</span>
                      <span className="font-mono text-xs text-forge-400">
                        {division.index}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Clean White Editorial Contrast & Official Logo Verification Band */}
      <section
        id="brand-foundation"
        className="border-b border-carbon-950/10 bg-white bg-architectural-grid-light py-16 text-carbon-950 sm:py-24"
      >
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-industrial text-forge-600">
                Visual Identity & Brand Lockup
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-carbon-950 sm:text-3xl">
                Official Emblem Preserved Across Dark & Clean White Surfaces
              </h2>
            </div>
            <PlaceholderTag
              theme="light"
              text="Awaiting approval before full homepage design"
            />
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Dark Charcoal Surface Lockup Preview */}
            <div className="flex flex-col justify-between rounded-sm border border-carbon-950/10 bg-carbon-950 p-8 sm:p-10 text-white">
              <span className="font-mono text-[11px] uppercase tracking-industrial text-steel-400">
                01 / Deep Charcoal Surface (#090A0C)
              </span>
              <div className="my-8">
                <BrandLogo theme="dark" layout="stacked" size="lg" asLink={false} />
              </div>
              <p className="text-xs text-steel-400">
                Original metallic steel emblem rendered at exact native proportions
                with transparent cutouts and zero shape modification.
              </p>
            </div>

            {/* Clean White Surface Lockup Preview */}
            <div className="flex flex-col justify-between rounded-sm border border-carbon-950/15 bg-steel-50 p-8 sm:p-10 text-carbon-950">
              <span className="font-mono text-[11px] uppercase tracking-industrial text-steel-500">
                02 / Clean White Editorial Surface (#F8F9FB)
              </span>
              <div className="my-8">
                <BrandLogo theme="light" layout="stacked" size="lg" asLink={false} />
              </div>
              <p className="text-xs text-steel-500">
                High-contrast architectural presentation pairing Space Grotesk
                headings, Plus Jakarta Sans body copy, and JetBrains Mono specs.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Structural Section Anchors (02 About Us -> 06 Contact Us) */}
      <div className="divide-y divide-white/[0.08] bg-carbon-950">
        {plannedSections.map((section) => (
          <section key={section.id} id={section.id} className="py-12 sm:py-14">
            <Container className="grid gap-4 md:grid-cols-12 md:items-center">
              <div className="md:col-span-4">
                <span className="font-mono text-xs text-forge-500">
                  SECTION {section.index}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold uppercase tracking-wide text-white">
                  {section.title}
                </h2>
              </div>
              <div className="md:col-span-5">
                <p className="text-sm leading-relaxed text-steel-400">
                  {section.summary}
                </p>
              </div>
              <div className="md:col-span-3 md:text-right">
                <span className="inline-block border border-white/10 bg-carbon-900 px-3 py-1 font-mono text-[11px] text-steel-300">
                  {section.surface}
                </span>
              </div>
            </Container>
          </section>
        ))}
      </div>
    </>
  );
}
