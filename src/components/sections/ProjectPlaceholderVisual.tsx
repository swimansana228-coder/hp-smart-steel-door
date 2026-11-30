import type { PlaceholderSchematicType } from "@/types";

interface ProjectPlaceholderVisualProps {
  readonly schematicType?: PlaceholderSchematicType;
  readonly slotCode: string;
  readonly categoryLabel: string;
  readonly statusLabel?: string;
}

/**
 * Intentional architectural technical-elevation frame rendered when confirmed
 * category photographs have not yet been assigned.
 * Supports Steel Lorry Bodies, Aluminium Lorry Bodies, Bathroom Doors, and a
 * clean generic fallback for effortless future category additions.
 */
export function ProjectPlaceholderVisual({
  schematicType = "generic",
  slotCode,
  categoryLabel,
  statusLabel = "Awaiting Confirmed Category Photography",
}: ProjectPlaceholderVisualProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-carbon-900 via-carbon-950 to-carbon-850 p-4 sm:p-6 text-steel-200 select-none">
      {/* Architectural technical grid + subtle molten ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-architectural-grid-dark opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(234,88,12,0.12),transparent_68%)] opacity-75 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Precision Corner Reticles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l-2 border-t-2 border-steel-400/50 transition-colors duration-300 group-hover:border-forge-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r-2 border-t-2 border-steel-400/50 transition-colors duration-300 group-hover:border-forge-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b-2 border-l-2 border-steel-400/50 transition-colors duration-300 group-hover:border-forge-500"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b-2 border-r-2 border-steel-400/50 transition-colors duration-300 group-hover:border-forge-500"
      />

      {/* Top Metadata & Explicit Status Pill */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-1.5 pt-0.5">
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/12 bg-carbon-950/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-industrial text-steel-200">
          <span aria-hidden="true" className="h-1.5 w-1.5 bg-forge-500" />
          {slotCode}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-sm border border-forge-500/40 bg-forge-500/15 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-forge-400">
          {statusLabel}
        </span>
      </div>

      {/* Category-Specific Technical Elevation Schematic (SVG) */}
      <div
        aria-hidden="true"
        className="relative z-10 my-auto flex items-center justify-center py-2"
      >
        {schematicType === "steel-lorry" && (
          <svg
            viewBox="0 0 320 145"
            className="h-24 w-auto text-steel-300/80 transition-transform duration-500 group-hover:scale-[1.03] sm:h-28"
            fill="none"
          >
            {/* Heavy-duty drop-side steel cargo body + cab guard rack */}
            <path
              d="M232 20 H244 V108 H232 Z"
              stroke="#EA580C"
              strokeWidth="1.6"
              fill="rgba(234,88,12,0.08)"
            />
            <rect
              x="28"
              y="52"
              width="216"
              height="56"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="rgba(255,255,255,0.02)"
            />
            {/* Pressed steel horizontal side ribs */}
            <line x1="28" y1="68" x2="244" y2="68" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
            <line x1="28" y1="84" x2="244" y2="84" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
            {/* Vertical steel stanchion posts & hinges */}
            <line x1="82" y1="52" x2="82" y2="108" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
            <line x1="136" y1="52" x2="136" y2="108" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
            <line x1="190" y1="52" x2="190" y2="108" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
            <line x1="28" y1="52" x2="28" y2="108" stroke="#EA580C" strokeWidth="2" />
            {/* Chassis rail, outriggers & cab outline */}
            <rect x="24" y="108" width="268" height="7" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
            <path
              d="M248 46 H280 L292 72 V108 H248 Z"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <circle cx="84" cy="124" r="11" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
            <circle cx="264" cy="124" r="11" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          </svg>
        )}

        {schematicType === "aluminium-lorry" && (
          <svg
            viewBox="0 0 320 145"
            className="h-24 w-auto text-steel-300/80 transition-transform duration-500 group-hover:scale-[1.03] sm:h-28"
            fill="none"
          >
            {/* Enclosed commercial aluminium box lorry body elevation */}
            <rect
              x="26"
              y="20"
              width="218"
              height="88"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="rgba(255,255,255,0.02)"
            />
            {/* Vertical aluminium panel seams */}
            <line x1="70" y1="20" x2="70" y2="108" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
            <line x1="114" y1="20" x2="114" y2="108" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
            <line x1="158" y1="20" x2="158" y2="108" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
            <line x1="202" y1="20" x2="202" y2="108" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
            {/* Top & bottom extruded aluminium rub rails */}
            <line x1="26" y1="28" x2="244" y2="28" stroke="#EA580C" strokeOpacity="0.9" strokeWidth="1.6" />
            <line x1="26" y1="100" x2="244" y2="100" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
            {/* Chassis & cab outline */}
            <rect x="24" y="108" width="268" height="7" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
            <path
              d="M248 46 H280 L292 72 V108 H248 Z"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <circle cx="84" cy="124" r="11" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
            <circle cx="264" cy="124" r="11" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          </svg>
        )}

        {schematicType === "bathroom-door" && (
          <svg
            viewBox="0 0 240 150"
            className="h-24 w-auto text-steel-300/80 transition-transform duration-500 group-hover:scale-[1.03] sm:h-28"
            fill="none"
          >
            <rect
              x="72"
              y="12"
              width="96"
              height="126"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="rgba(255,255,255,0.02)"
            />
            <rect x="82" y="22" width="76" height="58" stroke="#EA580C" strokeOpacity="0.75" strokeWidth="1.2" />
            <rect x="82" y="88" width="76" height="40" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="150" cy="84" r="2.5" fill="#EA580C" />
          </svg>
        )}

        {schematicType === "room-doors-windows" && (
          <svg
            viewBox="0 0 300 150"
            className="h-24 w-auto text-steel-300/80 transition-transform duration-500 group-hover:scale-[1.03] sm:h-28"
            fill="none"
          >
            {/* Exterior framed room door elevation */}
            <rect
              x="38"
              y="14"
              width="78"
              height="122"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="rgba(255,255,255,0.02)"
            />
            <rect x="46" y="22" width="62" height="106" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />
            <rect x="54" y="30" width="46" height="40" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
            <rect x="54" y="78" width="46" height="42" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
            <line x1="98" y1="68" x2="98" y2="84" stroke="#EA580C" strokeWidth="2.2" />

            {/* Multi-bay window frame elevation */}
            <rect
              x="142"
              y="26"
              width="120"
              height="82"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="rgba(255,255,255,0.02)"
            />
            <rect x="150" y="34" width="48" height="66" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <rect x="206" y="34" width="48" height="66" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <line x1="202" y1="26" x2="202" y2="108" stroke="#EA580C" strokeOpacity="0.8" strokeWidth="1.5" />
            <line x1="136" y1="108" x2="268" y2="108" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.8" />
          </svg>
        )}

        {schematicType === "generic" && (
          <svg
            viewBox="0 0 280 140"
            className="h-24 w-auto text-steel-300/80 transition-transform duration-500 group-hover:scale-[1.03] sm:h-28"
            fill="none"
          >
            <rect
              x="44"
              y="22"
              width="192"
              height="96"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="rgba(255,255,255,0.02)"
            />
            <line x1="44" y1="44" x2="236" y2="44" stroke="#EA580C" strokeWidth="1.5" />
            <line x1="140" y1="44" x2="140" y2="118" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
          </svg>
        )}
      </div>

      {/* Bottom Framing Caption */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-white/10 px-1.5 pt-2.5 font-mono text-[10px] uppercase tracking-wider text-steel-400">
        <span className="truncate">{categoryLabel}</span>
        <span className="shrink-0 text-steel-300">Technical Elevation</span>
      </div>
    </div>
  );
}
