"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
  MOTION,
  ScrollTrigger,
} from "@/lib/motion/gsapConfig";
import { cn } from "@/lib/utils";

export interface CinematicPhotoItem {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly title?: string;
  readonly subtitle?: string;
}

export type CinematicPhotoVariant = "hero" | "cinema" | "feature" | "portrait";

interface CinematicPhotoStageProps {
  readonly photo: CinematicPhotoItem;
  /** Optional authentic fallback photograph if a CMS photo fails to load */
  readonly fallbackPhoto?: CinematicPhotoItem;
  /**
   * "auto" selects `contain` for vertical portraits (preserving full bathroom door
   * frames without cropping) and `cover` for landscape builds/workshop photography.
   */
  readonly fit?: "auto" | "cover" | "contain";
  /** Motion profile controlling entrance reveal, drift, scroll parallax, and 2.5D tilt */
  readonly variant?: CinematicPhotoVariant;
  /**
   * Enables subtle slow camera push-in drift on desktop (auto-paused when scrolled off-screen).
   * Defaults to true on "hero" variant; can be opted into on featured portfolio cinema viewers.
   */
  readonly enableCameraPush?: boolean;
  /** Directional mask wipe hint when stepping forward (1) or backward (-1) between photos */
  readonly transitionDirection?: 1 | -1;
  /** Only set true on above-the-fold LCP hero images */
  readonly priority?: boolean;
  /** Responsive Next.js Image sizes attribute */
  readonly sizes: string;
  /** Viewport aspect-ratio class (defaults to aspect-[4/3] sm:aspect-[16/10]) */
  readonly aspectClassName?: string;
  /** Optional handler to open the active photograph in the full-screen lightbox */
  readonly onInspect?: () => void;
  /** Accessible label for the full-screen inspection trigger */
  readonly inspectLabel?: string;
  /** Shows a subtle bottom-right expand affordance on hover/focus when onInspect is set */
  readonly showInspectHint?: boolean;
  /** Optional non-interactive overlays or sibling controls */
  readonly children?: ReactNode;
  readonly className?: string;
}

/**
 * Real-Photography 2.5D Cinematic Stage.
 *
 * Uses lightweight GPU-composited CSS 3D perspective and GSAP + ScrollTrigger
 * to give genuine H.P. Smart Steel Door photographs subtle architectural depth:
 * - Layered entrance clip-path curtain reveal + decelerating camera push-in
 * - Multi-plane 2.5D separation (studio backdrop, product photograph, specular rim glaze)
 * - Controlled desktop pointer perspective tilt & counter-parallax (never warping metalwork)
 * - Smooth crossfade + masked reveal transitions when switching between real builds
 * - Automatic pausing off-screen and complete static accessibility under reduced motion
 */
export function CinematicPhotoStage({
  photo,
  fallbackPhoto,
  fit = "auto",
  variant = "cinema",
  enableCameraPush,
  transitionDirection = 1,
  priority = false,
  sizes,
  aspectClassName = "aspect-[4/3] sm:aspect-[16/10]",
  onInspect,
  inspectLabel,
  showInspectHint = true,
  children,
  className,
}: CinematicPhotoStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltFrameRef = useRef<HTMLDivElement>(null);
  const scrollLayerRef = useRef<HTMLDivElement>(null);
  const driftLayerRef = useRef<HTMLDivElement>(null);
  const activePlateRef = useRef<HTMLDivElement>(null);
  const sheenLayerRef = useRef<HTMLDivElement>(null);
  const hasRevealedRef = useRef(false);
  const directionRef = useRef<1 | -1>(transitionDirection);
  directionRef.current = transitionDirection;

  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const resolvedPhoto =
    failedSrcs[photo.src] && fallbackPhoto ? fallbackPhoto : photo;

  const [displayPhoto, setDisplayPhoto] =
    useState<CinematicPhotoItem>(resolvedPhoto);
  const [previousPhoto, setPreviousPhoto] =
    useState<CinematicPhotoItem | null>(null);
  const swapTokenRef = useRef(0);

  const isPortraitPhoto =
    resolvedPhoto.height > resolvedPhoto.width * 1.05;
  const resolvedFit: "cover" | "contain" =
    fit === "auto"
      ? variant === "portrait" || isPortraitPhoto
        ? "contain"
        : "cover"
      : fit;

  // Track previous photo underneath during layered transitions so switching never flashes dark
  useEffect(() => {
    if (
      resolvedPhoto.src === displayPhoto.src &&
      resolvedPhoto.id === displayPhoto.id
    ) {
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;

    if (prefersReduced) {
      setPreviousPhoto(null);
      setDisplayPhoto(resolvedPhoto);
      return;
    }

    swapTokenRef.current += 1;
    setPreviousPhoto(displayPhoto);
    setDisplayPhoto(resolvedPhoto);
  }, [resolvedPhoto, displayPhoto]);

  // Layered masked wipe + subtle depth settle when transitioning between photographs
  useEffect(() => {
    if (swapTokenRef.current === 0) return;
    const plate = activePlateRef.current;
    if (!plate) return;

    const prefersReduced = window.matchMedia(
      MEDIA_QUERIES.reducedMotion
    ).matches;
    if (prefersReduced) {
      setPreviousPhoto(null);
      return;
    }

    const startScale = resolvedFit === "contain" ? 1.022 : 1.055;
    const fromClip =
      directionRef.current >= 0
        ? "inset(0% 0% 0% 8%)"
        : "inset(0% 8% 0% 0%)";
    const ctx = gsap.context(() => {
      gsap.fromTo(
        plate,
        {
          clipPath: fromClip,
          opacity: 0.45,
          scale: startScale,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          scale: 1,
          duration: MOTION.duration.photoSwap,
          ease: MOTION.ease,
          clearProps: "clipPath,opacity,transform",
          onComplete: () => {
            setPreviousPhoto(null);
          },
        }
      );
    }, plate);

    return () => ctx.revert();
  }, [displayPhoto.id, displayPhoto.src, resolvedFit]);

  const shouldRunCameraPush = enableCameraPush ?? variant === "hero";

  // Primary entrance reveal, scroll-linked 2.5D camera travel, ambient push-in, and pointer depth
  useEffect(() => {
    const stage = stageRef.current;
    const tiltFrame = tiltFrameRef.current;
    const scrollLayer = scrollLayerRef.current;
    const driftLayer = driftLayerRef.current;
    const sheenLayer = sheenLayerRef.current;
    if (!stage || !tiltFrame || !scrollLayer || !driftLayer) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    // 1. Cinematic entrance reveal (runs once so switching between landscape & portrait never flickers)
    if (!hasRevealedRef.current) {
      mm.add(MEDIA_QUERIES.motionSafe, () => {
        const ctx = gsap.context(() => {
          const isHero = variant === "hero";
          const initialScale =
            resolvedFit === "contain"
              ? isHero
                ? 1.03
                : 1.02
              : isHero
                ? 1.07
                : 1.05;

          const revealVars: gsap.TweenVars = {
            scale: 1,
            opacity: 1,
            duration: isHero ? MOTION.duration.cinemaPush : MOTION.duration.mask,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            onComplete: () => {
              hasRevealedRef.current = true;
            },
          };

          if (!isHero) {
            revealVars.scrollTrigger = {
              trigger: stage,
              start: "top 88%",
              once: true,
              onEnter: () => {
                hasRevealedRef.current = true;
              },
            };
          }

          gsap.fromTo(
            driftLayer,
            { scale: initialScale, opacity: isHero ? 0.88 : 0.78 },
            revealVars
          );
        }, stage);

        return () => ctx.revert();
      });
    }

    // 2. Scroll-linked 2.5D camera counter-travel on tablet & desktop
    mm.add(MEDIA_QUERIES.tabletUpMotion, () => {
      const ctx = gsap.context(() => {
        const yTravel = resolvedFit === "contain" ? 1.5 : 3.2;
        const endScale = resolvedFit === "contain" ? 1.0 : 1.04;

        gsap.fromTo(
          scrollLayer,
          { yPercent: -yTravel, scale: 1 },
          {
            yPercent: yTravel,
            scale: endScale,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: variant === "hero" ? "top top" : "top bottom",
              end: variant === "hero" ? "bottom top" : "bottom top",
              scrub: 0.65,
            },
          }
        );

        // Subtle counter-travel specular sheen across the aperture during scroll
        if (sheenLayer) {
          gsap.fromTo(
            sheenLayer,
            { xPercent: -14 },
            {
              xPercent: 14,
              ease: "none",
              scrollTrigger: {
                trigger: stage,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.75,
              },
            }
          );
        }
      }, stage);

      return () => ctx.revert();
    });

    // 3. Restrained cinematic breathing push-in on desktop (auto-paused when scrolled off-screen)
    if (shouldRunCameraPush) {
      mm.add(MEDIA_QUERIES.desktopMotion, () => {
        const ctx = gsap.context(() => {
          const driftTween = gsap.to(driftLayer, {
            scale: resolvedFit === "contain" ? 1.022 : 1.04,
            xPercent: resolvedFit === "contain" ? 0 : 0.55,
            yPercent: resolvedFit === "contain" ? 0 : -0.35,
            duration: 11,
            delay: 1.15,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            paused: variant !== "hero",
          });

          ScrollTrigger.create({
            trigger: stage,
            start: "top bottom",
            end: "bottom top",
            onEnter: () => driftTween.resume(),
            onEnterBack: () => driftTween.resume(),
            onLeave: () => driftTween.pause(),
            onLeaveBack: () => driftTween.pause(),
          });
        }, stage);

        return () => ctx.revert();
      });
    }

    // 4. Tactile 2.5D desktop pointer perspective tilt + opposite-axis specular light glide
    mm.add(MEDIA_QUERIES.desktopFinePointer, () => {
      const maxRotateY = variant === "portrait" ? 1.5 : 2.1;
      const maxRotateX = variant === "portrait" ? 1.2 : 1.7;
      const maxPhotoShift = resolvedFit === "contain" ? 3 : 6;

      gsap.set(tiltFrame, {
        transformPerspective: 1400,
        transformOrigin: "center center",
      });

      const rotXTo = gsap.quickTo(tiltFrame, "rotateX", {
        duration: 0.55,
        ease: "power3.out",
      });
      const rotYTo = gsap.quickTo(tiltFrame, "rotateY", {
        duration: 0.55,
        ease: "power3.out",
      });
      const photoXTo = gsap.quickTo(driftLayer, "x", {
        duration: 0.6,
        ease: "power3.out",
      });
      const photoYTo = gsap.quickTo(driftLayer, "y", {
        duration: 0.6,
        ease: "power3.out",
      });
      const sheenXTo = sheenLayer
        ? gsap.quickTo(sheenLayer, "x", { duration: 0.65, ease: "power3.out" })
        : null;
      const sheenOpacityTo = sheenLayer
        ? gsap.quickTo(sheenLayer, "opacity", {
            duration: 0.4,
            ease: "power2.out",
          })
        : null;

      const handlePointerMove = (event: PointerEvent) => {
        const rect = stage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        const clampedX = Math.max(-1, Math.min(1, nx));
        const clampedY = Math.max(-1, Math.min(1, ny));

        rotYTo(clampedX * maxRotateY);
        rotXTo(-clampedY * maxRotateX);
        photoXTo(-clampedX * maxPhotoShift);
        photoYTo(-clampedY * (maxPhotoShift * 0.75));
        sheenXTo?.(clampedX * 26);
        sheenOpacityTo?.(0.95);
      };

      const handlePointerLeave = () => {
        rotXTo(0);
        rotYTo(0);
        photoXTo(0);
        photoYTo(0);
        sheenXTo?.(0);
        sheenOpacityTo?.(0.45);
      };

      stage.addEventListener("pointermove", handlePointerMove, { passive: true });
      stage.addEventListener("pointerleave", handlePointerLeave);

      return () => {
        stage.removeEventListener("pointermove", handlePointerMove);
        stage.removeEventListener("pointerleave", handlePointerLeave);
        gsap.set([tiltFrame, driftLayer], { clearProps: "transform" });
        if (sheenLayer) {
          gsap.set(sheenLayer, { clearProps: "transform,opacity" });
        }
      };
    });

    return () => mm.revert();
  }, [variant, resolvedFit, shouldRunCameraPush]);

  const coverBleedClass =
    resolvedFit === "cover"
      ? "inset-0 md:-inset-[4%]"
      : "inset-0";

  const imageClassName =
    resolvedFit === "contain"
      ? "object-contain object-center p-2.5 sm:p-3.5"
      : "object-cover object-center";

  const displayIsPortrait = displayPhoto.height > displayPhoto.width * 1.05;
  const previousIsPortrait = previousPhoto
    ? previousPhoto.height > previousPhoto.width * 1.05
    : false;

  return (
    <div
      ref={stageRef}
      data-photo-stage={variant}
      className={cn(
        "group relative w-full overflow-hidden rounded-xl bg-charcoal-950",
        aspectClassName,
        className
      )}
    >
      {/* Plane 0: Deep studio charcoal plinth backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_72%_at_50%_40%,rgba(212,218,227,0.08),rgba(9,11,14,0.96)_78%)]"
      />

      {/* 2.5D Perspective Frame */}
      <div
        ref={tiltFrameRef}
        className="relative h-full w-full will-change-transform"
      >
        {/* Scroll-linked vertical camera depth plane */}
        <div
          ref={scrollLayerRef}
          className={cn(
            "absolute will-change-transform",
            coverBleedClass
          )}
        >
          {/* Ambient drift + desktop pointer counter-parallax plane */}
          <div
            ref={driftLayerRef}
            className="relative h-full w-full will-change-transform"
          >
            {/* Outgoing image layer during layered photo transition (zero black flash) */}
            {previousPhoto && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0"
              >
                <Image
                  key={`prev-${previousPhoto.id}-${previousPhoto.src}`}
                  src={previousPhoto.src}
                  alt=""
                  fill
                  sizes={sizes}
                  className={cn(
                    fit === "auto" && (variant === "portrait" || previousIsPortrait)
                      ? "object-contain object-center p-2.5 sm:p-3.5"
                      : imageClassName,
                    "opacity-80"
                  )}
                />
              </div>
            )}

            {/* Incoming / Active real photograph plate */}
            <div
              ref={activePlateRef}
              className="relative z-10 h-full w-full will-change-transform"
            >
              <Image
                key={`curr-${displayPhoto.id}-${displayPhoto.src}`}
                data-photo-active="true"
                src={displayPhoto.src}
                alt={displayPhoto.alt}
                fill
                priority={priority}
                sizes={sizes}
                onError={() => {
                  if (fallbackPhoto && displayPhoto.src !== fallbackPhoto.src) {
                    setFailedSrcs((prev) => ({
                      ...prev,
                      [displayPhoto.src]: true,
                    }));
                  }
                }}
                className={cn(
                  fit === "auto" && (variant === "portrait" || displayIsPortrait)
                    ? "object-contain object-center p-2.5 sm:p-3.5"
                    : imageClassName
                )}
              />
            </div>
          </div>
        </div>

        {/* Plane 2: Foreground directional studio reflection & architectural vignette */}
        <div
          ref={sheenLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 inset-y-0 z-10 bg-[linear-gradient(112deg,transparent_32%,rgba(255,255,255,0.085)_48%,rgba(234,88,12,0.03)_53%,transparent_68%)] opacity-45 will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_92%_88%_at_50%_50%,transparent_64%,rgba(6,8,11,0.34)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-xl ring-1 ring-inset ring-white/10"
        />
      </div>

      {/* Accessible full-screen inspection trigger (sibling of any extra controls) */}
      {onInspect && (
        <button
          type="button"
          onClick={onInspect}
          aria-label={
            inspectLabel ??
            `Inspect photograph full screen: ${displayPhoto.title ?? displayPhoto.alt}`
          }
          className="absolute inset-0 z-20 cursor-zoom-in rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-forge-500"
        >
          {showInspectHint && (
            <span className="pointer-events-none absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950/75 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
              <Expand className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </span>
          )}
        </button>
      )}

      {/* Optional sibling HUD / indicators */}
      {children}
    </div>
  );
}
