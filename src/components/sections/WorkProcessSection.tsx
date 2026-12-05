"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { MetalBendingStage } from "@/components/three/MetalBendingStage";
import type { MetalBendPreset } from "@/components/three/MetalBendingScene";
import {
  ensureGsapRegistered,
  gsap,
  MEDIA_QUERIES,
  MOTION,
} from "@/lib/motion/gsapConfig";
import { cn } from "@/lib/utils";

const BENDING_PRESETS: readonly {
  readonly id: MetalBendPreset;
  readonly label: string;
  readonly detail: string;
}[] = [
  { id: "auto", label: "Auto sequence", detail: "Continuous forming cycle" },
  { id: "flat", label: "Flat sheet", detail: "Aligned steel blank" },
  { id: "v-bend", label: "Controlled bend", detail: "Mid-stroke angle" },
  { id: "channel", label: "Formed profile", detail: "Structural C-channel" },
];

/** Clean architectural static fallback when WebGL is unavailable or loading. */
function MetalBendingStaticFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-charcoal-950 p-6 text-center">
      <svg
        viewBox="0 0 360 140"
        fill="none"
        aria-hidden="true"
        className="w-full max-w-sm"
      >
        {/* Flat blank guide */}
        <line
          x1="36"
          y1="104"
          x2="324"
          y2="104"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        {/* Formed brushed-steel C-channel profile */}
        <path
          d="M 88 32 L 88 92 Q 88 104 100 104 L 260 104 Q 272 104 272 92 L 272 32"
          stroke="#DCE0E7"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Bend axis markers */}
        <circle cx="96" cy="96" r="4" fill="#EA580C" />
        <circle cx="264" cy="96" r="4" fill="#EA580C" />
      </svg>
      <p className="mt-3 text-xs font-medium text-ink-dark-secondary">
        Conceptual brushed-steel channel forming profile
      </p>
    </div>
  );
}

const processSteps = [
  {
    number: "01",
    tag: "Enquiry",
    title: "Consultation & measurement",
    description:
      "Share your commercial vehicle chassis details, cargo requirements, or washroom doorway dimensions by phone, WhatsApp, or at our Kurundugahahetekma workshop.",
  },
  {
    number: "02",
    tag: "Forming",
    title: "In-house metal bending & cutting",
    description:
      "Side panels, floor channels, and structural frame sections are bent, formed, and cut directly on our press-brake and roller-forming machinery.",
  },
  {
    number: "03",
    tag: "Fabrication",
    title: "Welding & panel assembly",
    description:
      "Our workshop team welds the structural frame and fits formed steel or aluminium panels, hinges, tailgate latches, or decorative bathroom door panels.",
  },
  {
    number: "04",
    tag: "Completion",
    title: "Priming, fitment & handover",
    description:
      "Completed builds undergo surface preparation and priming, vehicle chassis mounting or frame finishing, and workshop inspection prior to handover.",
  },
] as const;

/**
 * GetLayers-inspired dark architectural stage housing H.P. Smart Steel Door's
 * verified four-step workshop process with a GSAP ScrollTrigger industrial-orange
 * progress spine and alternating staggered step choreography.
 */
export function WorkProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bendStageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const bendScrollRef = useRef<number | null>(null);

  const [bendMode, setBendMode] = useState<MetalBendPreset>("auto");
  const [scrollDrivenActive, setScrollDrivenActive] = useState(false);
  const [bendPaused, setBendPaused] = useState(false);
  const [bendProgress, setBendProgress] = useState(0.35);

  const bendPhaseLabel =
    bendProgress < 0.15
      ? "Stage 1 · Aligned steel blank"
      : bendProgress < 0.85
        ? "Stage 2 · Controlled angle forming"
        : "Stage 3 · Formed structural channel";

  useEffect(() => {
    const root = sectionRef.current;
    const timelineEl = timelineRef.current;
    const progressEl = progressLineRef.current;
    if (!root || !timelineEl || !progressEl) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add(MEDIA_QUERIES.motionSafe, () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-proc="heading"]', {
          y: 22,
          opacity: 0,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.base,
          ease: MOTION.ease,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root,
            start: MOTION.triggerStart,
            once: true,
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>('[data-proc="step"]');
        cards.forEach((card) => {
          gsap.from(card, {
            y: 20,
            opacity: 0,
            duration: MOTION.duration.base,
            ease: MOTION.ease,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true,
            },
          });
        });
      }, root);

      return () => ctx.revert();
    });

    // Scrubbed industrial-orange center spine + scroll-driven 3D metal bending on tablet+
    mm.add(MEDIA_QUERIES.tabletUpMotion, () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          progressEl,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineEl,
              start: "top 72%",
              end: "bottom 72%",
              scrub: 0.4,
            },
          }
        );

        const bendStageEl = bendStageRef.current;
        if (bendStageEl) {
          const bendProxy = { progress: 0.08 };
          gsap.fromTo(
            bendProxy,
            { progress: 0.04 },
            {
              progress: 1,
              ease: "none",
              onUpdate: () => {
                if (bendScrollRef.current !== null) {
                  bendScrollRef.current = bendProxy.progress;
                }
              },
              scrollTrigger: {
                trigger: bendStageEl,
                start: "top 86%",
                end: "bottom 18%",
                scrub: 0.65,
                onEnter: () => {
                  bendScrollRef.current = bendProxy.progress;
                  setScrollDrivenActive(true);
                },
                onEnterBack: () => {
                  bendScrollRef.current = bendProxy.progress;
                  setScrollDrivenActive(true);
                },
              },
            }
          );
        }
      }, root);

      return () => {
        bendScrollRef.current = null;
        setScrollDrivenActive(false);
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-workshop-rule bg-workshop-white py-16 sm:py-24"
    >
      <Container>
        {/* Rounded Dark Charcoal Architectural Stage */}
        <div className="relative overflow-hidden rounded-3xl border border-charcoal-850 bg-charcoal-950 px-5 py-14 text-ink-dark-primary sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          {/* Subtle top machined metallic sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(212,218,227,0.08),transparent_75%)]"
          />

          {/* Centered Editorial Intro */}
          <div className="relative mx-auto max-w-2xl text-center">
            <div
              data-proc="heading"
              className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary"
            >
              <span aria-hidden="true" className="h-[2px] w-6 bg-forge-500" />
              <span>Work process</span>
            </div>

            <h2
              data-proc="heading"
              className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem]"
            >
              From first measurement to workshop handover
            </h2>

            <p
              data-proc="heading"
              className="mt-4 text-base leading-relaxed text-ink-dark-secondary"
            >
              Every lorry body and bathroom door follows four direct fabrication
              stages carried out by our team in Yakkatuwa.
            </p>
          </div>

          {/* Conceptual 3D Metal Bending Studio Stage (Ties directly to Step 02: In-house metal bending) */}
          <div
            ref={bendStageRef}
            className="relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-2xl border border-white/12 bg-charcoal-900 p-2.5 sm:mt-12 sm:p-3.5"
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              {/* Live 3D Brushed-Steel Bending Viewport (8 cols) */}
              <div className="min-w-0 lg:col-span-8">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-charcoal-950 sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[410px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_40%,rgba(212,218,227,0.09),rgba(10,12,15,0.96)_78%)]"
                  />

                  <MetalBendingStage
                    mode={bendMode}
                    paused={bendPaused}
                    scrollProgressRef={bendScrollRef}
                    onProgressChange={setBendProgress}
                    className="h-full w-full bg-transparent"
                    fallback={<MetalBendingStaticFallback />}
                  >
                    <div className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-2 rounded-lg border border-white/12 bg-charcoal-950/80 px-2.5 py-1.5 backdrop-blur-sm">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-forge-500"
                      />
                      <span className="text-[11px] font-medium text-ink-dark-secondary">
                        {scrollDrivenActive && bendMode === "auto"
                          ? "Scroll-linked forming study"
                          : "Conceptual forming study"}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBendPaused((p) => !p)}
                        aria-pressed={bendPaused}
                        aria-label={
                          bendPaused
                            ? "Resume 3D metal bending animation"
                            : "Pause 3D metal bending animation"
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-charcoal-950/85 text-ink-dark-secondary transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500"
                      >
                        {bendPaused ? (
                          <Play
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        ) : (
                          <Pause
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>
                  </MetalBendingStage>
                </div>
              </div>

              {/* Companion Forming Sequence Readout & Interactive Angle Presets (4 cols) */}
              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-charcoal-950 p-4 sm:p-5 lg:col-span-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-forge-400">
                    <span
                      aria-hidden="true"
                      className="h-[2px] w-4 bg-forge-500"
                    />
                    <span>In-house steel bending</span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-medium text-white sm:text-xl">
                    Sheet-to-channel forming
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-ink-dark-secondary sm:text-sm">
                    Conceptual 3D visualization illustrating how flat sheet
                    steel folds cleanly into formed panel and structural channel
                    sections in our workshop.
                  </p>

                  {/* Forming Progress Indicator */}
                  <div className="mt-4 rounded-lg border border-white/10 bg-charcoal-900/80 p-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-white">
                        {bendPhaseLabel}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                    >
                      <div
                        className="h-full rounded-full bg-forge-500 transition-[width] duration-150"
                        style={{
                          width: `${Math.max(4, Math.round(bendProgress * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Preset Pose Controls */}
                <div className="mt-4">
                  <p className="text-[11px] font-medium text-ink-dark-muted">
                    Inspect forming sequence
                  </p>
                  <div
                    role="group"
                    aria-label="Metal bending sequence stage"
                    className="mt-2 grid grid-cols-2 gap-1.5"
                  >
                    {BENDING_PRESETS.map((preset) => {
                      const active = bendMode === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setBendMode(preset.id);
                            if (preset.id === "auto") {
                              // Clicking Auto sequence explicitly hands control back to calm continuous cycle
                              bendScrollRef.current = null;
                              setScrollDrivenActive(false);
                              setBendPaused(false);
                            }
                          }}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex min-h-10 items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500",
                            active
                              ? "border-forge-500/80 bg-charcoal-850 text-white"
                              : "border-white/10 bg-charcoal-900/60 text-ink-dark-secondary hover:border-white/25 hover:text-white"
                          )}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 text-[11px] leading-snug text-ink-dark-muted">
                    Illustrative 3D forming study · Not an exact depiction of
                    specific factory machinery.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Alternating Vertical Progress Timeline */}
          <div ref={timelineRef} className="relative mx-auto mt-14 max-w-4xl">
            {/* Static Spine Track */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-5 w-px bg-white/12 md:left-1/2 md:-translate-x-1/2"
            />
            {/* Animated Forge-Orange Progress Line */}
            <div
              ref={progressLineRef}
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-5 w-[2px] origin-top bg-forge-500 md:left-1/2 md:-translate-x-1/2"
            />

            <ol className="space-y-8 md:space-y-12">
              {processSteps.map((step, idx) => {
                const isRightSide = idx % 2 === 1;
                return (
                  <li
                    key={step.number}
                    data-proc="step"
                    className="relative grid grid-cols-1 items-center pl-14 md:grid-cols-2 md:gap-14 md:pl-0"
                  >
                    {/* Timeline Node Badge */}
                    <div
                      aria-hidden="true"
                      className="absolute top-5 left-0 flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-charcoal-900 font-mono text-xs font-medium tabular-nums text-white md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                    >
                      {step.number}
                    </div>

                    {/* Step Card (alternates sides on md+) */}
                    <div
                      className={cn(
                        "rounded-2xl border border-white/10 bg-charcoal-900/90 p-5 sm:p-6",
                        isRightSide
                          ? "md:col-start-2"
                          : "md:col-start-1 md:text-right"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 text-xs font-medium text-forge-400",
                          !isRightSide && "md:flex-row-reverse"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="h-[2px] w-4 bg-forge-500"
                        />
                        <span>{step.tag}</span>
                      </span>

                      <h3 className="mt-2.5 font-display text-lg font-medium text-white sm:text-xl">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-ink-dark-secondary">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
