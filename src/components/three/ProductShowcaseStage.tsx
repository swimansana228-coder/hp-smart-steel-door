"use client";

import dynamic from "next/dynamic";
import type { ProductShowcaseSceneProps } from "@/components/three/ProductShowcaseScene";

/**
 * Client-only lazy-loaded wrapper for the three Conceptual 3D Product Showcases
 * (Steel Lorry Bodies, Aluminium Lorry Bodies, and Framed Bathroom Doors).
 */
const DynamicProductShowcaseScene = dynamic(
  () =>
    import("@/components/three/ProductShowcaseScene").then(
      (mod) => mod.ProductShowcaseScene
    ),
  { ssr: false }
);

export function ProductShowcaseStage(props: ProductShowcaseSceneProps) {
  return <DynamicProductShowcaseScene {...props} />;
}
