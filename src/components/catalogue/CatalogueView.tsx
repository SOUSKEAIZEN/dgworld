"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import {
  filterAndSortProducts,
  getAvailableFilterOptions,
  type CatalogueFilterState,
  type SortOption,
} from "@/lib/catalogue/catalogue-helpers";
import type {
  CategorySlug,
  DeliveryFormat,
  LicenceType,
  PlatformType,
  Product,
} from "@/types/catalogue";
import { ProductCard } from "@/components/products/ProductCard";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useHydrated } from "@/hooks/useHydrated";

interface CatalogueViewProps {
  baseProducts: Product[];
  heading: string;
  eyebrow: string;
  intro: string;
  breadcrumbs: Array<{ label: string; href?: string }>;
  fixedCategory?: CategorySlug;
  initialSearchQuery?: string;
}

const PAGE_SIZE = 12;

function toggleArrayItem<T extends string>(arr: T[] | undefined, value: T): T[] {
  const current = arr ?? [];
  return current.includes(value)
    ? current.filter((v) => v !== value)
    : [...current, value];
}

function parseList<T extends string>(param: string | null): T[] {
  if (!param) return [];
  return param
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean) as T[];
}

export function CatalogueView({
  baseProducts,
  heading,
  eyebrow,
  intro,
  breadcrumbs,
  fixedCategory,
  initialSearchQuery = "",
}: CatalogueViewProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  useBodyScrollLock(mobileFiltersOpen);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileFiltersOpen]);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [optimisticQs, setOptimisticQs] = useState<{
    base: string;
    next: string;
  } | null>(null);

  const rawQs = searchParams.toString();
  const effectiveQs =
    optimisticQs && optimisticQs.base === rawQs ? optimisticQs.next : rawQs;

  // Derive active filter state from effectiveQs so checkboxes toggle synchronously on click
  // while staying synchronized with URL search params & browser Back/Forward
  const filters: CatalogueFilterState = useMemo(() => {
    const sp = new URLSearchParams(effectiveQs);
    return {
      category: fixedCategory
        ? [fixedCategory]
        : parseList<CategorySlug>(sp.get("category")),
      family: parseList<string>(sp.get("family")),
      version: parseList<string>(sp.get("version")),
      edition: parseList<string>(sp.get("edition")),
      platform: parseList<PlatformType>(sp.get("platform")),
      licenceType: parseList<LicenceType>(sp.get("licence")),
      deliveryFormat: parseList<DeliveryFormat>(sp.get("delivery")),
      priceBand:
        (sp.get("price") as CatalogueFilterState["priceBand"]) || "",
      search: sp.get("q") ?? initialSearchQuery,
      sort: (sp.get("sort") as SortOption) || "recommended",
    };
  }, [effectiveQs, fixedCategory, initialSearchQuery]);

  const searchInputValue = filters.search ?? "";

  const available = useMemo(
    () => getAvailableFilterOptions(baseProducts),
    [baseProducts]
  );

  const results = useMemo(
    () => filterAndSortProducts(baseProducts, filters),
    [baseProducts, filters]
  );

  const updateParams = (patch: Partial<CatalogueFilterState>) => {
    const next: CatalogueFilterState = { ...filters, ...patch };
    const params = new URLSearchParams();

    if (!fixedCategory && next.category?.length) {
      params.set("category", next.category.join(","));
    }
    if (next.family?.length) params.set("family", next.family.join(","));
    if (next.version?.length) params.set("version", next.version.join(","));
    if (next.edition?.length) params.set("edition", next.edition.join(","));
    if (next.platform?.length) params.set("platform", next.platform.join(","));
    if (next.licenceType?.length) {
      params.set("licence", next.licenceType.join(","));
    }
    if (next.deliveryFormat?.length) {
      params.set("delivery", next.deliveryFormat.join(","));
    }
    if (next.priceBand) params.set("price", next.priceBand);
    if (next.search?.trim()) params.set("q", next.search.trim());
    if (next.sort && next.sort !== "recommended") params.set("sort", next.sort);

    const qs = params.toString();
    const nextUrl = qs ? `${pathname}?${qs}` : pathname;
    setOptimisticQs({ base: rawQs, next: qs });
    window.history.pushState(null, "", nextUrl);
    setVisibleLimit(PAGE_SIZE);
  };

  const clearAllFilters = () => {
    setOptimisticQs({ base: rawQs, next: "" });
    window.history.pushState(null, "", pathname);
    setVisibleLimit(PAGE_SIZE);
  };

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (!fixedCategory && filters.category?.length) {
    for (const c of filters.category) {
      const cat = CATEGORIES.find((x) => x.slug === c);
      activeChips.push({
        key: `cat-${c}`,
        label: cat?.name ?? c,
        onRemove: () =>
          updateParams({ category: toggleArrayItem(filters.category, c) }),
      });
    }
  }
  for (const v of filters.version ?? []) {
    activeChips.push({
      key: `ver-${v}`,
      label: `Version ${v}`,
      onRemove: () =>
        updateParams({ version: toggleArrayItem(filters.version, v) }),
    });
  }
  for (const e of filters.edition ?? []) {
    activeChips.push({
      key: `ed-${e}`,
      label: e,
      onRemove: () =>
        updateParams({ edition: toggleArrayItem(filters.edition, e) }),
    });
  }
  for (const p of filters.platform ?? []) {
    activeChips.push({
      key: `plat-${p}`,
      label: p,
      onRemove: () =>
        updateParams({ platform: toggleArrayItem(filters.platform, p) }),
    });
  }
  for (const l of filters.licenceType ?? []) {
    activeChips.push({
      key: `lic-${l}`,
      label: l,
      onRemove: () =>
        updateParams({ licenceType: toggleArrayItem(filters.licenceType, l) }),
    });
  }
  for (const d of filters.deliveryFormat ?? []) {
    activeChips.push({
      key: `del-${d}`,
      label: d,
      onRemove: () =>
        updateParams({
          deliveryFormat: toggleArrayItem(filters.deliveryFormat, d),
        }),
    });
  }
  if (filters.priceBand) {
    const labels: Record<string, string> = {
      "under-3000": "Under ₹3,000",
      "3000-10000": "₹3,000 – ₹10,000",
      "above-10000": "Above ₹10,000",
    };
    activeChips.push({
      key: "price",
      label: labels[filters.priceBand] ?? filters.priceBand,
      onRemove: () => updateParams({ priceBand: "" }),
    });
  }
  if (filters.search?.trim()) {
    activeChips.push({
      key: "search",
      label: `Search: "${filters.search.trim()}"`,
      onRemove: () => {
        updateParams({ search: "" });
      },
    });
  }

  const visibleResults = results.slice(0, visibleLimit);

  const renderFilterGroups = () => (
    <div className="space-y-6">
      {/* Category filter (only on /shop or /search) */}
      {!fixedCategory && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Category
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const checked = filters.category?.includes(cat.slug) ?? false;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() =>
                    updateParams({
                      category: toggleArrayItem(filters.category, cat.slug),
                    })
                  }
                  aria-pressed={checked}
                  className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    checked
                      ? "bg-[#F27949] text-[#0D2C1F]"
                      : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21] hover:border-[#227351]"
                  }`}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Platform */}
      {available.platforms.length > 1 && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Platform
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {available.platforms.map((plat) => {
              const checked = filters.platform?.includes(plat) ?? false;
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() =>
                    updateParams({
                      platform: toggleArrayItem(filters.platform, plat),
                    })
                  }
                  aria-pressed={checked}
                  className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    checked
                      ? "bg-[#F27949] text-[#0D2C1F]"
                      : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21] hover:border-[#227351]"
                  }`}
                >
                  {plat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Version */}
      {available.versions.length > 1 && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Version
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {available.versions.map((ver) => {
              const checked = filters.version?.includes(ver) ?? false;
              return (
                <button
                  key={ver}
                  type="button"
                  onClick={() =>
                    updateParams({
                      version: toggleArrayItem(filters.version, ver),
                    })
                  }
                  aria-pressed={checked}
                  className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    checked
                      ? "bg-[#F27949] text-[#0D2C1F]"
                      : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21] hover:border-[#227351]"
                  }`}
                >
                  {ver}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Edition */}
      {available.editions.length > 1 && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Edition
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {available.editions.map((ed) => {
              const checked = filters.edition?.includes(ed) ?? false;
              return (
                <button
                  key={ed}
                  type="button"
                  onClick={() =>
                    updateParams({
                      edition: toggleArrayItem(filters.edition, ed),
                    })
                  }
                  aria-pressed={checked}
                  className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    checked
                      ? "bg-[#F27949] text-[#0D2C1F]"
                      : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21] hover:border-[#227351]"
                  }`}
                >
                  {ed}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Licence Type */}
      {available.licenceTypes.length > 1 && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Licence type
          </h3>
          <div className="mt-2.5 space-y-1.5">
            {available.licenceTypes.map((lic) => {
              const checked = filters.licenceType?.includes(lic) ?? false;
              return (
                <label
                  key={lic}
                  className="flex min-h-[36px] items-center gap-2.5 rounded-lg px-2 py-1 text-[13.5px] text-[#102B21] hover:bg-[#DDE9DF]/45 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      updateParams({
                        licenceType: toggleArrayItem(filters.licenceType, lic),
                      })
                    }
                    className="h-4 w-4 accent-[#227351] rounded"
                  />
                  <span>{lic}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Delivery Format */}
      {available.deliveryFormats.length > 1 && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Delivery format
          </h3>
          <div className="mt-2.5 space-y-1.5">
            {available.deliveryFormats.map((del) => {
              const checked = filters.deliveryFormat?.includes(del) ?? false;
              return (
                <label
                  key={del}
                  className="flex min-h-[36px] items-center gap-2.5 rounded-lg px-2 py-1 text-[13.5px] text-[#102B21] hover:bg-[#DDE9DF]/45 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      updateParams({
                        deliveryFormat: toggleArrayItem(
                          filters.deliveryFormat,
                          del
                        ),
                      })
                    }
                    className="h-4 w-4 accent-[#227351] rounded"
                  />
                  <span>{del}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Band (only rendered when demo or commercial pricing is active) */}
      {available.hasAnyPricing && (
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#536358]">
            Price range (Demo INR)
          </h3>
          <div className="mt-2.5 space-y-1.5">
            {[
              { id: "", label: "All prices" },
              { id: "under-3000", label: "Under ₹3,000" },
              { id: "3000-10000", label: "₹3,000 – ₹10,000" },
              { id: "above-10000", label: "Above ₹10,000" },
            ].map((band) => {
              const active = (filters.priceBand ?? "") === band.id;
              return (
                <label
                  key={band.id || "all"}
                  className="flex min-h-[36px] items-center gap-2.5 rounded-lg px-2 py-1 text-[13.5px] text-[#102B21] hover:bg-[#DDE9DF]/45 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="priceBand"
                    checked={active}
                    onChange={() =>
                      updateParams({
                        priceBand:
                          band.id as CatalogueFilterState["priceBand"],
                      })
                    }
                    className="h-4 w-4 accent-[#227351]"
                  />
                  <span>{band.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="dg-container pt-4 pb-16 sm:pt-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#465D50]">
          {breadcrumbs.map((crumb, idx) => (
            <li key={crumb.label} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-[#536358]" aria-hidden="true" />
              )}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="hover:text-[#0D2C1F] transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-[#0D2C1F]">{crumb.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Header */}
      <header className="max-w-[760px] pb-8 border-b border-[#102B21]/10">
        <span className="mono-eyebrow">{eyebrow}</span>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
          <h1 className="section-heading text-[#0D2C1F]">{heading}</h1>
          <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-[#536358]">
            {results.length} {results.length === 1 ? "title" : "titles"}
          </span>
        </div>
        <p className="mt-2.5 text-[16px] leading-[1.6] text-[#465D50]">
          {intro}
        </p>
      </header>

      {/* Search + Sort + Mobile Filter Trigger Toolbar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ search: searchInputValue });
          }}
          className="relative flex-1 max-w-[420px]"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#465D50]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInputValue}
            onChange={(e) => {
              updateParams({ search: e.target.value });
            }}
            placeholder="Filter by edition, version, SKU..."
            aria-label="Filter within results"
            className="min-h-[44px] w-full rounded-full border border-[#102B21]/14 bg-[#FFFCF5] pl-10 pr-4 text-[14px] text-[#102B21] placeholder:text-[#536358] focus:border-[#227351] focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex lg:hidden min-h-[44px] items-center gap-2 rounded-full border border-[#102B21]/16 bg-[#FFFCF5] px-4 text-[14px] font-semibold text-[#0D2C1F] cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#227351]" aria-hidden="true" />
            Filters
            {activeChips.length > 0 && (
              <span className="rounded-full bg-[#F27949] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0D2C1F]">
                {activeChips.length}
              </span>
            )}
          </button>

          <label className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#465D50]">
            <span className="hidden sm:inline">Sort:</span>
            <select
              value={filters.sort ?? "recommended"}
              onChange={(e) =>
                updateParams({ sort: e.target.value as SortOption })
              }
              aria-label="Sort software results"
              className="min-h-[44px] rounded-full border border-[#102B21]/14 bg-[#FFFCF5] px-4 text-[14px] font-semibold text-[#0D2C1F] focus:border-[#227351] focus:outline-none cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
              <option value="version-desc">Newest version</option>
              {available.hasAnyPricing && (
                <>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </>
              )}
            </select>
          </label>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#DDE9DF] px-3.5 text-[12.5px] font-semibold text-[#0D2C1F] hover:bg-[#97CFB8]/60 transition-colors cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-2 py-1 text-[13px] font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Content Layout: Desktop Sidebar + Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/88 p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#102B21]/8 pb-3">
              <span className="font-sans text-[15px] font-bold text-[#0D2C1F]">
                Filter software
              </span>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-[12.5px] font-semibold text-[#227351] hover:text-[#0D2C1F] cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
            {renderFilterGroups()}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {results.length === 0 ? (
            <div className="rounded-[26px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-10 text-center">
              <h2 className="font-serif text-[26px] text-[#0D2C1F]">
                No software matched your current filters
              </h2>
              <p className="mt-2 max-w-[440px] mx-auto text-[15px] text-[#465D50]">
                Try removing one or more filters or clearing your search query to
                see all available editions.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="btn-accent mt-5 inline-flex min-h-[44px] items-center rounded-full px-6 text-[14px] font-semibold cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleResults.map(({ product, matchedVariant }, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant={matchedVariant}
                    priorityImage={idx < 3}
                  />
                ))}
              </div>

              {results.length > visibleLimit && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                    className="inline-flex min-h-[46px] items-center rounded-full border border-[#102B21]/16 bg-[#FFFCF5] px-7 text-[14px] font-semibold text-[#0D2C1F] hover:border-[#227351] cursor-pointer"
                  >
                    Load more ({results.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet — Portal with independent blurred backdrop & solid cream panel */}
      {hydrated &&
        createPortal(
          <AnimatePresence>
            {mobileFiltersOpen && (
              <>
                <motion.div
                  key="filter-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-hidden="true"
                  className="fixed inset-0 z-[200] bg-[#071C14]/38 backdrop-blur-[6px] lg:hidden"
                />
                <motion.div
                  key="filter-drawer"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Filter software options"
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="surface-opaque fixed inset-x-0 bottom-0 z-[210] flex max-h-[85dvh] w-full flex-col rounded-t-[28px] bg-[#FFFDF6] lg:hidden"
                >
                  <div className="flex items-center justify-between border-b border-[#102B21]/10 px-5 py-4">
                    <span className="font-serif text-[20px] font-medium text-[#0D2C1F]">
                      Filters
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label="Close filters"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/8 cursor-pointer"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto px-5 py-5">
                    {renderFilterGroups()}
                  </div>
                  <div className="flex items-center gap-3 border-t border-[#102B21]/10 bg-[#FFFDF6] px-5 pt-3 pb-[calc(18px+env(safe-area-inset-bottom))]">
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="min-h-[44px] rounded-full border border-[#102B21]/16 bg-[#FFFCF5] px-5 text-[14px] font-semibold text-[#102B21] cursor-pointer"
                    >
                      Clear all
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      className="btn-accent flex-1 min-h-[44px] rounded-full px-5 text-[14px] font-semibold cursor-pointer"
                    >
                      Show {results.length} {results.length === 1 ? "title" : "titles"}
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
