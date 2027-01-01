"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Laptop,
  Layers,
  RotateCcw,
  Server,
} from "lucide-react";
import {
  findSoftwareMatchesInList,
  type FinderNeed,
  type FinderPlatform,
  type FinderPreference,
} from "@/lib/catalogue/product-utils";
import type { Product } from "@/types/catalogue";
import { ProductCard } from "@/components/products/ProductCard";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

const NEED_OPTIONS: Array<{
  id: FinderNeed;
  title: string;
  subtitle: string;
  icon: typeof Laptop;
}> = [
  {
    id: "os",
    title: "Operating system",
    subtitle: "Windows 11, Windows 10, and IoT LTSC",
    icon: Laptop,
  },
  {
    id: "productivity",
    title: "Productivity tools",
    subtitle: "Microsoft Office suites and Microsoft 365",
    icon: Layers,
  },
  {
    id: "server",
    title: "Server software",
    subtitle: "Windows Server Standard & Datacenter",
    icon: Server,
  },
  {
    id: "diagrams",
    title: "Project and diagram tools",
    subtitle: "Visio Professional & Project Professional 2021",
    icon: Compass,
  },
];

const PLATFORM_BY_NEED: Record<FinderNeed, Array<{ id: FinderPlatform; label: string; note: string }>> = {
  os: [
    { id: "Windows", label: "Windows PC", note: "Desktops, laptops & workstations" },
    { id: "Windows IoT", label: "Embedded / IoT", note: "Kiosks & specialized LTSC systems" },
  ],
  productivity: [
    { id: "Windows", label: "Windows", note: "Office 2016–2024 & Microsoft 365" },
    { id: "macOS", label: "macOS", note: "Home & Business for Mac + Microsoft 365" },
  ],
  server: [
    { id: "Windows", label: "Windows Server Hardware", note: "64-bit physical or virtualized servers" },
  ],
  diagrams: [
    { id: "Windows", label: "Windows PC", note: "Visio & Project Professional 2021" },
  ],
};

const PREFERENCE_OPTIONS: Array<{
  id: FinderPreference;
  label: string;
  note: string;
}> = [
  { id: "all", label: "Show all compatible editions", note: "View every confirmed format" },
  { id: "digital", label: "Digital delivery formats", note: "Online, offline, email-bound or account" },
  { id: "boxed", label: "Boxed retail / DVD packs", note: "Physical FPP boxes & OEM DVD sleeves" },
  { id: "professional", label: "Professional / Business tiers", note: "Pro, Home & Business, or Datacenter" },
];

export function SoftwareFinder() {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [need, setNeed] = useState<FinderNeed>("productivity");
  const [platform, setPlatform] = useState<FinderPlatform>("Windows");
  const [preference, setPreference] = useState<FinderPreference>("all");
  const [showResults, setShowResults] = useState(false);
  const [catalogueProducts, setCatalogueProducts] = useState<Product[]>([]);
  const finderRef = useRef<HTMLElement>(null);

  const loadProducts = () => {
    if (catalogueProducts.length > 0) return;
    void import("@/data/products").then((mod) => {
      setCatalogueProducts(mod.PRODUCTS);
    });
  };

  useEffect(() => {
    const el = finderRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadProducts();
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availablePlatforms = PLATFORM_BY_NEED[need];

  const handleSelectNeed = (nextNeed: FinderNeed) => {
    loadProducts();
    setNeed(nextNeed);
    const validPlatforms = PLATFORM_BY_NEED[nextNeed].map((p) => p.id);
    if (!validPlatforms.includes(platform)) {
      setPlatform(validPlatforms[0]!);
    }
    setShowResults(false);
    setStep(2);
  };

  const handleSelectPlatform = (nextPlatform: FinderPlatform) => {
    loadProducts();
    setPlatform(nextPlatform);
    setShowResults(false);
    setStep(3);
  };

  const handleReset = () => {
    setStep(1);
    setNeed("productivity");
    setPlatform("Windows");
    setPreference("all");
    setShowResults(false);
  };

  const matches = useMemo(
    () =>
      catalogueProducts.length > 0
        ? findSoftwareMatchesInList(catalogueProducts, {
            need,
            platform,
            preference,
          })
        : [],
    [catalogueProducts, need, platform, preference]
  );

  const categoryTargetMap: Record<FinderNeed, string> = {
    os: "/category/windows",
    productivity: "/category/office",
    server: "/category/windows-server",
    diagrams: "/category/visio-project",
  };

  return (
    <section
      ref={finderRef}
      id="software-finder"
      onMouseEnter={loadProducts}
      onFocusCapture={loadProducts}
      className="dg-section"
    >
      <div className="dg-container">
        <div className="glass-surface-strong rounded-[28px] p-5 sm:p-8 lg:p-9">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="mono-eyebrow">Interactive guided selection</span>
              <h2 className="section-heading mt-1.5 text-[#0D2C1F]">
                Find the software that fits.
              </h2>
              <p className="mt-2 max-w-[560px] text-[15px] text-[#465D50]">
                Answer three short questions to filter compatible software editions
                by device platform and delivery preference.
              </p>
            </div>

            {/* Step Indicator */}
            <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
              {[1, 2, 3].map((num) => {
                const active = step === num;
                const completed = step > num || showResults;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setShowResults(false);
                      setStep(num as 1 | 2 | 3);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
                      active
                        ? "bg-[#F27949] text-[#0D2C1F] font-semibold"
                        : completed
                        ? "bg-[#227351] text-[#FFF9EB]"
                        : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#465D50]"
                    }`}
                  >
                    Step {num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Canvas */}
          <div className="mt-6">
            <AnimatePresence mode="wait">
              {!showResults && step === 1 && (
                <m.div
                  key="step-1"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                >
                  <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
                    1. What do you need?
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {NEED_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = need === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectNeed(opt.id)}
                          className={`flex flex-col items-start justify-between rounded-[20px] p-5 text-left transition-all cursor-pointer ${
                            selected
                              ? "bg-[#0D2C1F] text-[#FFF9EB] shadow-md"
                              : "bg-[#FFFCF5]/90 border border-[#102B21]/12 text-[#102B21] hover:border-[#227351]"
                          }`}
                        >
                          <span
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-[12px] ${
                              selected
                                ? "bg-[#97CFB8]/20 text-[#97CFB8]"
                                : "bg-[#DDE9DF] text-[#227351]"
                            }`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="mt-4">
                            <p className="text-[16px] font-bold">{opt.title}</p>
                            <p
                              className={`mt-1 text-[13px] ${
                                selected ? "text-[#FFF9EB]/75" : "text-[#465D50]"
                              }`}
                            >
                              {opt.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </m.div>
              )}

              {!showResults && step === 2 && (
                <m.div
                  key="step-2"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                >
                  <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
                    2. Which platform do you use?
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {availablePlatforms.map((plat) => {
                      const selected = platform === plat.id;
                      return (
                        <button
                          key={plat.id}
                          type="button"
                          onClick={() => handleSelectPlatform(plat.id)}
                          className={`rounded-[20px] p-5 text-left transition-all cursor-pointer ${
                            selected
                              ? "bg-[#0D2C1F] text-[#FFF9EB] shadow-md"
                              : "bg-[#FFFCF5]/90 border border-[#102B21]/12 text-[#102B21] hover:border-[#227351]"
                          }`}
                        >
                          <p className="text-[17px] font-bold">{plat.label}</p>
                          <p
                            className={`mt-1 text-[13.5px] ${
                              selected ? "text-[#FFF9EB]/75" : "text-[#465D50]"
                            }`}
                          >
                            {plat.note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </m.div>
              )}

              {!showResults && step === 3 && (
                <m.div
                  key="step-3"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                >
                  <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
                    3. Choose format or edition preference
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {PREFERENCE_OPTIONS.map((pref) => {
                      const selected = preference === pref.id;
                      return (
                        <button
                          key={pref.id}
                          type="button"
                          onClick={() => setPreference(pref.id)}
                          className={`rounded-[20px] p-4.5 text-left transition-all cursor-pointer ${
                            selected
                              ? "bg-[#F27949] text-[#0D2C1F] shadow-sm"
                              : "bg-[#FFFCF5]/90 border border-[#102B21]/12 text-[#102B21] hover:border-[#227351]"
                          }`}
                        >
                          <p className="text-[15px] font-bold">{pref.label}</p>
                          <p
                            className={`mt-1 text-[12.5px] ${
                              selected ? "text-[#0D2C1F]/80" : "text-[#465D50]"
                            }`}
                          >
                            {pref.note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            {/* Controls Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#102B21]/10 pt-5">
              <div className="flex items-center gap-2.5">
                {(step > 1 || showResults) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (showResults) {
                        setShowResults(false);
                        setStep(3);
                      } else {
                        setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1));
                      }
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#102B21]/16 bg-[#FFFCF5] px-4 text-[13.5px] font-semibold text-[#102B21] hover:border-[#227351] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium text-[#465D50] hover:text-[#0D2C1F] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11.5px] text-[#465D50]">
                  {catalogueProducts.length > 0
                    ? `${matches.length} compatible ${matches.length === 1 ? "match" : "matches"}`
                    : "Ready to match"}
                </span>
                {!showResults ? (
                  <button
                    type="button"
                    onClick={() => {
                      loadProducts();
                      setShowResults(true);
                    }}
                    className="btn-accent inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold cursor-pointer"
                  >
                    View results
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    href={categoryTargetMap[need]}
                    className="btn-accent inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
                  >
                    Open full category
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {/* Matched Product Grid */}
            {showResults && (
              <div className="mt-8">
                {catalogueProducts.length === 0 ? (
                  <div className="rounded-[22px] bg-[#FFFCF5]/85 border border-[#102B21]/10 p-8 text-center text-[14px] text-[#465D50]">
                    Loading compatible software editions...
                  </div>
                ) : matches.length === 0 ? (
                  <div className="rounded-[22px] bg-[#FFFCF5]/85 border border-[#102B21]/10 p-8 text-center">
                    <p className="font-serif text-[22px] text-[#0D2C1F]">
                      No exact combination matched your preferences
                    </p>
                    <p className="mt-1.5 text-[14px] text-[#465D50]">
                      No product in this selection supports both{" "}
                      <strong>{platform}</strong> and{" "}
                      <strong>{PREFERENCE_OPTIONS.find((p) => p.id === preference)?.label}</strong>.
                      Try switching to &ldquo;Show all compatible editions&rdquo; to see verified options.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreference("all")}
                      className="btn-accent mt-4 inline-flex min-h-[42px] items-center rounded-full px-5 text-[13.5px] font-semibold cursor-pointer"
                    >
                      Show compatible editions
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {matches.slice(0, 4).map((m) => (
                      <ProductCard
                        key={`${m.product.id}-${m.matchedVariant.id}`}
                        product={m.product}
                        variant={m.matchedVariant}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
