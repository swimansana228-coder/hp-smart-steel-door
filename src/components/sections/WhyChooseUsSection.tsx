"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  Check,
  DoorOpen,
  Hammer,
  Layers,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { PlaceholderSchematicType } from "@/types";
import { Container } from "@/components/layout/Container";
import { GsapSection } from "@/components/motion/GsapMotion";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/Button";
import {
  dispatchEnquiryServiceSelect,
  dispatchProjectCategorySelect,
} from "@/lib/events";
import { cn } from "@/lib/utils";

const coreStrengths = [
  {
    icon: Hammer,
    title: "In-house metal forming",
    description:
      "Dedicated bending, cutting, and welding equipment in our Kurundugahahetekma workshop for lorry body channels, panels, and door frames.",
  },
  {
    icon: Ruler,
    title: "Built to actual fitment",
    description:
      "Fabricated around your commercial vehicle chassis or washroom doorway dimensions rather than rigid off-the-shelf sizes.",
  },
  {
    icon: Layers,
    title: "Transport and building work",
    description:
      "Custom steel and aluminium lorry bodies manufactured alongside framed bathroom doors under one roof.",
  },
  {
    icon: ShieldCheck,
    title: "Practical everyday durability",
    description:
      "Straightforward workmanship focused on working cargo payloads, neat finishing, and dependable daily use.",
  },
] as const;

function getCategoryIcon(schematicType: PlaceholderSchematicType) {
  switch (schematicType) {
    case "steel-lorry":
      return Truck;
    case "aluminium-lorry":
      return Boxes;
    case "bathroom-door":
      return DoorOpen;
    default:
      return Layers;
  }
}

/**
 * Dual-tone Why Choose Us & Requirement Planner:
 * - Left matte charcoal craft anchor card paired with crisp hairline 2x2 light ledger
 *   (uses only confirmed company capabilities; zero invented stats or testimonials)
 * - Interactive category build planner driven directly from `siteConfig.divisions`
 */
export function WhyChooseUsSection() {
  const { divisions } = siteConfig;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    divisions[0]?.id ?? ""
  );
  const prefersReducedMotion = useReducedMotion();

  const currentDivision =
    divisions.find((d) => d.id === selectedCategoryId) ?? divisions[0];

  return (
    <GsapSection
      id="why-choose-us"
      className="border-b border-workshop-rule bg-workshop-white py-20 text-ink-primary sm:py-24 lg:py-28"
    >
      <Container>
        <SectionHeader
          eyebrow="Why choose us"
          title="Direct workshop fabrication built around real use"
          description="Straightforward Sri Lankan metalworking focused on structural fitment, neat finishing, and clear communication directly with the team building your order."
          theme="light"
          align="editorial"
        />

        {/* Dual-Tone Architectural Split (GetLayers 00:09 inspired contrast) */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left 5 cols: Deep Matte Charcoal Workshop Thesis Card */}
          <div
            data-gsap="fade"
            className="flex flex-col justify-between rounded-2xl border border-charcoal-850 bg-charcoal-950 p-7 text-ink-dark-primary sm:p-9 lg:col-span-5"
          >
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-medium text-forge-400">
                <span aria-hidden="true" className="h-[2px] w-5 bg-forge-500" />
                <span>Direct from Yakkatuwa</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-medium leading-snug tracking-tight text-white sm:text-[1.75rem]">
                Built directly on our floor, never resold from a generic stock
                sheet
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-ink-dark-secondary sm:text-base">
                When you call or visit H.P. Smart Steel Door, you speak directly
                with the workshop handling the bending, cutting, welding, and
                assembly of your vehicle body or bathroom door.
              </p>
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <Button
                href="/#contact"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <span>Speak with our workshop</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>

          {/* Right 7 cols: Crisp Hairline 2x2 Verified Advantages Grid */}
          <div
            data-gsap="stagger-group"
            className="grid grid-cols-1 divide-y divide-workshop-rule overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-concrete sm:grid-cols-2 sm:divide-y-0 lg:col-span-7"
          >
            {coreStrengths.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  data-gsap="stagger-item"
                  className={cn(
                    "p-6 sm:p-7",
                    idx % 2 === 1 && "sm:border-l sm:border-workshop-rule",
                    idx >= 2 && "sm:border-t sm:border-workshop-rule"
                  )}
                >
                  <Icon
                    className="h-[18px] w-[18px] text-ink-muted"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-base font-medium text-ink-primary sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Category Requirement Planner */}
        {currentDivision && (
          <div
            data-gsap="fade"
            className="mt-12 overflow-hidden rounded-2xl border border-workshop-rule bg-workshop-white"
          >
            <div className="grid lg:grid-cols-12">
              {/* Left Category Selector Tabs */}
              <div className="border-b border-workshop-rule bg-workshop-concrete p-6 sm:p-8 lg:col-span-4 lg:border-b-0 lg:border-r">
                <p className="text-xs font-medium text-ink-muted">
                  Requirement planner
                </p>
                <h3 className="mt-2 font-display text-xl font-medium text-ink-primary">
                  What are you planning?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Select a category to see how our workshop approaches the build
                  and which details help us quote accurately.
                </p>

                <div
                  role="tablist"
                  aria-label="Select your project category"
                  className="mt-6 flex flex-col gap-2"
                >
                  {divisions.map((division) => {
                    const Icon = getCategoryIcon(division.schematicType);
                    const isSelected = division.id === currentDivision.id;
                    return (
                      <button
                        key={division.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedCategoryId(division.id)}
                        className={cn(
                          "relative flex min-h-12 w-full items-center gap-3 overflow-hidden rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors duration-150",
                          isSelected
                            ? "border-charcoal-950 bg-charcoal-950 text-white"
                            : "border-workshop-rule bg-workshop-white text-ink-secondary hover:border-workshop-rule-strong hover:text-ink-primary"
                        )}
                      >
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-2 left-0 w-[2px] bg-forge-500"
                          />
                        )}
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isSelected ? "text-white" : "text-ink-muted"
                          )}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>{division.buildGuide.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Workshop Sequence & Helpful Details Panel */}
              <div className="p-6 sm:p-8 lg:col-span-8 lg:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentDivision.id}
                    role="tabpanel"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                  >
                    <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-secondary">
                      <span
                        aria-hidden="true"
                        className="h-[2px] w-5 bg-forge-500"
                      />
                      <span>{currentDivision.title}</span>
                    </div>

                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
                      {currentDivision.buildGuide.summary}
                    </p>

                    <div className="mt-8 grid gap-8 border-t border-workshop-rule pt-6 sm:grid-cols-2">
                      <div>
                        <h4 className="text-sm font-medium text-ink-primary">
                          Workshop sequence
                        </h4>
                        <ol className="mt-4 space-y-3">
                          {currentDivision.buildGuide.workflowSteps.map(
                            (step, sIdx) => (
                              <li
                                key={step}
                                className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary"
                              >
                                <span className="mt-0.5 shrink-0 font-mono text-xs tabular-nums text-ink-muted">
                                  {sIdx + 1}.
                                </span>
                                <span>{step}</span>
                              </li>
                            )
                          )}
                        </ol>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-ink-primary">
                          Helpful details to share
                        </h4>
                        <ul className="mt-4 space-y-3">
                          {currentDivision.buildGuide.helpfulToShare.map(
                            (tip) => (
                              <li
                                key={tip}
                                className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary"
                              >
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                <span>{tip}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </div>

                    <div className="mx-auto mt-8 flex w-full max-w-sm flex-col gap-3 border-t border-workshop-rule pt-6 sm:mx-0 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center">
                      <Button
                        href="/#contact"
                        variant="primary"
                        size="md"
                        className="w-full sm:w-auto"
                        onClick={() =>
                          dispatchEnquiryServiceSelect(
                            currentDivision.categoryKey
                          )
                        }
                      >
                        <span>Enquire about {currentDivision.title}</span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </Button>

                      <Button
                        href="/#projects"
                        variant="secondary"
                        size="md"
                        className="w-full sm:w-auto"
                        onClick={() =>
                          dispatchProjectCategorySelect(
                            currentDivision.categoryKey
                          )
                        }
                      >
                        <span>View in portfolio</span>
                      </Button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </Container>
    </GsapSection>
  );
}
