"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "metallic" | "outlineLight" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly className?: string;
  readonly children: ReactNode;
}

type LinkButtonProps = BaseProps & {
  readonly href: string;
  readonly onClick?: () => void;
};

type NativeButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    readonly href?: undefined;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-forge-500 text-white border border-forge-400/50 hover:bg-forge-400 shadow-forge-accent",
  metallic:
    "bg-carbon-850 text-steel-50 border border-white/15 hover:border-steel-300/40 hover:bg-carbon-800",
  outlineLight:
    "bg-transparent text-carbon-950 border border-carbon-950/20 hover:bg-carbon-950 hover:text-white hover:border-carbon-950",
  ghost:
    "bg-transparent text-steel-300 hover:text-white hover:bg-white/[0.05] border border-transparent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-xs tracking-wider uppercase",
  md: "min-h-11 px-5 py-2.5 text-xs tracking-wider uppercase",
  lg: "min-h-12 px-6 sm:px-7 py-3.5 text-xs sm:text-sm tracking-wider uppercase",
};

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
  } = props;

  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-sm font-display font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 disabled:pointer-events-none disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if ("href" in props && props.href !== undefined) {
    const { href, onClick } = props;
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      handleSectionAnchorClick(event, href, onClick);
    };

    return (
      <Link href={href} onClick={handleClick} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    className: _c,
    children: _ch,
    type = "button",
    ...buttonRest
  } = props;
  void _v;
  void _s;
  void _c;
  void _ch;

  return (
    <button type={type} className={classes} {...buttonRest}>
      {children}
    </button>
  );
}
