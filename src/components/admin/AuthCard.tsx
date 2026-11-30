import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";

/** Centered auth card used by login, password recovery and set-password screens. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main
      id="main-content"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-carbon-950 bg-architectural-grid-dark px-4 py-12"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-forge-glow opacity-40 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <BrandLogo theme="dark" size="md" asLink={false} />
        </div>
        <div className="rounded-md border border-white/12 bg-carbon-900/90 p-6 shadow-industrial-card backdrop-blur-sm sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-industrial text-forge-400">Staff CMS</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-steel-300">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-wider text-steel-500">
          Private area · Authorised staff only
        </p>
      </div>
    </main>
  );
}

export const inputClass =
  "mt-1.5 w-full rounded-sm border border-white/15 bg-carbon-950 px-3.5 py-3 text-base text-white placeholder:text-steel-500 transition-colors focus:border-forge-500 focus:outline-none sm:text-sm";

export const labelClass = "block font-mono text-[11px] uppercase tracking-wider text-steel-300";
