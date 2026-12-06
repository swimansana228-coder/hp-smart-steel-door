import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  MessageCircle,
  Phone,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { ContactSection } from "@/components/sections/ContactSection";
import {
  ServiceCategoryGalleryClient,
  ServiceHeroPhotoStage,
} from "@/components/sections/ServiceDivisionClientMedia";
import { Button } from "@/components/ui/Button";
import { getPortfolio } from "@/lib/portfolio/getPortfolio";
import {
  buildBreadcrumbJsonLd,
  buildServicePageJsonLd,
  SERVICE_PAGE_PATHS,
} from "@/lib/seo/structuredData";
import type { OfficialCategoryKey } from "@/types";

/**
 * Shared server-rendered division landing page powering:
 * - /steel-lorry-bodies
 * - /aluminium-lorry-bodies
 * - /bathroom-doors
 *
 * Uses the exact same Supabase CMS data pipeline (`getPortfolio()`) as the
 * homepage and `/admin` panel, with zero fabricated claims or specifications.
 */
export async function ServiceDivisionPageView({
  categoryKey,
}: {
  readonly categoryKey: OfficialCategoryKey;
}) {
  const portfolio = await getPortfolio();
  const division =
    portfolio.divisions.find((d) => d.categoryKey === categoryKey) ??
    siteConfig.divisions.find((d) => d.categoryKey === categoryKey) ??
    siteConfig.divisions[0];

  const categorySlots = portfolio.slots.filter(
    (slot) => slot.category === categoryKey
  );
  const confirmedPhotoCount = categorySlots.filter(
    (s) => Boolean(s.imageSrc) && !s.isPlaceholder
  ).length;

  const otherDivisions = portfolio.divisions.filter(
    (d) => d.categoryKey !== categoryKey
  );

  const serviceJsonLd = buildServicePageJsonLd(division);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: division.title, path: SERVICE_PAGE_PATHS[categoryKey] },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Dark Architectural Division Hero (Navbar stays seamless matte charcoal via #home id) */}
      <section
        id="home"
        className="relative overflow-hidden border-b border-white/10 bg-charcoal-950 text-ink-dark-primary"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(212,218,227,0.09),transparent_72%)]"
        />

        <Container className="relative pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24">
          {/* Accessible Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-ink-dark-muted"
          >
            <Link
              href="/"
              className="inline-flex min-h-9 items-center gap-1.5 text-ink-dark-secondary transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" aria-hidden="true" />
            <span className="font-medium text-white">{division.title}</span>
          </nav>

          <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Narrative (6 cols) */}
            <div className="min-w-0 lg:col-span-6">
              <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary">
                <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
                <span>{division.eyebrow}</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-medium leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-5xl">
                {division.title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-ink-dark-secondary sm:text-lg">
                {division.description}
              </p>

              {/* Centered mobile / inline desktop CTAs */}
              <div className="mx-auto mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mx-0 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  href="#contact"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <span>Request an enquiry</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </Button>

                <a
                  href={siteConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-charcoal-900 px-5 text-sm font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-charcoal-850 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-forge-400" strokeWidth={1.5} aria-hidden="true" />
                  <span>WhatsApp workshop</span>
                </a>

                <a
                  href={siteConfig.contact.telephoneHref}
                  className="inline-flex min-h-11 items-center justify-center gap-2 px-2 text-sm font-medium tabular-nums text-ink-dark-secondary hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{siteConfig.contact.telephone}</span>
                </a>
              </div>
            </div>

            {/* Right 2.5D Real-Photography Division Stage (6 cols) */}
            <div className="min-w-0 lg:col-span-6">
              <ServiceHeroPhotoStage division={division} />
            </div>
          </div>
        </Container>
      </section>

      {/* Fabrication Scope & Workshop Build Guide */}
      <section className="border-b border-workshop-rule bg-workshop-concrete py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="rounded-2xl border border-workshop-rule bg-workshop-white p-6 sm:p-8 lg:col-span-4">
              <p className="text-xs font-medium text-forge-600">
                Fabrication scope
              </p>
              <h2 className="mt-2 font-display text-xl font-medium text-ink-primary">
                {division.heading}
              </h2>
              <ul className="mt-5 divide-y divide-workshop-rule-subtle border-y border-workshop-rule">
                {division.applications.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 py-3 text-sm leading-relaxed text-ink-secondary"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-forge-600"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-workshop-rule bg-workshop-white p-6 sm:p-8 lg:col-span-4">
              <p className="text-xs font-medium text-ink-muted">
                How we build
              </p>
              <h2 className="mt-2 font-display text-xl font-medium text-ink-primary">
                Workshop process
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {division.buildGuide.summary}
              </p>
              <ol className="mt-5 space-y-3">
                {division.buildGuide.workflowSteps.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-charcoal-950 font-mono text-xs text-white">
                      0{idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-charcoal-850 bg-charcoal-950 p-6 text-ink-dark-primary sm:p-8 lg:col-span-4">
              <p className="text-xs font-medium text-forge-400">
                Before you enquire
              </p>
              <h2 className="mt-2 font-display text-xl font-medium text-white">
                Helpful details to share
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-dark-secondary">
                Sharing these practical details helps our Yakkatuwa workshop team
                advise on fabrication scope accurately:
              </p>
              <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {division.buildGuide.helpfulToShare.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-3 py-3 text-sm leading-relaxed text-ink-dark-secondary"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-forge-400"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Live Supabase CMS Photography Gallery for this Division */}
      <section className="border-b border-workshop-rule bg-workshop-white py-16 sm:py-24">
        <Container>
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-secondary">
                <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
                <span>Real workshop photography</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">
                {division.title} portfolio
                {confirmedPhotoCount > 0 && (
                  <span className="ml-2.5 font-mono text-base font-normal tabular-nums text-ink-muted">
                    ({confirmedPhotoCount})
                  </span>
                )}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Authentic workshop photographs published directly from our
                Kurundugahahetekma, Yakkatuwa fabrication bay. Select any image
                to inspect full screen.
              </p>
            </div>
          </div>

          <ServiceCategoryGalleryClient
            division={division}
            slots={categorySlots}
          />
        </Container>
      </section>

      {/* Cross-links to the other two official divisions */}
      <section className="border-b border-workshop-rule bg-workshop-white py-12 sm:py-16">
        <Container>
          <h2 className="font-display text-xl font-medium text-ink-primary">
            Explore our other manufacturing divisions
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {otherDivisions.map((other) => (
              <Link
                key={other.id}
                href={SERVICE_PAGE_PATHS[other.categoryKey]}
                className="group flex items-center justify-between gap-4 rounded-xl border border-workshop-rule bg-workshop-concrete p-5 transition-colors duration-150 hover:border-charcoal-950"
              >
                <div className="min-w-0">
                  <p className="font-display text-lg font-medium text-ink-primary">
                    {other.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-secondary">
                    {other.shortDescription}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-5 w-5 shrink-0 text-ink-muted transition-colors group-hover:text-forge-600"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Dedicated Pre-Selected Live Enquiry Form */}
      <ContactSection
        defaultService={categoryKey}
        heading={`Enquire about ${division.title}`}
      />
    </>
  );
}
