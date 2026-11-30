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
  LayoutGrid,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { PlaceholderSchematicType } from "@/types";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/Button";
import {
  dispatchEnquiryServiceSelect,
  dispatchProjectCategorySelect,
} from "@/lib/events";
import { cn } from "@/lib/utils";

const coreStrengths = [
  {
    index: "01",
    icon: Hammer,
    title: "In-House Metal Forming",
    description:
      "Dedicated bending, cutting, and welding equipment in our Kurundugahahetekma workshop for lorry body channels, window frames, and door assemblies.",
  },
  {
    index: "02",
    icon: Ruler,
    title: "Built to Actual Fitment",
    description:
      "Fabricated around your commercial vehicle chassis, room opening, window bay, or washroom doorway dimensions rather than rigid off-the-shelf sizes.",
  },
  {
    index: "03",
    icon: Layers,
    title: "Transport & Building Fabrication",
    description:
      "Custom steel and aluminium lorry bodies manufactured alongside bathroom doors and custom room doors & windows under one roof.",
  },
  {
    index: "04",
    icon: ShieldCheck,
    title: "Practical Everyday Durability",
    description:
      "Straightforward workmanship focused on working cargo payloads, clean finishing, and dependable daily operation.",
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
    case "room-doors-windows":
      return LayoutGrid;
    default:
      return Layers;
  }
}

/**
 * Combines distilled core workshop strengths with an interactive
 * "What Are You Planning?" customer guide driven dynamically by `siteConfig.divisions`.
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
      className="relative border-b border-white/10 bg-carbon-950 bg-architectural-grid-dark py-20 text-steel-50 sm:py-28 lg:py-32"
    >
      <Container>
        <Reveal>
          <SectionHeader
            index="04"
            eyebrow="Why Choose Us"
            title="Practical Engineering & Interactive Project Guide."
            description="Straightforward Sri Lankan workmanship backed by dedicated metal-bending equipment—select a category below to see how our workshop approaches your requirement."
            theme="dark"
            align="split"
          />
        </Reveal>

        {/* Top 4-Column Distilled Strengths Strip */}
        <Reveal delay={0.06}>
          <div className="mt-12 grid grid-cols-1 border-l border-t border-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {coreStrengths.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.index}
                  className="group border-b border-r border-white/10 bg-carbon-900/45 p-6 transition-colors hover:bg-carbon-900/85"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-forge-400">
                      {item.index}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/12 bg-carbon-950 text-steel-200 transition-colors group-hover:border-forge-500/50 group-hover:text-forge-400">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-steel-300 sm:text-sm">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Interactive "What Are You Planning?" Customer Build Guide */}
        {currentDivision && (
          <Reveal delay={0.1}>
            <div className="mt-14 overflow-hidden rounded-md border border-white/12 bg-carbon-900/75 shadow-industrial-card lg:mt-16">
              <div className="grid lg:grid-cols-12">
                {/* Left Category Selector Tabs (auto-populated from officialCategories) */}
                <div className="border-b border-white/10 bg-carbon-950/75 p-5 sm:p-7 lg:col-span-4 lg:border-b-0 lg:border-r">
                  <p className="font-mono text-[11px] uppercase tracking-industrial text-forge-400">
                    Interactive Build Guide
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                    What Are You Planning?
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-steel-400">
                    Select one of our official categories to view our workshop
                    approach and helpful enquiry details.
                  </p>

                  <div
                    role="tablist"
                    aria-label="Select your project category"
                    className="mt-5 flex flex-col gap-2"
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
                            "flex min-h-12 w-full items-center gap-3 rounded-sm border px-4 py-3 text-left transition-all",
                            isSelected
                              ? "border-forge-500 bg-forge-500/15 text-white shadow-sm"
                              : "border-white/10 bg-carbon-900/60 text-steel-300 hover:border-white/25 hover:text-white"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isSelected ? "text-forge-400" : "text-steel-400"
                            )}
                            aria-hidden="true"
                          />
                          <span className="font-display text-xs font-semibold uppercase tracking-wide sm:text-sm">
                            {division.buildGuide.tabLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Dynamic Blueprint Recommendation Panel */}
                <div className="p-6 sm:p-8 lg:col-span-8 lg:p-10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentDivision.id}
                      role="tabpanel"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                    >
                      <span className="inline-flex items-center gap-2 rounded-sm border border-forge-500/40 bg-forge-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-forge-400">
                        {currentDivision.index} — {currentDivision.title}
                      </span>

                      <p className="mt-4 text-sm leading-relaxed text-steel-200 sm:text-base">
                        {currentDivision.buildGuide.summary}
                      </p>

                      <div className="mt-7 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-300">
                            How Our Workshop Handles It
                          </p>
                          <ol className="mt-3.5 space-y-3">
                            {currentDivision.buildGuide.workflowSteps.map(
                              (step, sIdx) => (
                                <li
                                  key={step}
                                  className="flex items-start gap-3 text-xs text-steel-200 sm:text-sm"
                                >
                                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-white/10 font-mono text-[10px] font-bold text-forge-400">
                                    {sIdx + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              )
                            )}
                          </ol>
                        </div>

                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-industrial text-steel-300">
                            Helpful Details to Share
                          </p>
                          <ul className="mt-3.5 space-y-2.5">
                            {currentDivision.buildGuide.helpfulToShare.map(
                              (tip) => (
                                <li
                                  key={tip}
                                  className="flex items-start gap-2.5 text-xs text-steel-200 sm:text-sm"
                                >
                                  <Check
                                    className="mt-0.5 h-4 w-4 shrink-0 text-forge-400"
                                    aria-hidden="true"
                                  />
                                  <span>{tip}</span>
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center gap-3.5 border-t border-white/10 pt-6">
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
                          <span>Enquire About {currentDivision.title}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
                          <span>View in Gallery</span>
                        </Button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </Container>
    </section>
  );
}
