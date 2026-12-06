import type { Metadata } from "next";
import { ServiceDivisionPageView } from "@/components/sections/ServiceDivisionPageView";
import { siteConfig } from "@/config/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Bathroom Doors",
  description:
    "Custom-framed bathroom doors manufactured in Sri Lanka by H.P. Smart Steel Door (Pvt) Ltd., featuring decorative scenic upper panels and durable framed construction.",
  alternates: {
    canonical: "/bathroom-doors",
  },
  openGraph: {
    title: `Bathroom Doors | ${siteConfig.companyName}`,
    description:
      "Framed bathroom doors with decorative upper panels manufactured in Kurundugahahetekma, Yakkatuwa, Sri Lanka.",
    url: "/bathroom-doors",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

export default function BathroomDoorsPage() {
  return <ServiceDivisionPageView categoryKey="bathroom-doors" />;
}
