import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getPortfolio } from "@/lib/portfolio/getPortfolio";

/**
 * Re-render at most every 5 minutes; CMS publish/unpublish actions also call
 * revalidatePath("/") so changes appear immediately without a redeploy.
 */
export const revalidate = 300;

/**
 * Official customer-facing homepage for H.P. Smart Steel Door (Pvt) Ltd.
 */
export default async function HomePage() {
  const portfolio = await getPortfolio();
  return (
    <>
      <HeroSection divisions={portfolio.divisions} />
      <AboutSection />
      <ServicesSection divisions={portfolio.divisions} />
      <ProjectsSection slots={portfolio.slots} />
      <WhyChooseUsSection />
      <ContactSection />
    </>
  );
}
