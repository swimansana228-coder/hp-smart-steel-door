import { cn } from "@/lib/utils";

interface PlaceholderTagProps {
  readonly text: string;
  readonly theme?: "dark" | "light";
  readonly className?: string;
}

/**
 * Explicitly highlights company details that have not yet been supplied,
 * ensuring zero fabricated addresses, phone numbers, certifications, or history.
 */
export function PlaceholderTag({
  text,
  theme = "dark",
  className,
}: PlaceholderTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-sm border border-dashed px-2.5 py-1 font-mono text-xs leading-relaxed",
        theme === "dark"
          ? "border-forge-500/40 bg-forge-500/[0.08] text-forge-400"
          : "border-forge-600/40 bg-forge-500/[0.06] text-forge-700",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-forge-500"
      />
      <span>{text}</span>
    </span>
  );
}
