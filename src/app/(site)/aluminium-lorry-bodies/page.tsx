import type { Metadata } from "next";
import { ServiceDivisionPageView } from "@/components/sections/ServiceDivisionPageView";
import { siteConfig } from "@/config/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Aluminium Lorry Bodies",
  description:
    "Custom commercial aluminium lorry bodies built in Sri Lanka by H.P. Smart Steel Door (Pvt) Ltd. for protected cargo delivery, clean panelling, and chassis-tailored fitment.",
  alternates: {
    canonical: "/aluminium-lorry-bodies",
  },
  openGraph: {
    title: `Aluminium Lorry Bodies | ${siteConfig.companyName}`,
    description:
      "Custom commercial aluminium lorry bodies built in Yakkatuwa, Sri Lanka for clean cargo transport and distribution.",
    url: "/aluminium-lorry-bodies",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

export default function AluminiumLorryBodiesPage() {
  return <ServiceDivisionPageView categoryKey="aluminium-lorry-bodies" />;
}
