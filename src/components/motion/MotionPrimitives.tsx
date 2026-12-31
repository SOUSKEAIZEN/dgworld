"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;
export const STANDARD_EASE = [0.4, 0, 0.2, 1] as const;
export const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 260,
  damping: 28,
  mass: 0.8,
};

type RevealCallback = () => void;

const observedElements = new Map<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            const cb = observedElements.get(entry.target);
            if (cb) {
              cb();
              observedElements.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
            }
          }
        }
      },
      { threshold: 0.04, rootMargin: "40px 0px" }
    );
  }
  return sharedObserver;
}

function useSharedReveal(): {
  ref: React.RefObject<HTMLDivElement | null>;
  revealed: boolean;
} {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) {
      const id = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = getSharedObserver();
    if (!observer) {
      const id = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(id);
    }

    observedElements.set(el, () => setRevealed(true));
    observer.observe(el);

    return () => {
      observedElements.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return { ref, revealed };
}

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Scroll-triggered section reveal backed by a single shared IntersectionObserver
 * and GPU-composited opacity + transform transitions.
 */
export function RevealSection({
  children,
  className = "",
  delay = 0,
  yOffset = 14,
}: RevealSectionProps) {
  const { ref, revealed } = useSharedReveal();

  return (
    <div
      ref={ref}
      data-revealed={revealed ? "true" : "false"}
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-y": `${yOffset}px`,
        } as React.CSSProperties
      }
      className={`reveal-gpu ${className}`}
    >
      {children}
    </div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function StaggerItem({
  children,
  className = "",
  index = 0,
}: StaggerItemProps) {
  const { ref, revealed } = useSharedReveal();
  const delay = Math.min(index * 0.045, 0.25);

  return (
    <div
      ref={ref}
      data-revealed={revealed ? "true" : "false"}
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-y": "12px",
        } as React.CSSProperties
      }
      className={`reveal-gpu ${className}`}
    >
      {children}
    </div>
  );
}
