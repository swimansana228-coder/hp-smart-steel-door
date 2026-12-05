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
 * Picks the best suitable published Steel Lorry Body photograph from the live
 * Supabase CMS (preferring featured, completed, landscape photographs so the
 * hero frame preserves natural proportions without awkward cropping).
 * Falls back cleanly to `null` so HeroSection renders `workshop-interior.png`.
 */
function selectHeroSteelLorryPhoto(portfolio: PortfolioData): HeroFeaturePhoto | null {
  if (portfolio.source !== "cms") {
    return null;
  }

  const landscapeSteel = portfolio.slots.filter(
    (slot): slot is typeof slot & { readonly imageSrc: string } =>
      slot.category === "steel-lorry-bodies" &&
      !slot.isPlaceholder &&
      Boolean(slot.imageSrc) &&
      (slot.width ?? 0) > (slot.height ?? 0)
  );

  const chosen =
    landscapeSteel.find((s) => s.isFeatured && s.stage === "completed") ??
    landscapeSteel.find((s) => s.isFeatured) ??
    landscapeSteel.find((s) => s.stage === "completed") ??
    landscapeSteel[0];

  if (!chosen) return null;

  return {
    src: chosen.imageSrc,
    alt: chosen.imageAlt,
    width: chosen.width ?? 1600,
    height: chosen.height ?? 1200,
    title: chosen.title,
    caption: "Steel Lorry Bodies · Completed workshop build",
  };
}

/**
 * Selects up to 3 real landscape workshop-fabrication photographs from the live
 * Supabase CMS for the About & Workshop editorial strip.
 */
function selectWorkshopFabricationPhotos(
  portfolio: PortfolioData
): readonly WorkshopStripPhoto[] {
  if (portfolio.source !== "cms") {
    return [];
  }

  return portfolio.slots
    .filter(
      (slot): slot is typeof slot & { readonly imageSrc: string } =>
        slot.stage === "fabrication" &&
        !slot.isPlaceholder &&
        Boolean(slot.imageSrc) &&
        (slot.width ?? 0) > (slot.height ?? 0)
    )
    .slice(0, 3)
    .map((slot) => ({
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
  const heroPhoto = selectHeroSteelLorryPhoto(portfolio);
  const workshopPhotos = selectWorkshopFabricationPhotos(portfolio);

  return (
    <>
      <HeroSection divisions={portfolio.divisions} heroPhoto={heroPhoto} />
      <AboutSection workshopPhotos={workshopPhotos} />
      <ServicesSection divisions={portfolio.divisions} />
      <ProjectsSection slots={portfolio.slots} />
      <WorkProcessSection />
      <WhyChooseUsSection />
      <ContactSection />
    </>
  );
}
