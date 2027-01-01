"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { m, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import {
  getDefaultVariant,
  getEffectivePriceInPaise,
} from "@/lib/catalogue/product-utils";
import { formatPriceInPaise } from "@/lib/formatting/currency";
import type { Product } from "@/types/catalogue";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

interface HeroShowcaseProps {
  heroProducts: Product[];
}

export function HeroShowcase({ heroProducts }: HeroShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hoveredOrFocused, setHoveredOrFocused] = useState(false);
  const [inViewport, setInViewport] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const count = heroProducts.length;
  const activeProduct = heroProducts[activeIdx % count]!;
  const prevProduct = heroProducts[(activeIdx - 1 + count) % count]!;
  const nextProduct = heroProducts[(activeIdx + 1) % count]!;

  const activeVariant = getDefaultVariant(activeProduct);
  const activePrice = getEffectivePriceInPaise(activeVariant);

  const goNext = useCallback(() => {
    setHasInteracted(true);
    setActiveIdx((i) => (i + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setHasInteracted(true);
    setActiveIdx((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInViewport(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      paused ||
      hoveredOrFocused ||
      !inViewport ||
      count <= 1
    ) {
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden) {
        goNext();
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, paused, hoveredOrFocused, inViewport, count, goNext]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <section
      ref={containerRef}
      aria-label="Featured software showcase"
      className={`relative overflow-hidden pt-3 pb-5 sm:pt-4 sm:pb-7 lg:pt-5 lg:pb-8 ${
        !inViewport || paused ? "hero-paused" : ""
      }`}
    >
      {/* Restrained desktop ambient radial glow (never orange) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 -z-10"
      >
        <div className="ambient-orb absolute top-4 right-[12%] h-64 w-64 rounded-full bg-[#97CFB8]/20 blur-3xl" />
      </div>

      <div className="dg-container">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
          {/* LEFT COLUMN (48% Editorial Content) */}
          <div className="space-y-4 sm:space-y-5">
            <span className="mono-eyebrow inline-flex items-center rounded-full bg-[#DDE9DF]/75 px-3.5 py-1.5 text-[#0D2C1F]">
              SOFTWARE COLLECTION
            </span>

            <h1 className="hero-headline text-[#0D2C1F]">
              Power your
              <br />
              <em className="italic font-normal text-[#227351]">
                possibilities.
              </em>
            </h1>

            <p className="max-w-[500px] text-[16px] sm:text-[17.5px] leading-[1.6] text-[#465D50]">
              Explore Windows, Microsoft Office and server solutions. Compare
              editions and find the right software for your device.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="btn-accent inline-flex min-h-[50px] items-center gap-2 rounded-full px-7 text-[15px] font-semibold"
              >
                Explore software
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href="#shop-by-category"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-[#102B21] hover:text-[#227351] transition-colors"
              >
                Browse categories
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN (52% Bounded Visual Stage + Compact Controls) */}
          <div
            className="flex flex-col items-center"
            onMouseEnter={() => setHoveredOrFocused(true)}
            onMouseLeave={() => setHoveredOrFocused(false)}
            onFocusCapture={() => setHoveredOrFocused(true)}
            onBlurCapture={() => setHoveredOrFocused(false)}
          >
            {/* Bounded Product Stage: all cards live in the same CSS Grid cell */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="hero-stage"
            >
              {/* Left Supporting Card (Opaque, artwork only, non-interactive) */}
              <div
                aria-hidden="true"
                className="hero-stage-layer pointer-events-none hidden sm:flex items-center justify-center z-10"
                style={{
                  transform: "translateX(-22%) rotate(-7deg) scale(0.86)",
                }}
              >
                <div className="w-[260px] md:w-[290px] rounded-[24px] border border-[#102B21]/10 bg-[#F7F0DF] p-5 shadow-[0_14px_34px_rgba(13,44,31,0.08)]">
                  <div className="relative h-[220px] md:h-[250px] w-full overflow-hidden rounded-[16px] bg-[#FFFEFA]">
                    <SmartProductImage
                      src={getDefaultVariant(prevProduct).thumbnail}
                      alt=""
                      productName={prevProduct.name}
                      family={prevProduct.family}
                      sizes="240px"
                    />
                  </div>
                </div>
              </div>

              {/* Right Supporting Card (Opaque, artwork only, non-interactive) */}
              <div
                aria-hidden="true"
                className="hero-stage-layer pointer-events-none hidden sm:flex items-center justify-center z-20"
                style={{
                  transform: "translateX(22%) rotate(7deg) scale(0.86)",
                }}
              >
                <div className="w-[260px] md:w-[290px] rounded-[24px] border border-[#102B21]/10 bg-[#F7F0DF] p-5 shadow-[0_14px_34px_rgba(13,44,31,0.08)]">
                  <div className="relative h-[220px] md:h-[250px] w-full overflow-hidden rounded-[16px] bg-[#FFFEFA]">
                    <SmartProductImage
                      src={getDefaultVariant(nextProduct).thumbnail}
                      alt=""
                      productName={nextProduct.name}
                      family={nextProduct.family}
                      sizes="240px"
                    />
                  </div>
                </div>
              </div>

              {/* Active Dominant Card (Opaque Warm Ivory Surface, z-30) */}
              <div className="hero-stage-layer z-30 flex items-center justify-center w-full">
                <m.div
                  key={activeProduct.id}
                  initial={
                    prefersReducedMotion || !hasInteracted
                      ? false
                      : { opacity: 0.72, scale: 0.97 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                  className="w-[min(340px,100%)] sm:w-[360px] rounded-[26px] border border-[#102B21]/10 bg-[#FFFDF6] p-4 sm:p-5 shadow-[0_20px_50px_rgba(13,44,31,0.12)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#227351]">
                      FEATURED SOFTWARE
                    </span>
                    <span className="rounded-full bg-[#DDE9DF]/85 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#0D2C1F]">
                      {activeVariant.licenceType}
                    </span>
                  </div>

                  <Link
                    href={`/product/${activeProduct.slug}?variant=${activeVariant.id}`}
                    className="mt-2.5 relative block h-[185px] sm:h-[215px] w-full overflow-hidden rounded-[18px] bg-[#FFFFFF] border border-[#102B21]/6"
                  >
                    <SmartProductImage
                      src={activeVariant.thumbnail}
                      alt={`${activeProduct.name} — ${activeVariant.label}`}
                      productName={activeProduct.name}
                      family={activeProduct.family}
                      edition={activeVariant.label}
                      sizes="(max-width: 640px) 220px, 260px"
                      priority
                    />
                  </Link>

                  <div className="mt-3.5 flex items-end justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${activeProduct.slug}?variant=${activeVariant.id}`}
                        className="block font-serif text-[21px] sm:text-[23px] font-medium leading-[1.15] text-[#0D2C1F] hover:text-[#227351] transition-colors"
                      >
                        {activeProduct.name}
                      </Link>
                      <p className="mt-1 text-[13px] text-[#465D50]">
                        {activeVariant.label} · {formatPriceInPaise(activePrice)}
                      </p>
                    </div>

                    <Link
                      href={`/product/${activeProduct.slug}?variant=${activeVariant.id}`}
                      aria-label={`Inspect ${activeProduct.name}`}
                      className="btn-accent shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-full"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </m.div>
              </div>
            </div>

            {/* Compact Carousel Controls directly beneath product stage */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous featured product"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFDF6] text-[#102B21] hover:border-[#227351] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div
                className="flex items-center gap-2 px-1"
                role="tablist"
                aria-label="Showcase slides"
              >
                {heroProducts.map((p, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Show ${p.name}`}
                      onClick={() => {
                        setHasInteracted(true);
                        setActiveIdx(idx);
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        selected
                          ? "w-7 bg-[#227351]"
                          : "w-2 bg-[#102B21]/22 hover:bg-[#102B21]/45"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured product"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFDF6] text-[#102B21] hover:border-[#227351] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={
                  paused
                    ? "Resume showcase rotation"
                    : "Pause showcase rotation"
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFDF6] text-[#465D50] hover:border-[#227351] hover:text-[#102B21] cursor-pointer"
              >
                {paused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
