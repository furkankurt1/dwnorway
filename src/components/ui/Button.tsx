"use client";

import { Link } from "@/i18n/navigation";
import type { Route } from "next";
import { ComponentProps, forwardRef, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "white" | "accent" | "outlineLight";
type Size = "sm" | "md" | "lg";

const sizes: Record<Size, string> = {
  sm: "px-5 py-2 text-sm",
  md: "min-h-12 px-6 py-2.5 text-base",
  lg: "min-h-12 px-8 py-3 text-base",
};

const variants: Record<Variant, string> = {
  /* Solid gold — primary CTA */
  primary:
    "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]",
  /* Outline gold — secondary CTA */
  secondary:
    "border border-[var(--color-primary)]/30 bg-white text-[var(--color-primary)] hover:border-[var(--color-primary)]",
  /* Transparent — tertiary action, low-noise */
  ghost:
    "text-[var(--color-primary)] hover:bg-[var(--color-light)]",
  /* White solid for use on gold/dark backgrounds */
  white:
    "bg-white text-[var(--color-primary)] hover:bg-[var(--color-light)]",
  /* Brass — main action on dark night bands */
  accent:
    "bg-[var(--color-gold)] text-[var(--color-deep)] hover:bg-[#d9ad5f]",
  /* Hairline outline for dark bands */
  outlineLight:
    "border border-white/35 text-white hover:border-white hover:bg-white/10",
};

const baseClasses =
  "action-button inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full font-semibold [overflow-wrap:anywhere] [&_svg]:shrink-0 " +
  "transition-[background-color,color,border-color] duration-200 ease-out " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold-dark)] " +
  "focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
  loading?: boolean;
}

type ButtonElProps = CommonProps &
  Omit<ComponentProps<"button">, "className" | "children">;

/** Shared action feedback; native buttons retain their disabled semantics. */
export const Button = forwardRef<HTMLButtonElement, ButtonElProps>(
  function Button(
    { variant = "primary", size = "lg", children, className = "", loading, disabled, ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        data-press
        disabled={disabled || loading}
        className={`${baseClasses} ${sizes[size]} ${variants[variant]} ${className}`.trim()}
        {...props}
      >
        {children}
      </button>
    );
  }
);

interface ButtonLinkProps extends CommonProps {
  href: string;
  external?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
}

/**
 * Same visual + interaction language as Button, but renders as a Link.
 * Use for navigation; use Button for actions that submit or trigger state.
 */
export function ButtonLink({
  variant = "primary",
  size = "lg",
  children,
  className = "",
  href,
  external,
  ariaLabel,
  onClick,
}: ButtonLinkProps) {
  const computed = `${baseClasses} ${sizes[size]} ${variants[variant]} ${className}`.trim();

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        data-press
        className={computed}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href as Route}
      aria-label={ariaLabel}
      data-press
      className={computed}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
