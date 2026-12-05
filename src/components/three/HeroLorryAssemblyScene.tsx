"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gsap } from "@/lib/motion/gsapConfig";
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

export interface HeroLorryAssemblySceneProps {
  /** Increment to replay the exploded-to-assembled structural sequence. */
  readonly replayToken: number;
  /** Pauses resting ambient camera motion while keeping the canvas rendered. */
  readonly paused?: boolean;
  /** Optional external scroll progress ref (0..1) wired in Stage 4 ScrollTrigger. */
  readonly scrollProgressRef?: React.MutableRefObject<number>;
  /** Static visual shown while initializing or when WebGL is unavailable. */
  readonly fallback: ReactNode;
  /** Optional UI overlays mounted inside the stage frame. */
  readonly children?: ReactNode;
  readonly className?: string;
}

interface HeroAssemblyParts {
  readonly root: THREE.Group;
  readonly chassisGroup: THREE.Group;
  readonly deckGroup: THREE.Group;
  readonly headboardGroup: THREE.Group;
  readonly leftSideGroup: THREE.Group;
  readonly rightSideGroup: THREE.Group;
  readonly tailgateGroup: THREE.Group;
}

/**
 * Constructs a physically believable conceptual 3D commercial steel cargo-body
 * assembly built from shared beveled geometries and industrial steel materials.
 */
function buildLorryCargoBody(
  mats: StudioMaterialPalette,
  enableShadows: boolean
): HeroAssemblyParts {
  const root = new THREE.Group();
  // Lift assembly cleanly above the drafting studio floor plane
  const baseElevation = 0.24;

  // Shared reusable geometries (minimizes GPU buffer allocations)
  const runnerGeo = new RoundedBoxGeometry(4.06, 0.14, 0.085, 2, 0.012);
  const runnerFlangeGeo = new THREE.BoxGeometry(4.06, 0.025, 0.13);
  const crossMemberGeo = new THREE.BoxGeometry(0.085, 0.09, 1.88);
  const gussetGeo = new THREE.BoxGeometry(0.06, 0.08, 0.24);
  const tieHookGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.075, 10);
  const hingeGeo = new THREE.BoxGeometry(0.055, 0.11, 0.055);
  const cornerPostGeo = new RoundedBoxGeometry(0.085, 0.86, 0.085, 2, 0.012);
  const midPostGeo = new RoundedBoxGeometry(0.072, 0.84, 0.072, 2, 0.01);
  const sideBayPlateGeo = new RoundedBoxGeometry(1.94, 0.72, 0.048, 2, 0.01);
  const sideRibGeo = new RoundedBoxGeometry(1.88, 0.055, 0.024, 2, 0.008);
  const sideTopRailGeo = new RoundedBoxGeometry(1.96, 0.055, 0.074, 2, 0.012);
  const sideBottomRailGeo = new THREE.BoxGeometry(1.96, 0.042, 0.062);

  // ---------------------------------------------------------------------------
  // 1. CHASSIS SUBFRAME: Longitudinal C-rails, cross-bearers, rear bumper bar
  // ---------------------------------------------------------------------------
  const chassisGroup = new THREE.Group();
  chassisGroup.position.y = baseElevation;

  for (const zSign of [-1, 1] as const) {
    const railZ = zSign * 0.44;
    const web = new THREE.Mesh(runnerGeo, mats.heavyChassisSteel);
    web.position.set(0, 0.07, railZ);
    chassisGroup.add(web);

    const topFlange = new THREE.Mesh(runnerFlangeGeo, mats.darkStructuralSteel);
    topFlange.position.set(0, 0.145, railZ);
    chassisGroup.add(topFlange);

    const botFlange = new THREE.Mesh(runnerFlangeGeo, mats.darkStructuralSteel);
    botFlange.position.set(0, -0.005, railZ);
    chassisGroup.add(botFlange);
  }

  // 7 transverse steel cross-bearers + under-deck tie hooks
  const crossPositions = [-1.86, -1.24, -0.62, 0, 0.62, 1.24, 1.86];
  for (const xPos of crossPositions) {
    const cross = new THREE.Mesh(crossMemberGeo, mats.darkStructuralSteel);
    cross.position.set(xPos, 0.19, 0);
    chassisGroup.add(cross);

    for (const zSign of [-1, 1] as const) {
      const gusset = new THREE.Mesh(gussetGeo, mats.heavyChassisSteel);
      gusset.position.set(xPos, 0.13, zSign * 0.68);
      chassisGroup.add(gusset);

      const hook = new THREE.Mesh(tieHookGeo, mats.brushedSteel);
      hook.rotation.z = Math.PI / 2;
      hook.position.set(xPos, 0.13, zSign * 0.96);
      chassisGroup.add(hook);
    }
  }

  // Rear heavy bumper & dock rubbers + subtle orange industrial reflectors
  const rearBarGeo = new RoundedBoxGeometry(0.11, 0.13, 1.84, 2, 0.015);
  const rearBar = new THREE.Mesh(rearBarGeo, mats.heavyChassisSteel);
  rearBar.position.set(2.04, 0.05, 0);
  chassisGroup.add(rearBar);

  const rubberGeo = new RoundedBoxGeometry(0.065, 0.12, 0.15, 2, 0.014);
  const reflectorGeo = new THREE.BoxGeometry(0.02, 0.04, 0.16);
  for (const zSign of [-1, 1] as const) {
    const bumper = new THREE.Mesh(rubberGeo, mats.rubberMatte);
    bumper.position.set(2.11, 0.06, zSign * 0.72);
    chassisGroup.add(bumper);

    const reflector = new THREE.Mesh(reflectorGeo, mats.forgeOrange);
    reflector.position.set(2.1, 0.055, zSign * 0.44);
    chassisGroup.add(reflector);
  }

  // ---------------------------------------------------------------------------
  // 2. CARGO FLOOR DECK: Checker-plate steel floor + brushed steel side raves
  // ---------------------------------------------------------------------------
  const deckGroup = new THREE.Group();
  deckGroup.position.y = baseElevation + 0.27;

  const deckPlateGeo = new RoundedBoxGeometry(4.12, 0.065, 1.94, 2, 0.01);
  const deckPlate = new THREE.Mesh(deckPlateGeo, mats.checkerFloorSteel);
  deckGroup.add(deckPlate);

  const sideRaveGeo = new RoundedBoxGeometry(4.2, 0.095, 0.055, 2, 0.012);
  for (const zSign of [-1, 1] as const) {
    const rave = new THREE.Mesh(sideRaveGeo, mats.brushedSteel);
    rave.position.set(0, 0.012, zSign * 0.985);
    deckGroup.add(rave);
  }

  const endRaveGeo = new RoundedBoxGeometry(0.06, 0.095, 2.02, 2, 0.012);
  for (const xSign of [-1, 1] as const) {
    const endRave = new THREE.Mesh(endRaveGeo, mats.darkStructuralSteel);
    endRave.position.set(xSign * 2.08, 0.012, 0);
    deckGroup.add(endRave);
  }

  // ---------------------------------------------------------------------------
  // 3. FRONT HEADBOARD & CAB-PROTECTION RACK
  // ---------------------------------------------------------------------------
  const headboardGroup = new THREE.Group();
  headboardGroup.position.set(-2.05, baseElevation + 0.31, 0);

  // Heavy front corner stanchions
  const frontPostGeo = new RoundedBoxGeometry(0.095, 1.38, 0.095, 2, 0.014);
  for (const zSign of [-1, 1] as const) {
    const post = new THREE.Mesh(frontPostGeo, mats.darkStructuralSteel);
    post.position.set(0, 0.69, zSign * 0.96);
    headboardGroup.add(post);
  }

  // Lower solid formed steel bulkhead sheet + pressed ribs
  const bulkheadGeo = new RoundedBoxGeometry(0.055, 0.84, 1.86, 2, 0.01);
  const bulkhead = new THREE.Mesh(bulkheadGeo, mats.brushedSteel);
  bulkhead.position.set(0, 0.43, 0);
  headboardGroup.add(bulkhead);

  const frontRibGeo = new RoundedBoxGeometry(0.028, 0.055, 1.78, 2, 0.008);
  for (const ry of [0.22, 0.44, 0.66]) {
    const rib = new THREE.Mesh(frontRibGeo, mats.brightSteel);
    rib.position.set(-0.032, ry, 0);
    headboardGroup.add(rib);
  }

  // Upper structural cab-guard frame & vertical safety bars
  const topHeaderGeo = new RoundedBoxGeometry(0.09, 0.085, 2.02, 2, 0.014);
  const topHeader = new THREE.Mesh(topHeaderGeo, mats.darkStructuralSteel);
  topHeader.position.set(0, 1.35, 0);
  headboardGroup.add(topHeader);

  const midHeaderGeo = new RoundedBoxGeometry(0.085, 0.065, 1.92, 2, 0.01);
  const midHeader = new THREE.Mesh(midHeaderGeo, mats.darkStructuralSteel);
  midHeader.position.set(0, 0.86, 0);
  headboardGroup.add(midHeader);

  // Clean vertical cab-protection louvre bars
  const rackBarGeo = new THREE.BoxGeometry(0.038, 0.46, 0.038);
  for (let i = -5; i <= 5; i++) {
    const bar = new THREE.Mesh(rackBarGeo, mats.brushedSteel);
    bar.position.set(0, 1.1, i * 0.16);
    headboardGroup.add(bar);
  }

  // Restrained forge-orange brand trim stripe along inner headboard top lip
  const accentStripGeo = new THREE.BoxGeometry(0.022, 0.026, 1.82);
  const accentStrip = new THREE.Mesh(accentStripGeo, mats.forgeOrange);
  accentStrip.position.set(0.048, 1.35, 0);
  headboardGroup.add(accentStrip);

  // ---------------------------------------------------------------------------
  // 4. LEFT & RIGHT FORMED DROP-SIDE STEEL PANELS (Dual-Bay + Stanchions)
  // ---------------------------------------------------------------------------
  const buildDropSide = (zSign: -1 | 1): THREE.Group => {
    const sideGroup = new THREE.Group();
    sideGroup.position.set(0, baseElevation + 0.31, zSign * 0.96);

    // Center & rear steel stanchions
    const centerPost = new THREE.Mesh(midPostGeo, mats.darkStructuralSteel);
    centerPost.position.set(0, 0.42, 0);
    sideGroup.add(centerPost);

    const rearPost = new THREE.Mesh(cornerPostGeo, mats.darkStructuralSteel);
    rearPost.position.set(2.04, 0.43, 0);
    sideGroup.add(rearPost);

    // Front & rear formed steel drop-side bays
    for (const xBay of [-1.01, 1.01]) {
      const plate = new THREE.Mesh(sideBayPlateGeo, mats.brushedSteel);
      plate.position.set(xBay, 0.42, 0);
      sideGroup.add(plate);

      // Pressed longitudinal stiffening ribs (outer face catches crisp specular reflections)
      for (const ry of [0.22, 0.42, 0.62]) {
        const rib = new THREE.Mesh(sideRibGeo, mats.brightSteel);
        rib.position.set(xBay, ry, zSign * 0.028);
        sideGroup.add(rib);
      }

      const topRail = new THREE.Mesh(sideTopRailGeo, mats.darkStructuralSteel);
      topRail.position.set(xBay, 0.79, 0);
      sideGroup.add(topRail);

      const botRail = new THREE.Mesh(sideBottomRailGeo, mats.darkStructuralSteel);
      botRail.position.set(xBay, 0.06, 0);
      sideGroup.add(botRail);

      // Forged drop-side hinges along lower rave
      for (const hx of [-0.62, 0, 0.62]) {
        const hinge = new THREE.Mesh(hingeGeo, mats.heavyChassisSteel);
        hinge.position.set(xBay + hx, 0.03, zSign * 0.038);
        sideGroup.add(hinge);
      }
    }

    return sideGroup;
  };

  const leftSideGroup = buildDropSide(-1);
  const rightSideGroup = buildDropSide(1);

  // ---------------------------------------------------------------------------
  // 5. REAR FORMED TAILGATE & LOCKING HARDWARE
  // ---------------------------------------------------------------------------
  const tailgateGroup = new THREE.Group();
  tailgateGroup.position.set(2.04, baseElevation + 0.31, 0);

  const tailgatePlateGeo = new RoundedBoxGeometry(0.052, 0.76, 1.84, 2, 0.01);
  const tailgatePlate = new THREE.Mesh(tailgatePlateGeo, mats.brushedSteel);
  tailgatePlate.position.set(0, 0.42, 0);
  tailgateGroup.add(tailgatePlate);

  const tailgateTopGeo = new RoundedBoxGeometry(0.076, 0.058, 1.88, 2, 0.012);
  const tailgateTop = new THREE.Mesh(tailgateTopGeo, mats.darkStructuralSteel);
  tailgateTop.position.set(0, 0.8, 0);
  tailgateGroup.add(tailgateTop);

  const tailgateRibGeo = new RoundedBoxGeometry(0.026, 0.054, 1.76, 2, 0.008);
  for (const ry of [0.22, 0.42, 0.62]) {
    const rib = new THREE.Mesh(tailgateRibGeo, mats.brightSteel);
    rib.position.set(0.03, ry, 0);
    tailgateGroup.add(rib);
  }

  // Rear lock bars & subtle orange latch grips
  const lockRodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.56, 10);
  const latchTipGeo = new RoundedBoxGeometry(0.032, 0.085, 0.036, 2, 0.008);
  for (const zSign of [-1, 1] as const) {
    const rod = new THREE.Mesh(lockRodGeo, mats.anodizedTrim);
    rod.position.set(0.046, 0.46, zSign * 0.84);
    tailgateGroup.add(rod);

    const grip = new THREE.Mesh(latchTipGeo, mats.forgeOrange);
    grip.position.set(0.058, 0.66, zSign * 0.84);
    tailgateGroup.add(grip);

    const botHinge = new THREE.Mesh(hingeGeo, mats.heavyChassisSteel);
    botHinge.position.set(0.036, 0.03, zSign * 0.66);
    tailgateGroup.add(botHinge);
  }

  // Soft contact shadow disc directly beneath the assembly (essential on mobile where shadowMap is disabled)
  const contactGeo = new THREE.PlaneGeometry(5.6, 3.1);
  const contactDisc = new THREE.Mesh(contactGeo, mats.contactShadow);
  contactDisc.rotation.x = -Math.PI / 2;
  contactDisc.position.set(0, 0.008, 0);
  root.add(contactDisc);

  root.add(
    chassisGroup,
    deckGroup,
    headboardGroup,
    leftSideGroup,
    rightSideGroup,
    tailgateGroup
  );

  // Enable selective PCF shadows only on structural groups (skip contact shadow disc)
  applyMeshShadows(chassisGroup, enableShadows);
  applyMeshShadows(deckGroup, enableShadows);
  applyMeshShadows(headboardGroup, enableShadows);
  applyMeshShadows(leftSideGroup, enableShadows);
  applyMeshShadows(rightSideGroup, enableShadows);
  applyMeshShadows(tailgateGroup, enableShadows);

  // Slight centered vertical balance
  root.position.set(0, -0.05, 0);

  return {
    root,
    chassisGroup,
    deckGroup,
    headboardGroup,
    leftSideGroup,
    rightSideGroup,
    tailgateGroup,
  };
}

/**
 * Signature 3D Hero Scene:
 * Choreographs individual fabricated steel lorry-body components gliding
 * smoothly together into a locked commercial cargo-body composition, with
 * realistic studio lighting, metallic reflections, subtle resting orbit,
 * and restrained desktop pointer parallax.
 */
export function HeroLorryAssemblyScene({
  replayToken,
  paused = false,
  scrollProgressRef,
  fallback,
  children,
  className,
}: HeroLorryAssemblySceneProps) {
  const replayFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (replayToken > 0) {
      replayFnRef.current?.();
    }
  }, [replayToken]);

  const setupScene = useCallback(
    (ctx: ThreeSceneContext): ThreeSceneController => {
      const { scene, camera, renderer, container, quality, requestRender } = ctx;

      const studioRig = setupStudioEnvironment(scene, renderer, quality, {
        shadowExtent: 4.8,
        floorY: 0,
        gridSize: 12,
        gridDivisions: 16,
        showFloorGrid: true,
      });

      const mats = createStudioMaterials();
      const parts = buildLorryCargoBody(mats, quality.enableShadows);
      scene.add(parts.root);

      // Final locked base positions (captured so GSAP assembly can replay cleanly)
      const rest = {
        chassisY: parts.chassisGroup.position.y,
        deckY: parts.deckGroup.position.y,
        headX: parts.headboardGroup.position.x,
        headY: parts.headboardGroup.position.y,
        leftZ: parts.leftSideGroup.position.z,
        leftY: parts.leftSideGroup.position.y,
        rightZ: parts.rightSideGroup.position.z,
        rightY: parts.rightSideGroup.position.y,
        tailX: parts.tailgateGroup.position.x,
        tailY: parts.tailgateGroup.position.y,
      };

      // Responsive camera framing with generous architectural breathing room
      // so both assembled and exploded structural components stay cleanly framed
      const getBaseRadius = (aspect: number) => {
        if (aspect < 1.15) return 8.85;
        if (aspect < 1.45) return 7.9;
        return 7.25;
      };

      const lookTarget = new THREE.Vector3(-0.04, 0.58, 0);
      const orbitState = {
        baseRadius: getBaseRadius(camera.aspect),
        introRadiusOffset: quality.reducedMotion ? 0 : 0.85,
        introAzimuthOffset: quality.reducedMotion ? 0 : -0.18,
        introElevationOffset: quality.reducedMotion ? 0 : 0.12,
        pointerX: 0,
        pointerY: 0,
        targetPointerX: 0,
        targetPointerY: 0,
      };

      const updateCamera = (elapsed: number) => {
        const scrollP = scrollProgressRef?.current ?? 0;

        // Calm resting camera drift when motion is active
        const driftAzimuth = quality.reducedMotion
          ? 0
          : Math.sin(elapsed * 0.28) * 0.065;
        const driftElevation = quality.reducedMotion
          ? 0
          : Math.cos(elapsed * 0.22) * 0.022;

        // Hero three-quarter vantage angle showcasing headboard, ribbed side panels & rear tailgate
        const azimuth =
          0.66 +
          orbitState.introAzimuthOffset +
          driftAzimuth +
          orbitState.pointerX * 0.21 +
          scrollP * 0.34;

        const elevation = THREE.MathUtils.clamp(
          0.36 +
            orbitState.introElevationOffset +
            driftElevation -
            orbitState.pointerY * 0.09 +
            scrollP * 0.14,
          0.16,
          0.72
        );

        const radius =
          orbitState.baseRadius +
          orbitState.introRadiusOffset -
          scrollP * 0.28;

        camera.position.set(
          lookTarget.x + Math.cos(elevation) * Math.sin(azimuth) * radius,
          lookTarget.y + Math.sin(elevation) * radius,
          lookTarget.z + Math.cos(elevation) * Math.cos(azimuth) * radius
        );
        camera.lookAt(lookTarget);

        // Subtle key-light response to desktop pointer for sweeping steel sheen
        studioRig.keyLight.position.x = 6.5 + orbitState.pointerX * 1.4;
        studioRig.keyLight.position.z = 5.5 - orbitState.pointerY * 0.8;
      };

      // Choreographed GSAP structural assembly sequence
      let assemblyTl: gsap.core.Timeline | null = null;

      const playAssemblySequence = () => {
        assemblyTl?.kill();

        if (quality.reducedMotion) {
          parts.chassisGroup.position.y = rest.chassisY;
          parts.deckGroup.position.y = rest.deckY;
          parts.headboardGroup.position.set(rest.headX, rest.headY, 0);
          parts.leftSideGroup.position.set(0, rest.leftY, rest.leftZ);
          parts.leftSideGroup.rotation.x = 0;
          parts.rightSideGroup.position.set(0, rest.rightY, rest.rightZ);
          parts.rightSideGroup.rotation.x = 0;
          parts.tailgateGroup.position.set(rest.tailX, rest.tailY, 0);
          parts.tailgateGroup.rotation.z = 0;
          orbitState.introRadiusOffset = 0;
          orbitState.introAzimuthOffset = 0;
          orbitState.introElevationOffset = 0;
          updateCamera(0);
          requestRender();
          return;
        }

        // Start cleanly separated along engineering assembly axes (tightly framed)
        parts.chassisGroup.position.y = rest.chassisY - 0.14;
        parts.deckGroup.position.y = rest.deckY + 0.56;
        parts.headboardGroup.position.set(rest.headX - 0.72, rest.headY + 0.22, 0);
        parts.leftSideGroup.position.set(0, rest.leftY + 0.15, rest.leftZ - 0.68);
        parts.leftSideGroup.rotation.x = -0.14;
        parts.rightSideGroup.position.set(0, rest.rightY + 0.15, rest.rightZ + 0.68);
        parts.rightSideGroup.rotation.x = 0.14;
        parts.tailgateGroup.position.set(rest.tailX + 0.72, rest.tailY + 0.15, 0);
        parts.tailgateGroup.rotation.z = -0.13;

        orbitState.introRadiusOffset = 0.88;
        orbitState.introAzimuthOffset = -0.2;
        orbitState.introElevationOffset = 0.12;

        assemblyTl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onUpdate: () => requestRender(),
        });

        assemblyTl
          // 1. Subframe locks onto datum
          .to(parts.chassisGroup.position, {
            y: rest.chassisY,
            duration: 0.72,
          })
          // 2. Checker-plate cargo deck drops cleanly onto cross-bearers
          .to(
            parts.deckGroup.position,
            {
              y: rest.deckY,
              duration: 0.88,
            },
            0.16
          )
          // 3. Reinforced front headboard slides forward into bolster
          .to(
            parts.headboardGroup.position,
            {
              x: rest.headX,
              y: rest.headY,
              duration: 0.96,
            },
            0.34
          )
          // 4. Formed left & right drop-sides glide inward and lock vertical
          .to(
            parts.leftSideGroup.position,
            {
              y: rest.leftY,
              z: rest.leftZ,
              duration: 1.02,
            },
            0.52
          )
          .to(
            parts.leftSideGroup.rotation,
            {
              x: 0,
              duration: 0.92,
            },
            0.6
          )
          .to(
            parts.rightSideGroup.position,
            {
              y: rest.rightY,
              z: rest.rightZ,
              duration: 1.02,
            },
            0.56
          )
          .to(
            parts.rightSideGroup.rotation,
            {
              x: 0,
              duration: 0.92,
            },
            0.64
          )
          // 5. Rear ribbed tailgate closes into corner stanchions
          .to(
            parts.tailgateGroup.position,
            {
              x: rest.tailX,
              y: rest.tailY,
              duration: 0.95,
            },
            0.78
          )
          .to(
            parts.tailgateGroup.rotation,
            {
              z: 0,
              duration: 0.88,
            },
            0.84
          )
          // 6. Studio camera settles smoothly to final heroic framing
          .to(
            orbitState,
            {
              introRadiusOffset: 0,
              introAzimuthOffset: 0,
              introElevationOffset: 0,
              duration: 1.95,
              ease: "power2.out",
            },
            0.1
          );
      };

      replayFnRef.current = playAssemblySequence;
      playAssemblySequence();

      // Restrained desktop-only pointer interaction
      const allowPointer = !quality.isCoarsePointer && !quality.reducedMotion;
      const handlePointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        orbitState.targetPointerX = THREE.MathUtils.clamp(nx, -1, 1);
        orbitState.targetPointerY = THREE.MathUtils.clamp(ny, -1, 1);
        requestRender();
      };
      const handlePointerLeave = () => {
        orbitState.targetPointerX = 0;
        orbitState.targetPointerY = 0;
        requestRender();
      };

      if (allowPointer) {
        container.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });
        container.addEventListener("pointerleave", handlePointerLeave, {
          passive: true,
        });
      }

      return {
        update: (dt, elapsed) => {
          const damp = dt > 0 ? 1 - Math.exp(-5.2 * dt) : 1;
          orbitState.pointerX +=
            (orbitState.targetPointerX - orbitState.pointerX) * damp;
          orbitState.pointerY +=
            (orbitState.targetPointerY - orbitState.pointerY) * damp;

          // Subtle scroll-driven structural breathing when wired in Stage 4
          const scrollP = scrollProgressRef?.current ?? 0;
          parts.root.rotation.y = scrollP * 0.14;

          updateCamera(elapsed);
          return true;
        },
        onResize: (width, height) => {
          orbitState.baseRadius = getBaseRadius(width / Math.max(1, height));
          updateCamera(0);
        },
        dispose: () => {
          replayFnRef.current = null;
          assemblyTl?.kill();
          if (allowPointer) {
            container.removeEventListener("pointermove", handlePointerMove);
            container.removeEventListener("pointerleave", handlePointerLeave);
          }
          disposeGeometriesInGroup(parts.root);
          mats.dispose();
          studioRig.dispose();
        },
      };
    },
    [scrollProgressRef]
  );

  return (
    <ThreeStageCanvas
      setupScene={setupScene}
      ariaLabel="Conceptual 3D metallic structural assembly of a commercial steel lorry cargo body rendered with studio lighting"
      fallback={fallback}
      paused={paused}
      eager
      fov={32}
      className={className}
    >
      {children}
    </ThreeStageCanvas>
  );
}
