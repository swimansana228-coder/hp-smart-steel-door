import type { ReactNode } from "react";
import "@fontsource/barlow-condensed/latin-700.css";
import "./public.css";
import { MotionPreferences } from "@/components/motion/MotionPreferences";
import { ScrollEntrances } from "@/components/motion/GsapMotion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { buildLocalBusinessJsonLd } from "@/lib/seo/structuredData";

/**
 * Public website chrome (header, footer, and verified LocalBusiness JSON-LD).
 * Kept scoped to `(site)` so `/admin` retains its dark layout untouched.
 */
export default function SiteLayout({ children }: Readonly<{ children: ReactNode }>) {
  const localBusinessJsonLd = buildLocalBusinessJsonLd();

  return (
    <MotionPreferences>
      <div className="public-site flex min-h-dvh flex-col bg-workshop-white text-ink-primary">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <Navbar />
        <ScrollEntrances />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </MotionPreferences>
  );
}
