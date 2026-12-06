import type { ReactNode } from "react";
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
    <div className="flex min-h-dvh flex-col bg-workshop-white text-ink-primary">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
