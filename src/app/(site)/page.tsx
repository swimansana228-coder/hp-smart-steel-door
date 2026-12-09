import { HeroSection, type HeroFeaturePhoto } from "@/components/sections/HeroSection";
import { AboutSection, type WorkshopStripPhoto } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { WorkProcessSection } from "@/components/sections/WorkProcessSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getPortfolio, type PortfolioData } from "@/lib/portfolio/getPortfolio";

/**
 * Re-render at most every 5 minutes; CMS publish/unpublish actions also call
 * revalidatePath("/") so changes appear immediately without a redeploy.
 */
export const revalidate = 300;

/**
 * Selects up to 4 real published landscape Steel Lorry Body photographs from
 * live Supabase CMS (strictly prioritizing featured completed builds with zero
 * customer registration plates) for the flagship Hero 2.5D stage.
 * Leads with published welding activity ahead of finished deck details so
 * the Hero and Services Chapter 01 open with distinct visual compositions.
 */
function selectHeroFeaturedPhotos(
  portfolio: PortfolioData
): readonly HeroFeaturePhoto[] {
  if (portfolio.source !== "cms") {
    return [];
  }

  const landscapeSteel = portfolio.slots.filter(
    (slot): slot is typeof slot & { readonly imageSrc: string } =>
      slot.category === "steel-lorry-bodies" &&
      !slot.isPlaceholder &&
      Boolean(slot.imageSrc) &&
      (slot.width ?? 0) > (slot.height ?? 0)
  );

  const featuredCompleted = landscapeSteel.filter(
    (s) => s.isFeatured && s.stage === "completed"
  );

  // Prefer pure metalwork/cargo-deck framing first when multiple featured builds exist
  const orderedFeatured = [
    ...featuredCompleted.filter((s) =>
      /checker|deck|headboard/i.test(s.title)
    ),
    ...featuredCompleted.filter(
      (s) => !/checker|deck|headboard/i.test(s.title)
    ),
  ];

  // Also include clean unplated workshop fabrication tub/welding builds as optional 4th slide
  const cleanFabricationHighlight = landscapeSteel.filter(
    (s) =>
      s.stage === "fabrication" &&
      /welding|press-brake|fabricated drop-side/i.test(s.title)
  );

  const prioritized = [
    ...cleanFabricationHighlight.filter((s) => /welding/i.test(s.title)),
    ...orderedFeatured,
    ...cleanFabricationHighlight,
    ...landscapeSteel.filter((s) => s.isFeatured && s.stage !== "completed"),
  ];

  const seen = new Set<string>();
  const unique = prioritized.filter((slot) => {
    if (seen.has(slot.id)) return false;
    seen.add(slot.id);
    return true;
  });

  return unique.slice(0, 4).map((slot) => ({
    id: slot.id,
    src: slot.imageSrc,
    alt: slot.imageAlt,
    width: slot.width ?? 1600,
    height: slot.height ?? 1200,
    title: slot.title,
    caption:
      slot.stage === "completed"
        ? "Steel Lorry Bodies · Completed workshop build"
        : "Steel Lorry Bodies · Yakkatuwa fabrication bay",
  }));
}

/**
 * Selects real landscape workshop-fabrication photographs from the live
 * Supabase CMS for the About workshop strip and Work Process fabrication stage.
 */
function selectWorkshopFabricationPhotos(
  portfolio: PortfolioData
): readonly WorkshopStripPhoto[] {
  if (portfolio.source !== "cms") {
    return [];
  }

  const fabricationLandscape = portfolio.slots.filter(
    (slot): slot is typeof slot & { readonly imageSrc: string } =>
      slot.stage === "fabrication" &&
      !slot.isPlaceholder &&
      Boolean(slot.imageSrc) &&
      (slot.width ?? 0) > (slot.height ?? 0)
  );

  const mapPhoto = (
    slot: (typeof fabricationLandscape)[number]
  ): WorkshopStripPhoto => ({
    id: slot.id,
    src: slot.imageSrc,
    alt: slot.imageAlt,
    width: slot.width ?? 1600,
    height: slot.height ?? 1200,
    title: slot.title,
    summary: slot.summary,
  });

  return fabricationLandscape.slice(0, 6).map(mapPhoto);
}

/**
 * Selects up to 3 distinct fabrication-process photographs (prioritizing active
 * welding, press-brake forming, and fabricated body assembly) for WorkProcessSection.
 */
function selectProcessBayPhotos(
  portfolio: PortfolioData,
  fallbackWorkshopPhotos: readonly WorkshopStripPhoto[]
): readonly WorkshopStripPhoto[] {
  if (portfolio.source !== "cms") {
    return fallbackWorkshopPhotos.slice(0, 3);
  }

  const fabricationLandscape = portfolio.slots.filter(
    (slot): slot is typeof slot & { readonly imageSrc: string } =>
      slot.stage === "fabrication" &&
      !slot.isPlaceholder &&
      Boolean(slot.imageSrc) &&
      (slot.width ?? 0) > (slot.height ?? 0)
  );

  const prioritized = [
    ...fabricationLandscape.filter((s) =>
      /welding|press-brake|forming|fabricated drop-side/i.test(s.title)
    ),
    ...fabricationLandscape.filter(
      (s) => !/welding|press-brake|forming|fabricated drop-side/i.test(s.title)
    ),
  ];

  const seen = new Set<string>();
  const unique = prioritized.filter((slot) => {
    if (seen.has(slot.id)) return false;
    seen.add(slot.id);
    return true;
  });

  return unique.slice(0, 3).map((slot) => ({
    id: slot.id,
    src: slot.imageSrc,
    alt: slot.imageAlt,
    width: slot.width ?? 1600,
    height: slot.height ?? 1200,
    title: slot.title,
    summary: slot.summary,
  }));
}

/**
 * Official customer-facing homepage for H.P. Smart Steel Door (Pvt) Ltd.
 */
export default async function HomePage() {
  const portfolio = await getPortfolio();
  const heroPhotos = selectHeroFeaturedPhotos(portfolio);
  const workshopPhotos = selectWorkshopFabricationPhotos(portfolio);
  const processBayPhotos = selectProcessBayPhotos(portfolio, workshopPhotos);

  return (
    <>
      <HeroSection
        divisions={portfolio.divisions}
        heroPhoto={heroPhotos[0] ?? null}
        heroPhotos={heroPhotos}
      />
      <AboutSection workshopPhotos={workshopPhotos.slice(0, 3)} />
      <ServicesSection divisions={portfolio.divisions} />
      <ProjectsSection slots={portfolio.slots} />
      <WorkProcessSection workshopPhotos={processBayPhotos} />
      <WhyChooseUsSection />
      <ContactSection />
    </>
  );
}
