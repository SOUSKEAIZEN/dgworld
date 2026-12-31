"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import {
  getDefaultVariant,
  getEffectivePriceInPaise,
} from "@/lib/catalogue/catalogue-helpers";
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
  const [paused, setPaused] = useState(false);
  const [hoveredOrFocused, setHoveredOrFocused] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const count = heroProducts.length;
  const activeProduct = heroProducts[activeIdx % count]!;
  const prevProduct = heroProducts[(activeIdx - 1 + count) % count]!;
  const nextProduct = heroProducts[(activeIdx + 1) % count]!;

  const activeVariant = getDefaultVariant(activeProduct);
  const activePrice = getEffectivePriceInPaise(activeVariant);

  const goNext = useCallback(() => {
    setActiveIdx((i) => (i + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIdx((i) => (i - 1 + count) % count);
  }, [count]);

  // Pause autoplay when hero leaves viewport or tab becomes hidden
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
    if (prefersReducedMotion || paused || hoveredOrFocused || !inViewport || count <= 1) {
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden) {
        goNext();
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, paused, hoveredOrFocused, inViewport, count, goNext]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - box.left) / box.width - 0.5;
    const ny = (e.clientY - box.top) / box.height - 0.5;
    setTilt({
      rotateX: Number((-ny * 5).toFixed(2)),
      rotateY: Number((nx * 5.5).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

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
      className="relative overflow-hidden pt-5 pb-12 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-24"
    >
      {/* Subtle desktop-only ambient CSS sage/cream orbs (max 4, never orange) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 -z-10"
      >
        <div className="ambient-orb absolute top-10 right-[14%] h-72 w-72 rounded-full bg-[#97CFB8]/22 blur-3xl" />
        <div className="ambient-orb absolute bottom-8 left-[6%] h-64 w-64 rounded-full bg-[#ECE3CE]/55 blur-3xl" />
      </div>

      <div className="dg-container">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN (~48% -> 6 cols on lg/xl, tuned cleanly) */}
          <div className="lg:col-span-6 lg:pt-8 space-y-5 sm:space-y-6">
            <span className="mono-eyebrow inline-flex items-center gap-2 rounded-full bg-[#DDE9DF]/70 px-3.5 py-1.5 text-[#0D2C1F]">
              SOFTWARE COLLECTION
            </span>

            <h1 className="hero-headline text-[#0D2C1F]">
              Power your
              <br />
              <em className="italic font-normal text-[#227351]">
                possibilities.
              </em>
            </h1>

            <p className="max-w-[500px] text-[16px] sm:text-[18px] leading-[1.6] text-[#465D50]">
              Discover software for work, productivity, and everything in
              between. Compare retail boxes, OEM packs, and digital editions to
              find the right fit for your device.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/shop"
                className="btn-accent inline-flex min-h-[50px] items-center gap-2 rounded-full px-7 text-[15px] font-semibold"
              >
                Explore software
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href="#shop-by-category"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-[#102B21] hover:text-[#227351] transition-colors"
              >
                Browse categories
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN (~52% -> 6 cols): Layered Glass 2.5D Product Showcase */}
          <div
            className="lg:col-span-6"
            onMouseEnter={() => setHoveredOrFocused(true)}
            onMouseLeave={() => {
              setHoveredOrFocused(false);
              resetTilt();
            }}
            onFocusCapture={() => setHoveredOrFocused(true)}
            onBlurCapture={() => setHoveredOrFocused(false)}
          >
            <div
              onPointerMove={handlePointerMove}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                      transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }
              }
              className="relative mx-auto max-w-[540px] pt-3 pb-6"
            >
              {/* Supporting offset background cards */}
              <div
                aria-hidden="true"
                className="hidden sm:flex glass-surface absolute top-7 -left-4 lg:-left-7 h-[300px] w-[205px] -rotate-6 flex-col justify-between rounded-[26px] p-4 opacity-85"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#465D50]">
                  {prevProduct.family}
                </span>
                <div className="relative mx-auto h-36 w-36">
                  <SmartProductImage
                    src={getDefaultVariant(prevProduct).thumbnail}
                    alt=""
                    productName={prevProduct.name}
                    family={prevProduct.family}
                    sizes="160px"
                  />
                </div>
                <span className="truncate text-[12px] font-semibold text-[#102B21]">
                  {prevProduct.name}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="hidden sm:flex glass-surface absolute top-9 -right-4 lg:-right-7 h-[300px] w-[205px] rotate-6 flex-col justify-between rounded-[26px] p-4 opacity-85"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#465D50]">
                  {nextProduct.family}
                </span>
                <div className="relative mx-auto h-36 w-36">
                  <SmartProductImage
                    src={getDefaultVariant(nextProduct).thumbnail}
                    alt=""
                    productName={nextProduct.name}
                    family={nextProduct.family}
                    sizes="160px"
                  />
                </div>
                <span className="truncate text-[12px] font-semibold text-[#102B21]">
                  {nextProduct.name}
                </span>
              </div>

              {/* Active Dominant Translucent Showcase Frame */}
              <motion.div
                key={activeProduct.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0.5, scale: 0.985 }
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                className="glass-surface-strong relative z-10 mx-auto w-full max-w-[390px] rounded-[30px] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#227351]">
                    {activeProduct.family}
                  </span>
                  <span className="rounded-full bg-[#DDE9DF]/85 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#0D2C1F]">
                    {activeVariant.licenceType}
                  </span>
                </div>

                <Link
                  href={`/product/${activeProduct.slug}?variant=${activeVariant.id}`}
                  className="mt-3 block relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#FFFFFF] border border-[#102B21]/8"
                >
                  <SmartProductImage
                    src={activeVariant.thumbnail}
                    alt={`${activeProduct.name} — ${activeVariant.label}`}
                    productName={activeProduct.name}
                    family={activeProduct.family}
                    edition={activeVariant.label}
                    sizes="(max-width: 640px) 84vw, 360px"
                    priority
                  />
                </Link>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${activeProduct.slug}?variant=${activeVariant.id}`}
                      className="block truncate font-serif text-[22px] font-medium leading-tight text-[#0D2C1F] hover:text-[#227351] transition-colors"
                    >
                      {activeProduct.name}
                    </Link>
                    <p className="mt-0.5 truncate text-[13px] text-[#465D50]">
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
              </motion.div>

              {/* Floating Translucent Pill overlapping lower-left (from Design Direction screenshot) */}
              <a
                href="#software-finder"
                className="glass-surface-strong relative sm:absolute sm:-bottom-1 sm:left-4 z-20 mt-4 sm:mt-0 inline-flex items-center gap-3 rounded-full px-4 py-2.5 hover:border-[#227351]/40 transition-colors"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#227351] text-[#FFF9EB]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-left">
                  <span className="block text-[13px] font-bold leading-tight text-[#0D2C1F]">
                    Find your fit
                  </span>
                  <span className="block text-[11.5px] text-[#465D50]">
                    Compare editions
                  </span>
                </span>
              </a>
            </div>

            {/* Restrained Showcase Controls (Prev / Progress / Pause / Next) */}
            <div className="mx-auto mt-2 flex max-w-[390px] items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous featured product"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFCF5]/90 text-[#102B21] hover:border-[#227351] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next featured product"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFCF5]/90 text-[#102B21] hover:border-[#227351] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2" role="tablist" aria-label="Showcase slides">
                {heroProducts.map((p, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Show ${p.name}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        selected
                          ? "w-7 bg-[#227351]"
                          : "w-2 bg-[#102B21]/20 hover:bg-[#102B21]/40"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume showcase rotation" : "Pause showcase rotation"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFCF5]/90 text-[#465D50] hover:border-[#227351] hover:text-[#102B21] cursor-pointer"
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
