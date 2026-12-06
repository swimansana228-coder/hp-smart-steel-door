import type { Metadata } from "next";
import { ServiceDivisionPageView } from "@/components/sections/ServiceDivisionPageView";
import { siteConfig } from "@/config/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Steel Lorry Bodies",
  description:
    "Custom commercial steel lorry bodies fabricated in Kurundugahahetekma, Yakkatuwa, Sri Lanka with in-house steel bending, welding, drop-side panels, and chassis fitment.",
  alternates: {
    canonical: "/steel-lorry-bodies",
  },
  openGraph: {
    title: `Steel Lorry Bodies | ${siteConfig.companyName}`,
    description:
      "Custom commercial steel lorry bodies fabricated in Sri Lanka with in-house metal bending, forming, and welding.",
    url: "/steel-lorry-bodies",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

export default function SteelLorryBodiesPage() {
  return <ServiceDivisionPageView categoryKey="steel-lorry-bodies" />;
}
