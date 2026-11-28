import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: "div" | "section" | "header" | "footer";
}

/**
 * Editorial max-width container enforcing consistent mobile-first horizontal rhythm.
 */
export function Container({
  children,
  className,
  as: Component = "div",
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10",
        className
      )}
    >
      {children}
    </Component>
  );
}
