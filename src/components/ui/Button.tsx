"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { handleSectionAnchorClick } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "charcoal"
  | "metallic"
  | "outlineLight"
  | "ghost";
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
    "bg-forge-600 text-white border border-forge-600 hover:bg-forge-700 hover:border-forge-700",
  secondary:
    "bg-workshop-white text-ink-primary border border-workshop-rule-strong hover:bg-workshop-concrete hover:border-charcoal-950",
  charcoal:
    "bg-charcoal-950 text-white border border-charcoal-950 hover:bg-charcoal-850 hover:border-charcoal-850",
  metallic:
    "bg-charcoal-850 text-ink-dark-primary border border-white/15 hover:bg-charcoal-800 hover:border-white/30",
  outlineLight:
    "bg-transparent text-ink-primary border border-workshop-rule-strong hover:bg-workshop-concrete hover:border-charcoal-950",
  ghost:
    "bg-transparent text-ink-secondary border border-transparent hover:bg-workshop-concrete hover:text-ink-primary",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-6 py-3 text-sm sm:text-[15px]",
};

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
  } = props;

  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forge-500 disabled:pointer-events-none disabled:opacity-50",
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
