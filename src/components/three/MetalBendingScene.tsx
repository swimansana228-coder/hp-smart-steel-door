"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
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
} from "@/lib/three/studioSetup";

export type MetalBendPreset = "auto" | "flat" | "v-bend" | "channel";

export interface MetalBendingSceneProps {
  /** Active display mode: continuous calm forming cycle or locked inspection pose. */
  readonly mode: MetalBendPreset;
  /** Pauses continuous forming animation while preserving the rendered steel frame. */
  readonly paused?: boolean;
  /** Optional external scroll progress (0..1) wired in Stage 4 GSAP ScrollTrigger. */
  readonly scrollProgressRef?: React.MutableRefObject<number | null>;
  /** Optional callback notifying parent of current forming progress (0..1) for quiet UI readout. */
  readonly onProgressChange?: (progress: number) => void;
  /** Static visual displayed while initializing or when WebGL is unavailable. */
  readonly fallback: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
}

const SHEET_LENGTH = 3.55; // Along X axis
const SHEET_THICKNESS = 0.064;
const HALF_CENTER_WEB = 0.48; // Flat central web half-width (total web = 0.96)
const WING_LENGTH = 0.68; // Each folding flange wing length
const BEND_RADIUS = 0.14; // Smooth realistic steel sheet inner bend radius
const PROFILE_SEGMENTS = 64; // Smooth cross-section curvature across both bends

interface ProfileSample {
  z: number;
  y: number;
  nz: number;
  ny: number;
}

/**
 * Evaluates an arc-length preserving cross-section point & outward top normal
 * along a symmetric double-flange steel sheet bent to angle `theta` (0..PI/2).
 */
function sampleBentSheetProfile(
  uNorm: number, // -1 .. +1 across full flat width
  theta: number
): ProfileSample {
  const halfTotal = HALF_CENTER_WEB + WING_LENGTH;
  const s = uNorm * halfTotal;
  const absS = Math.abs(s);
  const sign = s < 0 ? -1 : 1;

  // Flat central web region
  if (absS <= HALF_CENTER_WEB || theta < 0.0005) {
    return { z: s, y: 0, nz: 0, ny: 1 };
  }

  const distPastBendStart = absS - HALF_CENTER_WEB;
  const arcLen = BEND_RADIUS * theta;

  // Curved bend-radius zone (circular arc preserving neutral-axis arc length)
  if (distPastBendStart <= arcLen) {
    const phi = distPastBendStart / BEND_RADIUS; // 0 .. theta
    const zLocal = HALF_CENTER_WEB + BEND_RADIUS * Math.sin(phi);
    const yLocal = BEND_RADIUS * (1 - Math.cos(phi));
    // Inward normal pointing toward center of curvature (+Y, -sign*Z)
    return {
      z: sign * zLocal,
      y: yLocal,
      nz: -sign * Math.sin(phi),
      ny: Math.cos(phi),
    };
  }

  // Straight formed flange wing extending smoothly from tangent of bend arc
  const straightDist = distPastBendStart - arcLen;
  const zArcEnd = HALF_CENTER_WEB + BEND_RADIUS * Math.sin(theta);
  const yArcEnd = BEND_RADIUS * (1 - Math.cos(theta));

  const zLocal = zArcEnd + straightDist * Math.cos(theta);
  const yLocal = yArcEnd + straightDist * Math.sin(theta);

  return {
    z: sign * zLocal,
    y: yLocal,
    nz: -sign * Math.sin(theta),
    ny: Math.cos(theta),
  };
}

interface DeformableSteelSheet {
  readonly mesh: THREE.Mesh;
  readonly geometry: THREE.BufferGeometry;
  readonly updateBend: (theta: number) => void;
}

/**
 * Creates a thick, solid closed brushed-steel sheet BufferGeometry (top skin,
 * bottom skin, and solid machined end caps + edge rims) that deforms cleanly
 * in-place every frame with zero per-frame garbage allocation.
 */
function createDeformableSteelSheet(
  material: THREE.Material
): DeformableSteelSheet {
  const n = PROFILE_SEGMENTS + 1;
  const halfLen = SHEET_LENGTH / 2;
  const halfT = SHEET_THICKNESS / 2;

  // Topology:
  // - Top strip:     2 * n vertices  (x = -halfLen and +halfLen)
  // - Bottom strip:  2 * n vertices
  // - Front end cap: 2 * n vertices  (x = +halfLen, normal +X)
  // - Back end cap:  2 * n vertices  (x = -halfLen, normal -X)
  // - Left wing tip: 4 vertices
  // - Right wing tip: 4 vertices
  const topOffset = 0;
  const botOffset = topOffset + 2 * n;
  const frontOffset = botOffset + 2 * n;
  const backOffset = frontOffset + 2 * n;
  const leftTipOffset = backOffset + 2 * n;
  const rightTipOffset = leftTipOffset + 4;
  const totalVerts = rightTipOffset + 4;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices: number[] = [];

  // Initialize UVs once (brushed grain running cleanly along sheet length X)
  for (let i = 0; i < n; i++) {
    const vCoord = i / PROFILE_SEGMENTS;
    // Top strip
    uvs[(topOffset + i * 2) * 2] = 0;
    uvs[(topOffset + i * 2) * 2 + 1] = vCoord;
    uvs[(topOffset + i * 2 + 1) * 2] = 1;
    uvs[(topOffset + i * 2 + 1) * 2 + 1] = vCoord;

    // Bottom strip
    uvs[(botOffset + i * 2) * 2] = 0;
    uvs[(botOffset + i * 2) * 2 + 1] = vCoord;
    uvs[(botOffset + i * 2 + 1) * 2] = 1;
    uvs[(botOffset + i * 2 + 1) * 2 + 1] = vCoord;

    // Front & back machined cross-section end caps
    uvs[(frontOffset + i * 2) * 2] = vCoord;
    uvs[(frontOffset + i * 2) * 2 + 1] = 1;
    uvs[(frontOffset + i * 2 + 1) * 2] = vCoord;
    uvs[(frontOffset + i * 2 + 1) * 2 + 1] = 0;

    uvs[(backOffset + i * 2) * 2] = vCoord;
    uvs[(backOffset + i * 2) * 2 + 1] = 1;
    uvs[(backOffset + i * 2 + 1) * 2] = vCoord;
    uvs[(backOffset + i * 2 + 1) * 2 + 1] = 0;
  }

  for (let i = 0; i < PROFILE_SEGMENTS; i++) {
    // Top face quads (CCW looking from +Y)
    const t0 = topOffset + i * 2;
    const t1 = t0 + 1;
    const t2 = t0 + 2;
    const t3 = t0 + 3;
    indices.push(t0, t2, t1, t1, t2, t3);

    // Bottom face quads (reversed winding)
    const b0 = botOffset + i * 2;
    const b1 = b0 + 1;
    const b2 = b0 + 2;
    const b3 = b0 + 3;
    indices.push(b0, b1, b2, b1, b3, b2);

    // Front end cap (+X outward normal: (f2 - f0) x (f1 - f0) = +X)
    const f0 = frontOffset + i * 2;
    const f1 = f0 + 1;
    const f2 = f0 + 2;
    const f3 = f0 + 3;
    indices.push(f0, f2, f1, f1, f2, f3);

    // Back end cap (-X outward normal: (k1 - k0) x (k2 - k0) = -X)
    const k0 = backOffset + i * 2;
    const k1 = k0 + 1;
    const k2 = k0 + 2;
    const k3 = k0 + 3;
    indices.push(k0, k1, k2, k1, k3, k2);
  }

  // Wing outer machined edge rims (left = -Z outward, right = +Z outward)
  indices.push(
    leftTipOffset,
    leftTipOffset + 2,
    leftTipOffset + 1,
    leftTipOffset + 1,
    leftTipOffset + 2,
    leftTipOffset + 3
  );
  indices.push(
    rightTipOffset,
    rightTipOffset + 1,
    rightTipOffset + 2,
    rightTipOffset + 1,
    rightTipOffset + 3,
    rightTipOffset + 2
  );

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const normAttr = new THREE.BufferAttribute(normals, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  normAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("normal", normAttr);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  const setV = (
    idx: number,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number
  ) => {
    const p3 = idx * 3;
    positions[p3] = x;
    positions[p3 + 1] = y;
    positions[p3 + 2] = z;
    normals[p3] = nx;
    normals[p3 + 1] = ny;
    normals[p3 + 2] = nz;
  };

  const updateBend = (theta: number) => {
    for (let i = 0; i < n; i++) {
      const uNorm = (i / PROFILE_SEGMENTS) * 2 - 1;
      const sample = sampleBentSheetProfile(uNorm, theta);

      const ty = sample.y + sample.ny * halfT;
      const tz = sample.z + sample.nz * halfT;
      const by = sample.y - sample.ny * halfT;
      const bz = sample.z - sample.nz * halfT;

      // Top skin vertices
      setV(topOffset + i * 2, -halfLen, ty, tz, 0, sample.ny, sample.nz);
      setV(topOffset + i * 2 + 1, halfLen, ty, tz, 0, sample.ny, sample.nz);

      // Bottom skin vertices
      setV(botOffset + i * 2, -halfLen, by, bz, 0, -sample.ny, -sample.nz);
      setV(botOffset + i * 2 + 1, halfLen, by, bz, 0, -sample.ny, -sample.nz);

      // Front end cap (+X normal)
      setV(frontOffset + i * 2, halfLen, ty, tz, 1, 0, 0);
      setV(frontOffset + i * 2 + 1, halfLen, by, bz, 1, 0, 0);

      // Back end cap (-X normal)
      setV(backOffset + i * 2, -halfLen, ty, tz, -1, 0, 0);
      setV(backOffset + i * 2 + 1, -halfLen, by, bz, -1, 0, 0);

      // Leftmost flange outer edge (-Z direction at theta = 0, rotates cleanly with wing)
      if (i === 0) {
        const enx = 0;
        const eny = Math.sin(theta);
        const enz = -Math.cos(theta);
        setV(leftTipOffset, -halfLen, ty, tz, enx, eny, enz);
        setV(leftTipOffset + 1, -halfLen, by, bz, enx, eny, enz);
        setV(leftTipOffset + 2, halfLen, ty, tz, enx, eny, enz);
        setV(leftTipOffset + 3, halfLen, by, bz, enx, eny, enz);
      }

      // Rightmost flange outer edge (+Z direction at theta = 0)
      if (i === n - 1) {
        const enx = 0;
        const eny = Math.sin(theta);
        const enz = Math.cos(theta);
        setV(rightTipOffset, -halfLen, ty, tz, enx, eny, enz);
        setV(rightTipOffset + 1, -halfLen, by, bz, enx, eny, enz);
        setV(rightTipOffset + 2, halfLen, ty, tz, enx, eny, enz);
        setV(rightTipOffset + 3, halfLen, by, bz, enx, eny, enz);
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    geometry.computeBoundingSphere();
  };

  updateBend(0);
  const mesh = new THREE.Mesh(geometry, material);
  return { mesh, geometry, updateBend };
}

/**
 * Conceptual 3D Metal Bending Studio Animation:
 * Demonstrates a brushed-steel plate smoothly transitioning from a flat sheet
 * into a crisp 90-degree C-channel structural profile over an architectural
 * forming datum rail, with realistic metallic reflections and controlled lighting.
 */
export function MetalBendingScene({
  mode,
  paused = false,
  scrollProgressRef,
  onProgressChange,
  fallback,
  children,
  className,
}: MetalBendingSceneProps) {
  const modeRef = useRef<MetalBendPreset>(mode);
  modeRef.current = mode;

  const progressCbRef = useRef(onProgressChange);
  progressCbRef.current = onProgressChange;

  const nudgeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    nudgeRef.current?.();
  }, [mode]);

  const setupScene = useCallback(
    (ctx: ThreeSceneContext): ThreeSceneController => {
      const { scene, camera, renderer, container, quality, requestRender } = ctx;
      nudgeRef.current = requestRender;

      const studioRig = setupStudioEnvironment(scene, renderer, quality, {
        shadowExtent: 4.2,
        floorY: 0,
        gridSize: 10,
        gridDivisions: 14,
        showFloorGrid: true,
      });

      const mats = createStudioMaterials();
      const root = new THREE.Group();

      // -----------------------------------------------------------------------
      // Minimalist Architectural Forming Datum Fixture (Conceptual studio mount,
      // deliberately abstract — never misrepresenting specific factory machinery)
      // -----------------------------------------------------------------------
      const fixtureGroup = new THREE.Group();

      // Lower dark machined steel support base
      const baseBedGeo = new RoundedBoxGeometry(3.86, 0.2, 1.06, 2, 0.018);
      const baseBed = new THREE.Mesh(baseBedGeo, mats.heavyChassisSteel);
      baseBed.position.set(0, 0.1, 0);
      fixtureGroup.add(baseBed);

      // Machined center anvil cradle supporting the flat center web of the steel sheet
      const anvilGeo = new RoundedBoxGeometry(3.64, 0.24, 0.94, 2, 0.016);
      const anvil = new THREE.Mesh(anvilGeo, mats.darkStructuralSteel);
      anvil.position.set(0, 0.32, 0);
      fixtureGroup.add(anvil);

      // Twin precision silver shoulder guides along the bend datum edges
      const guideRailGeo = new RoundedBoxGeometry(3.66, 0.045, 0.045, 2, 0.01);
      for (const zSign of [-1, 1] as const) {
        const guide = new THREE.Mesh(guideRailGeo, mats.anodizedTrim);
        guide.position.set(0, 0.435, zSign * HALF_CENTER_WEB);
        fixtureGroup.add(guide);
      }

      // Twin restrained forge-orange optical bend-axis index hairlines on the datum shoulders
      const datumLineGeo = new THREE.BoxGeometry(3.68, 0.012, 0.014);
      const datumLines: THREE.Mesh[] = [];
      for (const zSign of [-1, 1] as const) {
        const line = new THREE.Mesh(datumLineGeo, mats.forgeOrange);
        line.position.set(0, 0.458, zSign * (HALF_CENTER_WEB + 0.036));
        fixtureGroup.add(line);
        datumLines.push(line);
      }

      // Subtle architectural hold-down pressure bar (descends cleanly during bend stroke)
      const clampGroup = new THREE.Group();
      const clampBeamGeo = new RoundedBoxGeometry(3.58, 0.13, 0.56, 2, 0.016);
      const clampBeam = new THREE.Mesh(clampBeamGeo, mats.darkStructuralSteel);
      clampGroup.add(clampBeam);

      const clampPadGeo = new RoundedBoxGeometry(3.54, 0.035, 0.46, 2, 0.008);
      const clampPad = new THREE.Mesh(clampPadGeo, mats.anodizedTrim);
      clampPad.position.set(0, -0.075, 0);
      clampGroup.add(clampPad);

      const clampAccentGeo = new THREE.BoxGeometry(3.48, 0.02, 0.02);
      const clampAccent = new THREE.Mesh(clampAccentGeo, mats.forgeOrange);
      clampAccent.position.set(0, 0.01, 0.282);
      clampGroup.add(clampAccent);

      // Two clean vertical precision guide columns anchoring the hold-down beam
      const postGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.56, 16);
      for (const xSign of [-1, 1] as const) {
        const post = new THREE.Mesh(postGeo, mats.brushedSteel);
        post.position.set(xSign * 1.42, 0.32, 0);
        clampGroup.add(post);
      }

      clampGroup.position.set(0, 0.92, 0);
      fixtureGroup.add(clampGroup);

      // Deformable real-thickness brushed-steel sheet positioned directly atop the datum anvil
      const steelSheet = createDeformableSteelSheet(mats.brightSteel);
      steelSheet.mesh.position.set(0, 0.476, 0);
      root.add(fixtureGroup, steelSheet.mesh);

      // Soft contact shadow disc (provides crisp ground anchor on mobile too)
      const contactGeo = new THREE.PlaneGeometry(5.1, 2.7);
      const contactMesh = new THREE.Mesh(contactGeo, mats.contactShadow);
      contactMesh.rotation.x = -Math.PI / 2;
      contactMesh.position.set(0, 0.006, 0);
      root.add(contactMesh);

      applyMeshShadows(fixtureGroup, quality.enableShadows);
      if (quality.enableShadows) {
        steelSheet.mesh.castShadow = true;
        steelSheet.mesh.receiveShadow = true;
      }

      scene.add(root);

      // Camera state with generous responsive framing
      const getBaseRadius = (aspect: number) => {
        if (aspect < 1.15) return 6.85;
        if (aspect < 1.45) return 6.05;
        return 5.45;
      };

      const lookTarget = new THREE.Vector3(0, 0.54, 0);
      const state = {
        baseRadius: getBaseRadius(camera.aspect),
        currentProgress: quality.reducedMotion ? 0.85 : 0.0,
        lastReportedBucket: -1,
        pointerX: 0,
        pointerY: 0,
        targetPointerX: 0,
        targetPointerY: 0,
      };

      const smoothstep = (edge0: number, edge1: number, x: number) => {
        const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
      };

      /**
       * Maps a continuous cycle time (0..1) into a calm, industrial mechanical
       * sequence: flat dwell -> smooth controlled bend -> formed 90-deg hold -> smooth release.
       */
      const cycleToBendProgress = (cycleT: number) => {
        if (cycleT < 0.12) return 0;
        if (cycleT < 0.52) return smoothstep(0.12, 0.52, cycleT);
        if (cycleT < 0.78) return 1;
        return 1 - smoothstep(0.78, 0.96, cycleT);
      };

      const applyFormingPose = (progress: number, elapsed: number) => {
        const clamped = THREE.MathUtils.clamp(progress, 0, 1);
        const theta = clamped * (Math.PI / 2); // 0° -> 90° precision C-channel
        steelSheet.updateBend(theta);

        // Hold-down pressure bar engages flush onto the steel web while bending,
        // then lifts cleanly so the formed channel profile is unobstructed
        const engaged = clamped > 0.02 && clamped < 0.98;
        const clampStroke = engaged
          ? Math.min(1, Math.sin(clamped * Math.PI) * 1.45)
          : clamped >= 0.98
            ? 0.12
            : 0;
        clampGroup.position.y = THREE.MathUtils.lerp(0.94, 0.608, clampStroke);

        // Subtle camera orbit sweeps light smoothly across the forming bend radius
        const driftAz = quality.reducedMotion ? 0 : Math.sin(elapsed * 0.34) * 0.08;
        const azimuth = 0.68 + driftAz + clamped * 0.22 + state.pointerX * 0.18;
        const elevation = THREE.MathUtils.clamp(
          0.34 + clamped * 0.07 - state.pointerY * 0.08,
          0.18,
          0.65
        );
        const radius = state.baseRadius - clamped * 0.18;

        camera.position.set(
          lookTarget.x + Math.cos(elevation) * Math.sin(azimuth) * radius,
          lookTarget.y + Math.sin(elevation) * radius,
          lookTarget.z + Math.cos(elevation) * Math.cos(azimuth) * radius
        );
        camera.lookAt(lookTarget);

        // Key light & warm rim light glide with bend angle to accentuate the curving brushed-steel crease
        studioRig.keyLight.position.x = 5.5 + clamped * 2.1 + state.pointerX * 1.1;
        studioRig.keyLight.position.y = 7.6 + clamped * 1.1;
        studioRig.rimLight.intensity = 0.52 + clamped * 0.34;

        // Throttled UI readout callback (~20 buckets to prevent React re-render churn)
        const bucket = Math.round(clamped * 20);
        if (bucket !== state.lastReportedBucket) {
          state.lastReportedBucket = bucket;
          progressCbRef.current?.(clamped);
        }
      };

      // Restrained desktop pointer inspection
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

      // Render crisp initial frame (75% formed pose on reduced motion, gentle mid-bend on first paint)
      applyFormingPose(quality.reducedMotion ? 0.86 : 0.35, 0);

      return {
        update: (dt, elapsed) => {
          const damp = dt > 0 ? 1 - Math.exp(-6.0 * dt) : 1;
          state.pointerX += (state.targetPointerX - state.pointerX) * damp;
          state.pointerY += (state.targetPointerY - state.pointerY) * damp;

          let targetProgress: number;
          const activeMode = modeRef.current;

          if (activeMode === "flat") {
            targetProgress = 0;
          } else if (activeMode === "v-bend") {
            targetProgress = 0.5;
          } else if (activeMode === "channel") {
            targetProgress = 1.0;
          } else if (
            scrollProgressRef?.current !== null &&
            scrollProgressRef?.current !== undefined
          ) {
            // Stage 4 ScrollTrigger smoothly drives bend angle when active
            targetProgress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
          } else if (quality.reducedMotion) {
            targetProgress = 0.86;
          } else {
            // Smooth 8.5s industrial forming loop starting cleanly near 30% so initial visual is unmistakable
            const cycleT = ((elapsed + 2.1) % 8.5) / 8.5;
            targetProgress = cycleToBendProgress(cycleT);
          }

          const blend = dt > 0 ? 1 - Math.exp(-7.5 * dt) : 1;
          state.currentProgress +=
            (targetProgress - state.currentProgress) * blend;

          applyFormingPose(state.currentProgress, elapsed);
          return true;
        },
        onResize: (width, height) => {
          state.baseRadius = getBaseRadius(width / Math.max(1, height));
          applyFormingPose(state.currentProgress, 0);
        },
        dispose: () => {
          nudgeRef.current = null;
          if (allowPointer) {
            container.removeEventListener("pointermove", onPointerMove);
            container.removeEventListener("pointerleave", onPointerLeave);
          }
          disposeGeometriesInGroup(root);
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
      ariaLabel="Conceptual 3D metal-bending study showing a brushed-steel sheet forming smoothly into a 90-degree structural channel"
      fallback={fallback}
      paused={paused}
      fov={32}
      className={className}
    >
      {children}
    </ThreeStageCanvas>
  );
}
