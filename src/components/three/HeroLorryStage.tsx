"use client";

import dynamic from "next/dynamic";
import type { HeroLorryAssemblySceneProps } from "@/components/three/HeroLorryAssemblyScene";

/**
 * Client-only lazy-loaded wrapper for the Signature 3D Hero Lorry-Body Assembly.
 * Renders the supplied fallback seamlessly during SSR and chunk load so CLS is 0.
 */
const DynamicHeroLorryAssemblyScene = dynamic(
  () =>
    import("@/components/three/HeroLorryAssemblyScene").then(
      (mod) => mod.HeroLorryAssemblyScene
    ),
  { ssr: false }
);

export function HeroLorryStage(props: HeroLorryAssemblySceneProps) {
  return <DynamicHeroLorryAssemblyScene {...props} />;
}

