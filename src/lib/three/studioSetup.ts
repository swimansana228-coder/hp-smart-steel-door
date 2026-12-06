"use client";

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface ThreeQualityProfile {
  readonly isMobile: boolean;
  readonly isCoarsePointer: boolean;
  readonly isConstrainedMobile: boolean;
  readonly reducedMotion: boolean;
  readonly maxDpr: number;
  readonly enableShadows: boolean;
  readonly shadowMapSize: number;
  readonly environmentIntensity: number;
}

declare global {
  interface Window {
    /** Optional QA-only hook to test the WebGL-unavailable static fallback path. */
    __HP_FORCE_NO_WEBGL?: boolean;
    /** Optional QA-only hook to test constrained/low-power mobile click-to-load 3D mode. */
    __HP_FORCE_CONSTRAINED_MOBILE?: boolean;
    /** Lightweight runtime telemetry read by automated QA suites. */
    __HP_3D_TELEMETRY?: {
      activeContexts: number;
      framesRendered: number;
    };
  }
}

let cachedWebGLSupport: boolean | null = null;

/**
 * Checks whether the browser can create a working WebGL context without
 * leaking a context slot.
 */
export function isWebGLSupported(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  if (window.__HP_FORCE_NO_WEBGL === true) {
    return false;
  }
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { powerPreference: "high-performance" }) ||
      canvas.getContext("webgl", { powerPreference: "high-performance" }) ||
      canvas.getContext("experimental-webgl");

    if (!gl) {
      cachedWebGLSupport = false;
      return false;
    }

    const loseExt = (gl as WebGLRenderingContext).getExtension(
      "WEBGL_lose_context"
    );
    loseExt?.loseContext();
    cachedWebGLSupport = true;
    return true;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

/**
 * Computes conservative rendering quality settings tailored to desktop vs.
 * ordinary mobile devices so GPU/battery usage stays well within budget.
 */
export function getDeviceQualityProfile(): ThreeQualityProfile {
  if (typeof window === "undefined") {
    return {
      isMobile: true,
      isCoarsePointer: true,
      isConstrainedMobile: false,
      reducedMotion: false,
      maxDpr: 1,
      enableShadows: false,
      shadowMapSize: 512,
      environmentIntensity: 0.85,
    };
  }

  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const saveData = Boolean(nav.connection?.saveData);
  const lowMemory =
    typeof nav.deviceMemory === "number" && nav.deviceMemory <= 3;
  const lowCores =
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency <= 4;

  const isConstrainedMobile =
    window.__HP_FORCE_CONSTRAINED_MOBILE === true ||
    (isMobile && (saveData || lowMemory || lowCores));

  return {
    isMobile,
    isCoarsePointer,
    isConstrainedMobile,
    reducedMotion,
    maxDpr: isMobile ? 1.25 : 1.75,
    enableShadows: !isMobile,
    shadowMapSize: isMobile ? 512 : 1024,
    environmentIntensity: isMobile ? 0.86 : 0.94,
  };
}

// CPU-side cached procedural canvases (generated once, reused safely across contexts)
let cachedBrushedCanvas: HTMLCanvasElement | null = null;
let cachedCheckerCanvas: HTMLCanvasElement | null = null;
let cachedContactShadowCanvas: HTMLCanvasElement | null = null;
let cachedWoodGrainCanvas: HTMLCanvasElement | null = null;
let cachedDoorArtworkCanvas: HTMLCanvasElement | null = null;

function getBrushedMetalCanvas(): HTMLCanvasElement {
  if (cachedBrushedCanvas) return cachedBrushedCanvas;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    // Deterministic pseudo-random brushed horizontal steel grain
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < size; y++) {
      const base = Math.floor(110 + rand() * 36);
      ctx.fillStyle = `rgb(${base},${base},${base})`;
      ctx.fillRect(0, y, size, 1);

      // Subtle directional micro-scratches
      const streaks = 2 + Math.floor(rand() * 3);
      for (let s = 0; s < streaks; s++) {
        const x = Math.floor(rand() * size);
        const w = 24 + Math.floor(rand() * 110);
        const lum = Math.floor(92 + rand() * 72);
        ctx.fillStyle = `rgba(${lum},${lum},${lum},0.45)`;
        ctx.fillRect(x, y, w, 1);
      }
    }
  }

  cachedBrushedCanvas = canvas;
  return canvas;
}

function getCheckerPlateCanvas(): HTMLCanvasElement {
  if (cachedCheckerCanvas) return cachedCheckerCanvas;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#6c6c6c";
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    ctx.fillStyle = "#c8c8c8";
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        ctx.save();
        ctx.translate(x + step * 0.5, y + step * 0.5);
        ctx.rotate(alt ? Math.PI / 4 : -Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, 0, 9.5, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  cachedCheckerCanvas = canvas;
  return canvas;
}

function getContactShadowCanvas(): HTMLCanvasElement {
  if (cachedContactShadowCanvas) return cachedContactShadowCanvas;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0.62)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.24)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  cachedContactShadowCanvas = canvas;
  return canvas;
}

/**
 * Procedural warm dark mahogany/walnut vertical wood-grain texture consistent
 * with H.P. Smart Steel Door's actual framed bathroom door lower panels.
 */
function getDarkWoodGrainCanvas(): HTMLCanvasElement {
  if (cachedWoodGrainCanvas) return cachedWoodGrainCanvas;

  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
    baseGrad.addColorStop(0, "#3a2117");
    baseGrad.addColorStop(0.5, "#4a2a1d");
    baseGrad.addColorStop(1, "#351d14");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    let seed = 8813;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let x = 0; x < w; x += 2) {
      const shade = Math.floor(28 + rand() * 34);
      const r = Math.min(95, shade + 28);
      const g = Math.min(54, Math.floor(shade * 0.62) + 8);
      const b = Math.min(38, Math.floor(shade * 0.42) + 4);
      ctx.fillStyle = `rgba(${r},${g},${b},0.48)`;
      ctx.fillRect(x, 0, 1 + Math.floor(rand() * 2), h);
    }

    // Subtle organic wood grain waves
    ctx.strokeStyle = "rgba(22, 10, 6, 0.28)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) {
      const startX = rand() * w;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.bezierCurveTo(
        startX + (rand() - 0.5) * 20,
        h * 0.33,
        startX + (rand() - 0.5) * 20,
        h * 0.66,
        startX + (rand() - 0.5) * 10,
        h
      );
      ctx.stroke();
    }
  }

  cachedWoodGrainCanvas = canvas;
  return canvas;
}

/**
 * Procedural serene zen-water & botanical upper decorative artwork panel texture
 * harmonized with H.P. Smart Steel Door's real decorative bathroom doors
 * (clearly conceptual — never pretending to be a photograph).
 */
function getDecorativeDoorArtworkCanvas(): HTMLCanvasElement {
  if (cachedDoorArtworkCanvas) return cachedDoorArtworkCanvas;

  const w = 256;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Soft luminous emerald-teal sanctuary backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#5fa39c");
    bg.addColorStop(0.35, "#337c7a");
    bg.addColorStop(0.68, "#1e5d66");
    bg.addColorStop(1, "#123742");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft backlit waterfall / mist glow column
    const mist = ctx.createRadialGradient(w * 0.52, h * 0.34, 8, w * 0.52, h * 0.38, w * 0.72);
    mist.addColorStop(0, "rgba(226, 248, 245, 0.72)");
    mist.addColorStop(0.42, "rgba(130, 206, 198, 0.32)");
    mist.addColorStop(1, "rgba(18, 55, 66, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, w, h);

    // Subtle cascading water veil lines
    ctx.strokeStyle = "rgba(224, 247, 244, 0.24)";
    for (let i = 0; i < 12; i++) {
      const x = w * 0.34 + i * 7.5;
      ctx.lineWidth = 1.2 + (i % 3) * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.14);
      ctx.quadraticCurveTo(x + (i % 2 === 0 ? 5 : -5), h * 0.48, x + 2, h * 0.74);
      ctx.stroke();
    }

    // Minimalist zen balanced river stones silhouette near lower third
    const drawStone = (cx: number, cy: number, rx: number, ry: number, tone: string) => {
      const g = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.3, 2, cx, cy, rx * 1.15);
      g.addColorStop(0, tone);
      g.addColorStop(1, "#152529");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawStone(w * 0.52, h * 0.75, 56, 22, "#4e6d68");
    drawStone(w * 0.51, h * 0.66, 40, 17, "#658680");
    drawStone(w * 0.52, h * 0.585, 27, 13, "#7fa099");

    // Delicate botanical bamboo fronds framing top-left & top-right
    ctx.strokeStyle = "rgba(18, 52, 46, 0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, 0);
    ctx.quadraticCurveTo(w * 0.22, h * 0.22, w * 0.34, h * 0.32);
    ctx.stroke();

    const leaves: Array<[number, number, number, number, number]> = [
      [w * 0.22, h * 0.16, 26, 6, -0.45],
      [w * 0.28, h * 0.23, 24, 5.5, 0.38],
      [w * 0.17, h * 0.26, 22, 5.5, 0.55],
      [w * 0.82, h * 0.18, 26, 6, -0.52],
      [w * 0.76, h * 0.26, 22, 5, -0.82],
    ];
    ctx.fillStyle = "rgba(38, 102, 82, 0.65)";
    for (const [lx, ly, rx, ry, rot] of leaves) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Gentle water ripple rings at bottom
    ctx.strokeStyle = "rgba(205, 240, 236, 0.25)";
    ctx.lineWidth = 1.4;
    for (const [ry, rx] of [
      [h * 0.85, 68],
      [h * 0.89, 92],
      [h * 0.93, 52],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(w * 0.52, ry, rx, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  cachedDoorArtworkCanvas = canvas;
  return canvas;
}

export interface StudioMaterialPalette {
  readonly brushedSteel: THREE.MeshStandardMaterial;
  readonly brightSteel: THREE.MeshStandardMaterial;
  readonly darkStructuralSteel: THREE.MeshStandardMaterial;
  readonly heavyChassisSteel: THREE.MeshStandardMaterial;
  readonly checkerFloorSteel: THREE.MeshStandardMaterial;
  readonly millAluminium: THREE.MeshStandardMaterial;
  readonly anodizedTrim: THREE.MeshStandardMaterial;
  readonly forgeOrange: THREE.MeshStandardMaterial;
  readonly rubberMatte: THREE.MeshStandardMaterial;
  readonly darkDoorPanel: THREE.MeshStandardMaterial;
  readonly espressoDoorFrame: THREE.MeshStandardMaterial;
  readonly walnutDoorPanel: THREE.MeshStandardMaterial;
  readonly decorativeDoorArt: THREE.MeshPhysicalMaterial;
  readonly satinChampagneHardware: THREE.MeshStandardMaterial;
  readonly frostedGlass: THREE.MeshPhysicalMaterial;
  readonly contactShadow: THREE.MeshBasicMaterial;
  readonly dispose: () => void;
}

/**
 * Builds a cohesive industrial PBR material palette calibrated for
 * H.P. Smart Steel Door's black, white, silver, and selective forge-orange identity.
 * Each renderer gets its own CanvasTexture wrappers so disposal is isolated per WebGL context.
 */
export function createStudioMaterials(): StudioMaterialPalette {
  const brushedTex = new THREE.CanvasTexture(getBrushedMetalCanvas());
  brushedTex.wrapS = THREE.RepeatWrapping;
  brushedTex.wrapT = THREE.RepeatWrapping;
  brushedTex.repeat.set(3, 2);

  const checkerTex = new THREE.CanvasTexture(getCheckerPlateCanvas());
  checkerTex.wrapS = THREE.RepeatWrapping;
  checkerTex.wrapT = THREE.RepeatWrapping;
  checkerTex.repeat.set(7, 4);

  const contactTex = new THREE.CanvasTexture(getContactShadowCanvas());

  const woodTex = new THREE.CanvasTexture(getDarkWoodGrainCanvas());
  woodTex.colorSpace = THREE.SRGBColorSpace;
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;

  const doorArtTex = new THREE.CanvasTexture(getDecorativeDoorArtworkCanvas());
  doorArtTex.colorSpace = THREE.SRGBColorSpace;

  const brushedSteel = new THREE.MeshStandardMaterial({
    color: 0xaab4c4,
    metalness: 0.84,
    roughness: 0.36,
    bumpMap: brushedTex,
    bumpScale: 0.009,
    roughnessMap: brushedTex,
  });

  const brightSteel = new THREE.MeshStandardMaterial({
    color: 0xd4dce8,
    metalness: 0.88,
    roughness: 0.27,
    bumpMap: brushedTex,
    bumpScale: 0.005,
    roughnessMap: brushedTex,
  });

  const darkStructuralSteel = new THREE.MeshStandardMaterial({
    color: 0x2f3846,
    metalness: 0.7,
    roughness: 0.42,
    bumpMap: brushedTex,
    bumpScale: 0.007,
  });

  const heavyChassisSteel = new THREE.MeshStandardMaterial({
    color: 0x1b212b,
    metalness: 0.62,
    roughness: 0.5,
  });

  const checkerFloorSteel = new THREE.MeshStandardMaterial({
    color: 0x3b4452,
    metalness: 0.74,
    roughness: 0.44,
    bumpMap: checkerTex,
    bumpScale: 0.018,
  });

  const millAluminium = new THREE.MeshStandardMaterial({
    color: 0xedf2f8,
    metalness: 0.91,
    roughness: 0.19,
    bumpMap: brushedTex,
    bumpScale: 0.003,
    roughnessMap: brushedTex,
  });

  const anodizedTrim = new THREE.MeshStandardMaterial({
    color: 0xd4dce6,
    metalness: 0.88,
    roughness: 0.18,
  });

  const forgeOrange = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    metalness: 0.22,
    roughness: 0.36,
  });

  const rubberMatte = new THREE.MeshStandardMaterial({
    color: 0x121418,
    metalness: 0.06,
    roughness: 0.88,
  });

  const darkDoorPanel = new THREE.MeshStandardMaterial({
    color: 0x20252e,
    metalness: 0.42,
    roughness: 0.46,
    bumpMap: brushedTex,
    bumpScale: 0.004,
  });

  const espressoDoorFrame = new THREE.MeshStandardMaterial({
    color: 0x2d201a,
    metalness: 0.62,
    roughness: 0.34,
    bumpMap: brushedTex,
    bumpScale: 0.004,
  });

  const walnutDoorPanel = new THREE.MeshStandardMaterial({
    map: woodTex,
    bumpMap: woodTex,
    bumpScale: 0.008,
    metalness: 0.08,
    roughness: 0.5,
  });

  const decorativeDoorArt = new THREE.MeshPhysicalMaterial({
    map: doorArtTex,
    metalness: 0.06,
    roughness: 0.14,
    clearcoat: 0.88,
    clearcoatRoughness: 0.1,
  });

  const satinChampagneHardware = new THREE.MeshStandardMaterial({
    color: 0xd9cbb5,
    metalness: 0.88,
    roughness: 0.22,
  });

  const frostedGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdde6f2,
    metalness: 0.1,
    roughness: 0.18,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
  });

  const allMaterials: THREE.Material[] = [
    brushedSteel,
    brightSteel,
    darkStructuralSteel,
    heavyChassisSteel,
    checkerFloorSteel,
    millAluminium,
    anodizedTrim,
    forgeOrange,
    rubberMatte,
    darkDoorPanel,
    espressoDoorFrame,
    walnutDoorPanel,
    decorativeDoorArt,
    satinChampagneHardware,
    frostedGlass,
    contactShadow,
  ];
  const allTextures: THREE.Texture[] = [
    brushedTex,
    checkerTex,
    contactTex,
    woodTex,
    doorArtTex,
  ];

  return {
    brushedSteel,
    brightSteel,
    darkStructuralSteel,
    heavyChassisSteel,
    checkerFloorSteel,
    millAluminium,
    anodizedTrim,
    forgeOrange,
    rubberMatte,
    darkDoorPanel,
    espressoDoorFrame,
    walnutDoorPanel,
    decorativeDoorArt,
    satinChampagneHardware,
    frostedGlass,
    contactShadow,
    dispose: () => {
      for (const m of allMaterials) m.dispose();
      for (const t of allTextures) t.dispose();
    },
  };
}

export interface StudioRig {
  readonly keyLight: THREE.DirectionalLight;
  readonly fillLight: THREE.DirectionalLight;
  readonly rimLight: THREE.DirectionalLight;
  readonly dispose: () => void;
}

/**
 * Configures renderer color management, ACES tone mapping, RoomEnvironment PMREM
 * reflections, directional shadows, and a balanced architectural 3-point studio rig.
 */
export function setupStudioEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  quality: ThreeQualityProfile,
  options?: {
    readonly shadowExtent?: number;
    readonly floorY?: number;
    readonly gridSize?: number;
    readonly gridDivisions?: number;
    readonly showFloorGrid?: boolean;
  }
): StudioRig {
  THREE.ColorManagement.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // Must enable shadowMap BEFORE any castShadow / receiveShadow flags
  if (quality.enableShadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  } else {
    renderer.shadowMap.enabled = false;
  }

  // Procedural neutral studio environment for convincing brushed-metal reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = quality.environmentIntensity;
  roomEnv.dispose();
  pmrem.dispose();

  // Studio 3-point lighting tuned for metallic surfaces on charcoal architectural ground
  const hemi = new THREE.HemisphereLight(0xf1f5fa, 0x161b24, 0.52);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff9f2, 2.25);
  keyLight.position.set(6.5, 8.5, 5.5);
  if (quality.enableShadows) {
    const ext = options?.shadowExtent ?? 5.2;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -ext;
    keyLight.shadow.camera.right = ext;
    keyLight.shadow.camera.top = ext;
    keyLight.shadow.camera.bottom = -ext;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 2.4;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xcfe0f7, 1.05);
  fillLight.position.set(-6.0, 4.2, 4.5);
  scene.add(fillLight);

  // Subtle restrained warm forge-orange grazing back rim to separate dark structural steel
  const rimLight = new THREE.DirectionalLight(0xfb7136, 0.58);
  rimLight.position.set(-4.2, 3.0, -6.5);
  scene.add(rimLight);

  const disposables: Array<{ dispose: () => void }> = [];
  const floorY = options?.floorY ?? 0;

  if (quality.enableShadows) {
    const shadowFloorGeo = new THREE.PlaneGeometry(18, 18);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.44 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = floorY;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);
    disposables.push(shadowFloorGeo, shadowFloorMat);
  }

  if (options?.showFloorGrid !== false) {
    const gridSize = options?.gridSize ?? 11;
    const gridDivisions = options?.gridDivisions ?? 14;
    const grid = new THREE.GridHelper(
      gridSize,
      gridDivisions,
      0x39414f,
      0x1e242e
    );
    grid.position.y = floorY - 0.004;
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.42;
    scene.add(grid);
    disposables.push(grid.geometry, gridMat);
  }

  return {
    keyLight,
    fillLight,
    rimLight,
    dispose: () => {
      envRT.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}

/**
 * Enables selective castShadow / receiveShadow on meshes inside a structural group.
 */
export function applyMeshShadows(
  object: THREE.Object3D,
  enabled: boolean
): void {
  if (!enabled) return;
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/**
 * Safely disposes all unique BufferGeometries inside an Object3D subtree.
 * Materials are disposed via StudioMaterialPalette.dispose().
 */
export function disposeGeometriesInGroup(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  root.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      if (child.geometry) {
        geometries.add(child.geometry);
      }
    }
  });
  geometries.forEach((geo) => geo.dispose());
}
