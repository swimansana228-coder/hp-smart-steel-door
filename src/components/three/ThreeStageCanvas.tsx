"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import {
  getDeviceQualityProfile,
  isWebGLSupported,
  type ThreeQualityProfile,
} from "@/lib/three/studioSetup";
import { cn } from "@/lib/utils";

export interface ThreeSceneContext {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly container: HTMLDivElement;
  readonly quality: ThreeQualityProfile;
  readonly requestRender: () => void;
}

export interface ThreeSceneController {
  /** Called on each active animation frame while visible and not paused. Return true to render. */
  readonly update?: (dt: number, elapsed: number) => boolean | void;
  /** Called whenever container dimensions change. */
  readonly onResize?: (width: number, height: number) => void;
  /** Called before WebGLRenderer disposal to free scene geometries, materials, and listeners. */
  readonly dispose: () => void;
}

export interface ThreeStageCanvasProps {
  /** Factory that builds the Three.js scene and returns an update/dispose controller. */
  readonly setupScene: (ctx: ThreeSceneContext) => ThreeSceneController;
  /** Accessible description attached to the WebGL canvas element (`role="img"`). */
  readonly ariaLabel: string;
  /** Static visual shown while lazy-loading, when WebGL is unavailable, or after context loss. */
  readonly fallback: ReactNode;
  /** Optional overlay controls (toggle buttons, phase caption) rendered above the canvas. */
  readonly children?: ReactNode;
  /** Explicit container class (should include an aspect ratio or fixed height to prevent CLS). */
  readonly className?: string;
  /** Camera field of view in degrees. */
  readonly fov?: number;
  /** Keep continuous animation active while visible (false = demand-only rendering). */
  readonly animate?: boolean;
  /** User-controlled pause state (freezes continuous motion while keeping the current frame rendered). */
  readonly paused?: boolean;
  /** If true, mounts WebGL immediately (used for above-the-fold Hero). Otherwise waits until near viewport. */
  readonly eager?: boolean;
  /** Optional background color hex for WebGL clear (defaults to transparent over dark architectural surface). */
  readonly clearColor?: number | null;
}

/**
 * Reusable client-only WebGL canvas host with:
 * - Lazy viewport mounting & far-offscreen context release (keeps GPU context count minimal on mobile)
 * - Automatic off-screen & hidden-tab RAF pausing
 * - Container-aware ResizeObserver
 * - DPR capping & WebGL context-loss fallback
 * - Strict prefers-reduced-motion single-frame static rendering
 */
export function ThreeStageCanvas({
  setupScene,
  ariaLabel,
  fallback,
  children,
  className,
  fov = 34,
  animate = true,
  paused = false,
  eager = false,
  clearColor = null,
}: ThreeStageCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const setupSceneRef = useRef(setupScene);
  setupSceneRef.current = setupScene;

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [shouldMountGl, setShouldMountGl] = useState(eager);
  const [isVisible, setIsVisible] = useState(eager);
  const [webglReady, setWebglReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  // Observe proximity for mounting / releasing WebGL context and visibility for RAF pause
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldMountGl(true);
      setIsVisible(true);
      return;
    }

    const isMobileViewport =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches;

    const mountObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setShouldMountGl(entry.isIntersecting);
      },
      {
        rootMargin: isMobileViewport
          ? "220px 0px 220px 0px"
          : "420px 0px 420px 0px",
        threshold: 0,
      }
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.03 }
    );

    mountObserver.observe(host);
    visibilityObserver.observe(host);

    return () => {
      mountObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  // Initialize and drive WebGLRenderer only while mounted near viewport
  useEffect(() => {
    if (!shouldMountGl) {
      setWebglReady(false);
      return;
    }

    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    if (!isWebGLSupported()) {
      setWebglUnavailable(true);
      setWebglReady(false);
      return;
    }

    const quality = getDeviceQualityProfile();
    const width = Math.max(1, mountEl.clientWidth);
    const height = Math.max(1, mountEl.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: clearColor === null,
        powerPreference: quality.isMobile ? "low-power" : "high-performance",
        stencil: false,
      });
    } catch {
      setWebglUnavailable(true);
      setWebglReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    if (clearColor !== null) {
      renderer.setClearColor(clearColor, 1);
    } else {
      renderer.setClearColor(0x000000, 0);
    }

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", ariaLabel);
    mountEl.innerHTML = "";
    mountEl.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 60);

    let disposed = false;
    let rafId: number | null = null;
    let needsRender = true;
    let lastTimestamp = performance.now();
    let lastDrawTimestamp = lastTimestamp;
    let elapsed = 0;
    let reducedMotionActive = quality.reducedMotion;
    let controller: ThreeSceneController | null = null;
    // Cap continuous redraws to ~30fps on mobile to keep ordinary Android phones cool & responsive
    const minFrameMs = quality.isMobile ? 32 : 0;

    function renderFrame() {
      if (disposed) return;
      renderer.render(scene, camera);
    }

    function tick(now: number) {
      rafId = null;
      if (disposed || !controller) return;

      const shouldRunContinuous =
        animate &&
        !reducedMotionActive &&
        !pausedRef.current &&
        isVisibleRef.current &&
        !document.hidden;

      if (shouldRunContinuous) {
        const sinceDraw = now - lastDrawTimestamp;
        if (minFrameMs > 0 && sinceDraw < minFrameMs && !needsRender) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
        lastTimestamp = now;
        lastDrawTimestamp = now;
        elapsed += dt;
        const dirty = controller.update?.(dt, elapsed);
        if (dirty !== false || needsRender) {
          needsRender = false;
          renderFrame();
        }
        rafId = window.requestAnimationFrame(tick);
      } else if (needsRender) {
        needsRender = false;
        lastTimestamp = now;
        lastDrawTimestamp = now;
        controller.update?.(0, elapsed);
        renderFrame();
      }
    }

    const requestRender = () => {
      if (disposed) return;
      needsRender = true;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const handleReducedMotionChange = (evt: MediaQueryListEvent) => {
      reducedMotionActive = evt.matches;
      if (!reducedMotionActive && isVisibleRef.current && !pausedRef.current) {
        lastTimestamp = performance.now();
        requestRender();
      }
    };
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    controller = setupSceneRef.current({
      scene,
      camera,
      renderer,
      container: mountEl,
      quality,
      requestRender,
    });

    // Render initial posed frame immediately so there is never an empty canvas
    controller.update?.(0, 0);
    renderFrame();
    setWebglReady(true);

    if (animate && !reducedMotionActive) {
      rafId = window.requestAnimationFrame(tick);
    }

    // Resume loop whenever visibility or tab focus changes
    const handleVisibilityChange = () => {
      if (!document.hidden && isVisibleRef.current) {
        lastTimestamp = performance.now();
        requestRender();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Watch visibility ref transitions via custom event on container
    const handleResumeEvent = () => {
      lastTimestamp = performance.now();
      requestRender();
    };
    mountEl.addEventListener("hp-three-resume", handleResumeEvent);

    // Container-aware ResizeObserver
    const ro = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(1, Math.round(entry.contentRect.width));
      const nextH = Math.max(1, Math.round(entry.contentRect.height));
      if (nextW === 0 || nextH === 0) return;

      const nextDpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(nextW, nextH, false);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      controller?.onResize?.(nextW, nextH);
      requestRender();
    });
    ro.observe(mountEl);

    // Handle GPU context loss cleanly
    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setWebglReady(false);
    };
    const onContextRestored = () => {
      lastTimestamp = performance.now();
      setWebglReady(true);
      requestRender();
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);

    return () => {
      disposed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      ro.disconnect();
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      mountEl.removeEventListener("hp-three-resume", handleResumeEvent);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      controller?.dispose();
      renderer.dispose();
      if (canvas.parentNode === mountEl) {
        mountEl.removeChild(canvas);
      }
    };
  }, [shouldMountGl, ariaLabel, fov, animate, clearColor]);

  // Nudge the active canvas loop when returning into viewport or unpausing
  useEffect(() => {
    if (isVisible && !paused && canvasMountRef.current) {
      canvasMountRef.current.dispatchEvent(new CustomEvent("hp-three-resume"));
    }
  }, [isVisible, paused]);

  return (
    <div
      ref={hostRef}
      data-webgl-stage={webglUnavailable ? "fallback" : webglReady ? "active" : "loading"}
      className={cn("relative overflow-hidden bg-charcoal-950", className)}
    >
      {/* Static visual fallback (visible before first frame, when off-screen, or without WebGL) */}
      <div
        aria-hidden={webglReady && !webglUnavailable}
        className={cn(
          "absolute inset-0 transition-opacity duration-300",
          webglReady && !webglUnavailable
            ? "pointer-events-none opacity-0"
            : "opacity-100"
        )}
      >
        {fallback}
      </div>

      {/* Live WebGL Canvas Mount */}
      {!webglUnavailable && (
        <div
          ref={canvasMountRef}
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            webglReady ? "opacity-100" : "opacity-0"
          )}
        />
      )}

      {/* Optional studio overlay UI (hidden cleanly when showing static WebGL-unavailable fallback) */}
      {webglReady && !webglUnavailable && children}
    </div>
  );
}
