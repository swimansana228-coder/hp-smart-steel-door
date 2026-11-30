import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Admin CMS", template: "%s · Admin CMS" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

/** Private staff area. Public header/footer are not rendered here. */
export default function AdminRootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="min-h-dvh bg-carbon-950 text-steel-100">{children}</div>;
}
