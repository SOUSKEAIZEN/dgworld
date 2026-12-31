"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;
export const STANDARD_EASE = [0.4, 0, 0.2, 1] as const;
export const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 260,
  damping: 28,
  mass: 0.8,
};

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Scroll-triggered section reveal with subtle vertical lift.
 * Triggers once per section and respects prefers-reduced-motion.
 */
export function RevealSection({
  children,
  className,
  delay = 0,
  yOffset = 14,
}: RevealSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.01, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.52, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function StaggerItem({ children, className, index = 0 }: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.01, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.05, 0.3),
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
