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
      "Dedicated bending, cutting, and welding equipment in our Kurundugahahetekma workshop for lorry body channels, side panels, and door frames.",
  },
  {
    icon: Ruler,
    title: "Built to actual fitment",
    description:
      "Fabricated around your commercial vehicle chassis or washroom doorway measurements rather than rigid off-the-shelf sizes.",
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
 * Matte charcoal contrast section combining core workshop strengths with a
 * calm interactive category requirement guide driven by `siteConfig.divisions`.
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
    <section
      id="why-choose-us"
      className="border-b border-white/10 bg-charcoal-950 py-20 text-ink-dark-primary sm:py-24 lg:py-28"
    >
      <Container>
        <SectionHeader
          eyebrow="How we build"
          title="Straightforward fabrication built around your fitment"
          description="Our Yakkatuwa workshop handles forming, cutting, and assembly in-house. Select a product line below to see how we approach each build."
          theme="dark"
          align="split"
        />

        {/* Core Workshop Strengths Grid */}
        <div className="mt-12 grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-charcoal-900 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {coreStrengths.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={cn(
                  "p-6",
                  idx % 2 === 1 && "sm:border-l sm:border-white/10",
                  idx >= 2 && "sm:border-t sm:border-white/10 lg:border-t-0",
                  idx > 0 && "lg:border-l lg:border-white/10"
                )}
              >
                <Icon
                  className="h-[18px] w-[18px] text-ink-dark-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-display text-base font-medium text-ink-dark-primary">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-dark-secondary">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive Build Approach Panel */}
        {currentDivision && (
          <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-charcoal-900">
            <div className="grid lg:grid-cols-12">
              {/* Left Category Selector Tabs */}
              <div className="border-b border-white/10 bg-charcoal-950/60 p-6 sm:p-8 lg:col-span-4 lg:border-b-0 lg:border-r">
                <p className="text-sm font-medium text-ink-dark-secondary">
                  Plan your requirement
                </p>
                <h3 className="mt-2 font-display text-xl font-medium text-ink-dark-primary">
                  What are you building?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-dark-muted">
                  Choose a category to view our workshop sequence and what
                  details help us prepare a quotation.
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
                            ? "border-white/20 bg-charcoal-850 text-ink-dark-primary"
                            : "border-white/10 bg-transparent text-ink-dark-secondary hover:border-white/20 hover:bg-charcoal-900 hover:text-ink-dark-primary"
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
                            isSelected
                              ? "text-ink-dark-primary"
                              : "text-ink-dark-muted"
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

              {/* Right Workshop Approach Panel */}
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
                    <div className="inline-flex items-center gap-3 text-sm font-medium text-ink-dark-secondary">
                      <span
                        aria-hidden="true"
                        className="h-[2px] w-5 bg-forge-500"
                      />
                      <span>{currentDivision.title}</span>
                    </div>

                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-dark-secondary">
                      {currentDivision.buildGuide.summary}
                    </p>

                    <div className="mt-8 grid gap-8 border-t border-white/10 pt-6 sm:grid-cols-2">
                      <div>
                        <h4 className="text-sm font-medium text-ink-dark-primary">
                          Workshop sequence
                        </h4>
                        <ol className="mt-4 space-y-3">
                          {currentDivision.buildGuide.workflowSteps.map(
                            (step, sIdx) => (
                              <li
                                key={step}
                                className="flex items-start gap-3 text-sm leading-relaxed text-ink-dark-secondary"
                              >
                                <span className="mt-0.5 shrink-0 font-mono text-xs tabular-nums text-ink-dark-muted">
                                  {sIdx + 1}.
                                </span>
                                <span>{step}</span>
                              </li>
                            )
                          )}
                        </ol>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-ink-dark-primary">
                          Helpful details to share
                        </h4>
                        <ul className="mt-4 space-y-3">
                          {currentDivision.buildGuide.helpfulToShare.map(
                            (tip) => (
                              <li
                                key={tip}
                                className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-dark-secondary"
                              >
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-ink-dark-muted"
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

                    <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 xs:flex-row xs:flex-wrap xs:items-center">
                      <Button
                        href="/#contact"
                        variant="primary"
                        size="md"
                        onClick={() =>
                          dispatchEnquiryServiceSelect(
                            currentDivision.categoryKey
                          )
                        }
                      >
                        <span>Enquire about {currentDivision.title}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </Button>

                      <Button
                        href="/#projects"
                        variant="metallic"
                        size="md"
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
    </section>
  );
}
