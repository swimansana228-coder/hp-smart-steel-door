import { HeroSection, type HeroFeaturePhoto } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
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
 * Returns `null` when no suitable CMS photo is available so HeroSection falls
 * back cleanly to the authentic `workshop-interior.png` photograph.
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
 * Official customer-facing homepage for H.P. Smart Steel Door (Pvt) Ltd.
 */
export default async function HomePage() {
  const portfolio = await getPortfolio();
  const heroPhoto = selectHeroSteelLorryPhoto(portfolio);

  return (
    <>
      <HeroSection divisions={portfolio.divisions} heroPhoto={heroPhoto} />
      <AboutSection />
      <ServicesSection divisions={portfolio.divisions} />
      <ProjectsSection slots={portfolio.slots} />
      <WhyChooseUsSection />
      <ContactSection />
    </>
  );
}
