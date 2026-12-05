"use client";

import dynamic from "next/dynamic";
import type { MetalBendingSceneProps } from "@/components/three/MetalBendingScene";

/**
 * Client-only lazy-loaded wrapper for the Conceptual 3D Metal Bending Studio Scene.
 */
const DynamicMetalBendingScene = dynamic(
  () =>
    import("@/components/three/MetalBendingScene").then(
      (mod) => mod.MetalBendingScene
    ),
  { ssr: false }
);

export function MetalBendingStage(props: MetalBendingSceneProps) {
  return <DynamicMetalBendingScene {...props} />;
}
