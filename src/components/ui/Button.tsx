import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type ButtonVariant = "accent" | "emerald" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  accent:
    "btn-accent font-semibold shadow-sm",
  emerald:
    "bg-[#0D2C1F] text-[#FFF9EB] hover:bg-[#164230] active:scale-[0.98] font-semibold transition-all duration-200",
  secondary:
    "bg-[#FFFCF5]/90 text-[#102B21] border border-[#102B21]/14 hover:border-[#227351]/45 hover:bg-[#FFFFFF] active:scale-[0.98] font-medium transition-all duration-200",
  ghost:
    "text-[#102B21] hover:text-[#227351] hover:bg-[#102B21]/5 active:scale-[0.98] font-medium transition-all duration-200",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-[14px]",
  md: "min-h-[46px] px-6 py-2.5 text-[15px]",
  lg: "min-h-[52px] px-7 py-3 text-[16px]",
};

export function ActionButton({
  variant = "accent",
  size = "md",
  className = "",
  children,
  ...props
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`group inline-flex items-center justify-center gap-2 rounded-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function ActionLink({
  href,
  variant = "accent",
  size = "md",
  className = "",
  children,
  ariaLabel,
}: BaseProps & { href: string; ariaLabel?: string }) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={`group inline-flex items-center justify-center gap-2 rounded-full ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
