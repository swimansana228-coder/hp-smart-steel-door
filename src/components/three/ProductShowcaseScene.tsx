"use client";

import { useCallback, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  ThreeStageCanvas,
  type ThreeSceneContext,
  type ThreeSceneController,
} from "@/components/three/ThreeStageCanvas";
import {
  applyMeshShadows,
  createStudioMaterials,
  disposeGeometriesInGroup,
  setupStudioEnvironment,
  type StudioMaterialPalette,
} from "@/lib/three/studioSetup";

export type ProductShowcaseVariant =
  | "steel-lorry"
  | "aluminium-lorry"
  | "bathroom-door";

export interface ProductShowcaseSceneProps {
  readonly variant: ProductShowcaseVariant;
  /** Pauses subtle resting rotation while keeping the 3D scene rendered. */
  readonly paused?: boolean;
  /** Optional external scroll progress (0..1) wired in Stage 4 GSAP ScrollTrigger. */
  readonly scrollProgressRef?: React.MutableRefObject<number>;
  /** Static visual shown while lazy-loading or when WebGL is unavailable. */
  readonly fallback: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
}

/**
 * 1. STEEL LORRY BODIES — Simplified architectural steel drop-side cargo-body assembly.
 */
function buildSteelLorryShowcase(
  mats: StudioMaterialPalette,
  enableShadows: boolean
): THREE.Group {
  const root = new THREE.Group();
  const baseY = 0.2;

  // Chassis rails & transverse cross-members
  const railGeo = new RoundedBoxGeometry(3.45, 0.12, 0.08, 2, 0.01);
  const crossGeo = new THREE.BoxGeometry(0.08, 0.08, 1.66);
  const sidePlateGeo = new RoundedBoxGeometry(3.52, 0.62, 0.044, 2, 0.01);
  const sideRibGeo = new RoundedBoxGeometry(3.42, 0.048, 0.022, 2, 0.008);
  const postGeo = new RoundedBoxGeometry(0.075, 0.72, 0.075, 2, 0.01);

  for (const zSign of [-1, 1] as const) {
    const rail = new THREE.Mesh(railGeo, mats.heavyChassisSteel);
    rail.position.set(0, baseY + 0.06, zSign * 0.4);
    root.add(rail);
  }

  for (const xPos of [-1.45, -0.72, 0, 0.72, 1.45]) {
    const cross = new THREE.Mesh(crossGeo, mats.darkStructuralSteel);
    cross.position.set(xPos, baseY + 0.16, 0);
    root.add(cross);
  }

  // Heavy checker-plate cargo deck + side raves
  const deckGeo = new RoundedBoxGeometry(3.58, 0.06, 1.72, 2, 0.01);
  const deck = new THREE.Mesh(deckGeo, mats.checkerFloorSteel);
  deck.position.set(0, baseY + 0.23, 0);
  root.add(deck);

  // Drop-side ribbed steel panels + stanchions
  for (const zSign of [-1, 1] as const) {
    const zSide = zSign * 0.84;
    const panel = new THREE.Mesh(sidePlateGeo, mats.brushedSteel);
    panel.position.set(0, baseY + 0.57, zSide);
    root.add(panel);

    for (const ry of [0.41, 0.57, 0.73]) {
      const rib = new THREE.Mesh(sideRibGeo, mats.brightSteel);
      rib.position.set(0, baseY + ry, zSide + zSign * 0.024);
      root.add(rib);
    }

    for (const px of [-1.74, 0, 1.74]) {
      const post = new THREE.Mesh(postGeo, mats.darkStructuralSteel);
      post.position.set(px, baseY + 0.59, zSide);
      root.add(post);
    }
  }

  // Front headboard & cab-guard bar
  const headboardGeo = new RoundedBoxGeometry(0.055, 1.06, 1.66, 2, 0.01);
  const headboard = new THREE.Mesh(headboardGeo, mats.brushedSteel);
  headboard.position.set(-1.75, baseY + 0.78, 0);
  root.add(headboard);

  const headTopGeo = new RoundedBoxGeometry(0.085, 0.075, 1.74, 2, 0.012);
  const headTop = new THREE.Mesh(headTopGeo, mats.darkStructuralSteel);
  headTop.position.set(-1.75, baseY + 1.32, 0);
  root.add(headTop);

  const headAccentGeo = new THREE.BoxGeometry(0.022, 0.024, 1.56);
  const headAccent = new THREE.Mesh(headAccentGeo, mats.forgeOrange);
  headAccent.position.set(-1.7, baseY + 1.32, 0);
  root.add(headAccent);

  // Rear tailgate + lock rods
  const tailGeo = new RoundedBoxGeometry(0.05, 0.64, 1.64, 2, 0.01);
  const tail = new THREE.Mesh(tailGeo, mats.brushedSteel);
  tail.position.set(1.75, baseY + 0.57, 0);
  root.add(tail);

  const latchGeo = new RoundedBoxGeometry(0.032, 0.08, 0.036, 2, 0.008);
  for (const zSign of [-1, 1] as const) {
    const latch = new THREE.Mesh(latchGeo, mats.forgeOrange);
    latch.position.set(1.79, baseY + 0.76, zSign * 0.74);
    root.add(latch);
  }

  applyMeshShadows(root, enableShadows);

  // Soft contact shadow disc
  const contactGeo = new THREE.PlaneGeometry(4.8, 2.7);
  const contact = new THREE.Mesh(contactGeo, mats.contactShadow);
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.008, 0);
  root.add(contact);

  return root;
}

/**
 * 2. ALUMINIUM LORRY BODIES — Lightweight mill-finish enclosed metallic box cargo-body
 *    composition with extruded corner profiles, clean vertical panel ribs, aerodynamic
 *    front wind-deflector fairing, and rear twin-door cam-lock bars.
 */
function buildAluminiumLorryShowcase(
  mats: StudioMaterialPalette,
  enableShadows: boolean
): THREE.Group {
  const root = new THREE.Group();
  const baseY = 0.24;

  // Lightweight extruded underbody subframe & rub rails
  const railGeo = new RoundedBoxGeometry(3.62, 0.11, 0.072, 2, 0.01);
  const crossGeo = new THREE.BoxGeometry(0.068, 0.072, 1.72);
  for (const zSign of [-1, 1] as const) {
    const rail = new THREE.Mesh(railGeo, mats.darkStructuralSteel);
    rail.position.set(0, baseY + 0.055, zSign * 0.42);
    root.add(rail);
  }
  for (const xPos of [-1.52, -0.76, 0, 0.76, 1.52]) {
    const cross = new THREE.Mesh(crossGeo, mats.anodizedTrim);
    cross.position.set(xPos, baseY + 0.145, 0);
    root.add(cross);
  }

  // Lower extruded aluminium perimeter skirt / rub-rail
  const skirtGeo = new RoundedBoxGeometry(3.74, 0.13, 1.84, 2, 0.018);
  const skirt = new THREE.Mesh(skirtGeo, mats.anodizedTrim);
  skirt.position.set(0, baseY + 0.24, 0);
  root.add(skirt);

  // Main lightweight enclosed mill-aluminium cargo box shell
  const boxShellGeo = new RoundedBoxGeometry(3.68, 1.54, 1.78, 3, 0.045);
  const boxShell = new THREE.Mesh(boxShellGeo, mats.millAluminium);
  boxShell.position.set(0, baseY + 1.04, 0);
  root.add(boxShell);

  // Clean vertical formed aluminium side-panel ribs (distinct lightweight aesthetic)
  const vRibGeo = new RoundedBoxGeometry(0.042, 1.36, 0.022, 2, 0.008);
  for (const zSign of [-1, 1] as const) {
    for (let i = -6; i <= 6; i++) {
      const rib = new THREE.Mesh(vRibGeo, mats.anodizedTrim);
      rib.position.set(i * 0.26, baseY + 1.04, zSign * 0.896);
      root.add(rib);
    }

    // Horizontal extruded aluminium cant rail & side rub-strip
    const topCantGeo = new RoundedBoxGeometry(3.72, 0.07, 0.052, 2, 0.014);
    const topCant = new THREE.Mesh(topCantGeo, mats.brightSteel);
    topCant.position.set(0, baseY + 1.79, zSign * 0.88);
    root.add(topCant);

    // Subtle side clearance marker accent
    const markerGeo = new THREE.BoxGeometry(0.11, 0.032, 0.018);
    const marker = new THREE.Mesh(markerGeo, mats.forgeOrange);
    marker.position.set(-1.54, baseY + 0.24, zSign * 0.922);
    root.add(marker);
  }

  // Extruded front & rear corner vertical pillars + rounded roof castings
  const cornerColGeo = new RoundedBoxGeometry(0.088, 1.62, 0.088, 2, 0.02);
  for (const xSign of [-1, 1] as const) {
    for (const zSign of [-1, 1] as const) {
      const col = new THREE.Mesh(cornerColGeo, mats.anodizedTrim);
      col.position.set(xSign * 1.82, baseY + 1.04, zSign * 0.86);
      root.add(col);
    }
  }

  // Front chamfered aerodynamic roof brow (signature lightweight aluminium box profile)
  const browGeo = new RoundedBoxGeometry(0.26, 0.22, 1.76, 3, 0.06);
  const brow = new THREE.Mesh(browGeo, mats.anodizedTrim);
  brow.position.set(-1.82, baseY + 1.7, 0);
  brow.rotation.z = 0.28;
  root.add(brow);

  // Rear twin double cargo doors seam + stainless vertical cam-lock bars + hinges
  const doorSeamGeo = new THREE.BoxGeometry(0.02, 1.48, 0.018);
  const doorSeam = new THREE.Mesh(doorSeamGeo, mats.heavyChassisSteel);
  doorSeam.position.set(1.844, baseY + 1.04, 0);
  root.add(doorSeam);

  const camRodGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.38, 10);
  const camHandleGeo = new RoundedBoxGeometry(0.034, 0.14, 0.034, 2, 0.008);
  const rearHingeGeo = new THREE.BoxGeometry(0.04, 0.085, 0.042);

  for (const zSign of [-1, 1] as const) {
    const rod = new THREE.Mesh(camRodGeo, mats.brightSteel);
    rod.position.set(1.868, baseY + 1.04, zSign * 0.26);
    root.add(rod);

    const handle = new THREE.Mesh(camHandleGeo, mats.forgeOrange);
    handle.position.set(1.886, baseY + 0.72, zSign * 0.26);
    root.add(handle);

    for (const hy of [0.48, 1.04, 1.6]) {
      const hinge = new THREE.Mesh(rearHingeGeo, mats.darkStructuralSteel);
      hinge.position.set(1.855, baseY + hy, zSign * 0.84);
      root.add(hinge);
    }
  }

  // Rear dock bumpers
  const bumperGeo = new RoundedBoxGeometry(0.065, 0.12, 0.16, 2, 0.014);
  for (const zSign of [-1, 1] as const) {
    const bumper = new THREE.Mesh(bumperGeo, mats.rubberMatte);
    bumper.position.set(1.88, baseY + 0.22, zSign * 0.72);
    root.add(bumper);
  }

  applyMeshShadows(root, enableShadows);

  // Soft contact shadow disc
  const contactGeo = new THREE.PlaneGeometry(5.1, 2.9);
  const contact = new THREE.Mesh(contactGeo, mats.contactShadow);
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.008, 0);
  root.add(contact);

  return root;
}

/**
 * 3. BATHROOM DOORS — Architectural framed bathroom door studio composition
 *    with beveled outer jambs, brushed-metallic stiles, dark lower panel,
 *    luminous frosted decorative upper panel, brushed handle hardware, and hinges.
 */
function buildBathroomDoorShowcase(
  mats: StudioMaterialPalette,
  enableShadows: boolean
): THREE.Group {
  const root = new THREE.Group();
  const plinthHeight = 0.09;

  // Minimalist dark machined display plinth grounding the door frame cleanly
  const plinthGeo = new RoundedBoxGeometry(1.78, plinthHeight, 0.56, 2, 0.018);
  const plinth = new THREE.Mesh(plinthGeo, mats.heavyChassisSteel);
  plinth.position.set(0, plinthHeight / 2, 0);
  root.add(plinth);

  // Restrained forge-orange studio datum trim line recessed into front of plinth
  const plinthLineGeo = new THREE.BoxGeometry(1.48, 0.014, 0.014);
  const plinthLine = new THREE.Mesh(plinthLineGeo, mats.forgeOrange);
  plinthLine.position.set(0, plinthHeight * 0.5, 0.282);
  root.add(plinthLine);

  const doorBaseY = plinthHeight;
  const doorHeight = 2.48;
  const frameOuterW = 1.24;
  const frameDepth = 0.125;
  const frameThick = 0.072;

  // Outer architectural door frame (left jamb, right jamb, head rail)
  const jambGeo = new RoundedBoxGeometry(
    frameThick,
    doorHeight,
    frameDepth,
    2,
    0.012
  );
  const headGeo = new RoundedBoxGeometry(
    frameOuterW,
    frameThick,
    frameDepth,
    2,
    0.012
  );

  for (const xSign of [-1, 1] as const) {
    const jamb = new THREE.Mesh(jambGeo, mats.darkStructuralSteel);
    jamb.position.set(
      xSign * (frameOuterW / 2 - frameThick / 2),
      doorBaseY + doorHeight / 2,
      0
    );
    root.add(jamb);
  }
  const head = new THREE.Mesh(headGeo, mats.darkStructuralSteel);
  head.position.set(0, doorBaseY + doorHeight - frameThick / 2, 0);
  root.add(head);

  // Inner subtle anodized metallic reveal trim inside jambs
  const trimVertGeo = new THREE.BoxGeometry(0.016, doorHeight - frameThick, 0.095);
  for (const xSign of [-1, 1] as const) {
    const trim = new THREE.Mesh(trimVertGeo, mats.anodizedTrim);
    trim.position.set(
      xSign * (frameOuterW / 2 - frameThick - 0.008),
      doorBaseY + (doorHeight - frameThick) / 2,
      0
    );
    root.add(trim);
  }

  // Door leaf assembly (slightly proud on hinge-open reveal for sculptural depth)
  const leafGroup = new THREE.Group();
  const leafW = frameOuterW - frameThick * 2 - 0.036;
  const leafH = doorHeight - frameThick - 0.028;
  const leafD = 0.064;
  const stileW = 0.088;

  // Left & right brushed-metallic vertical door stiles
  const stileGeo = new RoundedBoxGeometry(stileW, leafH, leafD, 2, 0.01);
  for (const xSign of [-1, 1] as const) {
    const stile = new THREE.Mesh(stileGeo, mats.brushedSteel);
    stile.position.set(
      xSign * (leafW / 2 - stileW / 2),
      doorBaseY + leafH / 2 + 0.012,
      0.008
    );
    leafGroup.add(stile);
  }

  // Top, mid-lock, and bottom horizontal rails
  const railW = leafW - stileW * 2 + 0.01;
  const topRailGeo = new RoundedBoxGeometry(railW, 0.095, leafD, 2, 0.01);
  const midRailGeo = new RoundedBoxGeometry(railW, 0.088, leafD, 2, 0.01);
  const botRailGeo = new RoundedBoxGeometry(railW, 0.125, leafD, 2, 0.01);

  const topRail = new THREE.Mesh(topRailGeo, mats.brushedSteel);
  topRail.position.set(0, doorBaseY + leafH - 0.036, 0.008);
  leafGroup.add(topRail);

  const midRail = new THREE.Mesh(midRailGeo, mats.brushedSteel);
  midRail.position.set(0, doorBaseY + leafH * 0.44, 0.008);
  leafGroup.add(midRail);

  const botRail = new THREE.Mesh(botRailGeo, mats.brushedSteel);
  botRail.position.set(0, doorBaseY + 0.075, 0.008);
  leafGroup.add(botRail);

  // Lower moisture-resistant matte dark architectural door panel + horizontal machined grooves
  const lowerH = leafH * 0.44 - 0.16;
  const lowerPanelGeo = new RoundedBoxGeometry(
    railW - 0.01,
    lowerH,
    0.038,
    2,
    0.008
  );
  const lowerPanel = new THREE.Mesh(lowerPanelGeo, mats.darkDoorPanel);
  lowerPanel.position.set(0, doorBaseY + 0.135 + lowerH / 2, 0.008);
  leafGroup.add(lowerPanel);

  // Crisp metallic horizontal accent beads across lower panel
  const beadGeo = new THREE.BoxGeometry(railW - 0.04, 0.012, 0.044);
  for (const frac of [0.33, 0.66]) {
    const bead = new THREE.Mesh(beadGeo, mats.anodizedTrim);
    bead.position.set(0, doorBaseY + 0.135 + lowerH * frac, 0.008);
    leafGroup.add(bead);
  }

  // Upper frosted architectural decorative glazed panel with crisp horizontal silver muntin bars
  const upperBottom = doorBaseY + leafH * 0.44 + 0.042;
  const upperTop = doorBaseY + leafH - 0.082;
  const upperH = upperTop - upperBottom;

  const glassGeo = new THREE.BoxGeometry(railW - 0.012, upperH, 0.022);
  const glass = new THREE.Mesh(glassGeo, mats.frostedGlass);
  glass.position.set(0, upperBottom + upperH / 2, 0.008);
  leafGroup.add(glass);

  const muntinGeo = new RoundedBoxGeometry(railW - 0.01, 0.022, 0.036, 2, 0.006);
  for (const frac of [0.25, 0.5, 0.75]) {
    const muntin = new THREE.Mesh(muntinGeo, mats.anodizedTrim);
    muntin.position.set(0, upperBottom + upperH * frac, 0.008);
    leafGroup.add(muntin);
  }

  // Precision brushed-metallic lever door handle + backplate (both sides)
  const plateGeo = new RoundedBoxGeometry(0.046, 0.17, 0.014, 2, 0.006);
  const stemGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.045, 12);
  const leverGeo = new RoundedBoxGeometry(0.13, 0.022, 0.018, 2, 0.006);
  const handleX = leafW / 2 - stileW / 2;
  const handleY = doorBaseY + leafH * 0.44;

  for (const zSign of [-1, 1] as const) {
    const plate = new THREE.Mesh(plateGeo, mats.anodizedTrim);
    plate.position.set(handleX, handleY, 0.008 + zSign * (leafD / 2 + 0.006));
    leafGroup.add(plate);

    const stem = new THREE.Mesh(stemGeo, mats.brightSteel);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(handleX, handleY + 0.025, 0.008 + zSign * (leafD / 2 + 0.026));
    leafGroup.add(stem);

    const lever = new THREE.Mesh(leverGeo, mats.brightSteel);
    lever.position.set(
      handleX - 0.052,
      handleY + 0.025,
      0.008 + zSign * (leafD / 2 + 0.048)
    );
    leafGroup.add(lever);
  }

  // Three precision barrel hinges along the left hinge jamb
  const barrelGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.095, 12);
  for (const hy of [0.28, 1.24, 2.16]) {
    const barrel = new THREE.Mesh(barrelGeo, mats.brightSteel);
    barrel.position.set(
      -(frameOuterW / 2 - frameThick) + 0.004,
      doorBaseY + hy,
      0.046
    );
    root.add(barrel);
  }

  root.add(leafGroup);
  applyMeshShadows(root, enableShadows);

  // Soft contact shadow disc
  const contactGeo = new THREE.PlaneGeometry(2.6, 1.5);
  const contact = new THREE.Mesh(contactGeo, mats.contactShadow);
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.006, 0);
  root.add(contact);

  return root;
}

const VARIANT_META: Record<
  ProductShowcaseVariant,
  {
    readonly ariaLabel: string;
    readonly fov: number;
    readonly lookY: number;
    readonly baseAzimuth: number;
    readonly baseElevation: number;
    readonly getRadius: (aspect: number) => number;
    readonly shadowExtent: number;
  }
> = {
  "steel-lorry": {
    ariaLabel:
      "Conceptual 3D commercial steel lorry cargo-body structural assembly",
    fov: 32,
    lookY: 0.56,
    baseAzimuth: 0.66,
    baseElevation: 0.34,
    getRadius: (aspect) => (aspect < 1.2 ? 7.2 : aspect < 1.5 ? 6.4 : 5.85),
    shadowExtent: 4.2,
  },
  "aluminium-lorry": {
    ariaLabel:
      "Conceptual 3D lightweight metallic aluminium enclosed cargo-body composition",
    fov: 32,
    lookY: 0.96,
    baseAzimuth: 0.68,
    baseElevation: 0.28,
    getRadius: (aspect) => (aspect < 1.2 ? 8.65 : aspect < 1.5 ? 7.65 : 6.6),
    shadowExtent: 4.6,
  },
  "bathroom-door": {
    ariaLabel:
      "Conceptual 3D framed bathroom door composition with brushed metallic frame and frosted upper panel",
    fov: 30,
    lookY: 1.15,
    baseAzimuth: 0.42,
    baseElevation: 0.14,
    getRadius: (aspect) => (aspect < 0.85 ? 6.35 : aspect < 1.15 ? 5.6 : 5.1),
    shadowExtent: 3.0,
  },
};

/**
 * Shared Conceptual 3D Product Showcase Scene powering all three official
 * H.P. Smart Steel Door product divisions with reused PBR textures,
 * studio softbox reflections, off-screen pausing, and reduced-motion compliance.
 */
export function ProductShowcaseScene({
  variant,
  paused = false,
  scrollProgressRef,
  fallback,
  children,
  className,
}: ProductShowcaseSceneProps) {
  const meta = VARIANT_META[variant];

  const setupScene = useCallback(
    (ctx: ThreeSceneContext): ThreeSceneController => {
      const { scene, camera, renderer, container, quality, requestRender } = ctx;

      const studioRig = setupStudioEnvironment(scene, renderer, quality, {
        shadowExtent: meta.shadowExtent,
        floorY: 0,
        gridSize: variant === "bathroom-door" ? 7 : 10,
        gridDivisions: 12,
        showFloorGrid: true,
      });

      const mats = createStudioMaterials();
      const subject =
        variant === "steel-lorry"
          ? buildSteelLorryShowcase(mats, quality.enableShadows)
          : variant === "aluminium-lorry"
            ? buildAluminiumLorryShowcase(mats, quality.enableShadows)
            : buildBathroomDoorShowcase(mats, quality.enableShadows);

      scene.add(subject);

      const lookTarget = new THREE.Vector3(0, meta.lookY, 0);
      const state = {
        baseRadius: meta.getRadius(camera.aspect),
        pointerX: 0,
        pointerY: 0,
        targetPointerX: 0,
        targetPointerY: 0,
      };

      const updatePose = (elapsed: number) => {
        const scrollP = scrollProgressRef?.current ?? 0;

        // Subtle, dignified architectural inspection sweep (never frantic spinning)
        const sweepAmp = variant === "bathroom-door" ? 0.34 : 0.22;
        const sweep = quality.reducedMotion
          ? 0
          : Math.sin(elapsed * 0.42) * sweepAmp;

        const azimuth =
          meta.baseAzimuth +
          sweep +
          state.pointerX * 0.22 +
          (scrollP - 0.5) * 0.38;

        const elevation = THREE.MathUtils.clamp(
          meta.baseElevation - state.pointerY * 0.08 + (scrollP - 0.5) * 0.06,
          0.08,
          0.62
        );

        const radius = state.baseRadius - scrollP * 0.16;

        camera.position.set(
          lookTarget.x + Math.cos(elevation) * Math.sin(azimuth) * radius,
          lookTarget.y + Math.sin(elevation) * radius,
          lookTarget.z + Math.cos(elevation) * Math.cos(azimuth) * radius
        );
        camera.lookAt(lookTarget);

        // Controlled studio rim-light & key-light sweep synchronized with scroll & time
        studioRig.keyLight.position.x =
          6.0 +
          Math.sin(elapsed * 0.42) * 0.85 +
          (scrollP - 0.5) * 2.2 +
          state.pointerX * 1.1;
        studioRig.rimLight.intensity = 0.52 + Math.sin(scrollP * Math.PI) * 0.28;
      };

      const allowPointer = !quality.isCoarsePointer && !quality.reducedMotion;
      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        state.targetPointerX = THREE.MathUtils.clamp(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -1,
          1
        );
        state.targetPointerY = THREE.MathUtils.clamp(
          ((e.clientY - rect.top) / rect.height) * 2 - 1,
          -1,
          1
        );
        requestRender();
      };
      const onPointerLeave = () => {
        state.targetPointerX = 0;
        state.targetPointerY = 0;
        requestRender();
      };

      if (allowPointer) {
        container.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        container.addEventListener("pointerleave", onPointerLeave, {
          passive: true,
        });
      }

      updatePose(0);

      return {
        update: (dt, elapsed) => {
          const damp = dt > 0 ? 1 - Math.exp(-5.5 * dt) : 1;
          state.pointerX += (state.targetPointerX - state.pointerX) * damp;
          state.pointerY += (state.targetPointerY - state.pointerY) * damp;
          updatePose(elapsed);
          return true;
        },
        onResize: (width, height) => {
          state.baseRadius = meta.getRadius(width / Math.max(1, height));
          updatePose(0);
        },
        dispose: () => {
          if (allowPointer) {
            container.removeEventListener("pointermove", onPointerMove);
            container.removeEventListener("pointerleave", onPointerLeave);
          }
          disposeGeometriesInGroup(subject);
          mats.dispose();
          studioRig.dispose();
        },
      };
    },
    [meta, scrollProgressRef, variant]
  );

  return (
    <ThreeStageCanvas
      setupScene={setupScene}
      ariaLabel={meta.ariaLabel}
      fallback={fallback}
      paused={paused}
      fov={meta.fov}
      className={className}
    >
      {children}
    </ThreeStageCanvas>
  );
}
