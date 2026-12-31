import type { ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  variant?: "light" | "strong" | "dark";
  radius?: "control" | "card" | "panel" | "editorial" | "pill";
  className?: string;
}

const radiusMap = {
  control: "rounded-[12px]",
  card: "rounded-[20px]",
  panel: "rounded-[28px]",
  editorial: "rounded-[34px]",
  pill: "rounded-full",
};

const variantMap = {
  light: "glass-surface",
  strong: "glass-surface-strong",
  dark: "glass-dark text-[#FFF9EB]",
};

export function GlassPanel({
  children,
  variant = "light",
  radius = "panel",
  className = "",
}: GlassPanelProps) {
  return (
    <div className={`${variantMap[variant]} ${radiusMap[radius]} ${className}`}>
      {children}
    </div>
  );
}
