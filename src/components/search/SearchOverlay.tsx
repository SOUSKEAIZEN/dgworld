"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowRight, Clock, Search, Trash2, X } from "lucide-react";
import {
  getEffectivePriceInPaise,
  searchProductsInList,
} from "@/lib/catalogue/product-utils";
import type { Product } from "@/types/catalogue";
import { formatPriceInPaise } from "@/lib/formatting/currency";
import { useSearchStore } from "@/stores/search-store";
import { useHydrated } from "@/hooks/useHydrated";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

const SUGGESTED_SEARCHES = [
  "win 11 pro",
  "office 2021",
  "server 2025",
  "office mac",
  "365",
  "professional plus",
];

export function SearchOverlay() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const open = useSearchStore((s) => s.open);
  const recentQueries = useSearchStore((s) => s.recentQueries);
  const openSearch = useSearchStore((s) => s.openSearch);
  const closeSearch = useSearchStore((s) => s.closeSearch);
  const recordQuery = useSearchStore((s) => s.recordQuery);
  const clearHistory = useSearchStore((s) => s.clearHistory);

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useBodyScrollLock(open);

  useEffect(() => {
    let cancelled = false;
    import("@/data/products").then((mod) => {
      if (!cancelled) setProducts(mod.PRODUCTS);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(
    () => (products.length ? searchProductsInList(products, query, 8) : []),
    [products, query]
  );

  useEffect(() => {
    if (!open) return;
    openerRef.current = openerRef.current ?? (document.activeElement as HTMLElement | null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeSearch]);

  // Keep reference to openSearch suppressed only if unused; preserve store import clean
  void openSearch;

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    } else if (openerRef.current) {
      openerRef.current.focus?.();
      openerRef.current = null;
    }
  }, [open]);

  if (!hydrated) return null;

  const safeActiveIndex = results.length > 0 ? activeIndex % results.length : 0;

  const navigateToResult = (href: string, searchText?: string) => {
    if (searchText) recordQuery(searchText);
    setActiveIndex(0);
    closeSearch();
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) {
      if (e.key === "Enter" && query.trim()) {
        e.preventDefault();
        navigateToResult(`/search?q=${encodeURIComponent(query.trim())}`, query);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = results[safeActiveIndex];
      if (selected) {
        navigateToResult(
          `/product/${selected.product.slug}?variant=${selected.variant.id}`,
          query
        );
      } else if (query.trim()) {
        navigateToResult(`/search?q=${encodeURIComponent(query.trim())}`, query);
      }
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[220] flex items-start justify-center px-4 pt-16 sm:pt-24 pb-6"
          role="dialog"
          aria-modal="true"
          aria-label="Search software catalogue"
        >
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSearch}
            className="fixed inset-0 z-[200] bg-[#071C14]/38 backdrop-blur-[6px]"
          />

          <m.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -12, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.98 }
            }
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="surface-opaque relative z-[220] w-full max-w-[740px] overflow-hidden rounded-[26px]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-[#102B21]/10 bg-[#FFFDF6] px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-[#227351]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search Windows 11 Pro, Office 2021, Server 2025, Mac..."
                aria-label="Search software products"
                className="w-full bg-transparent text-[16px] font-medium text-[#102B21] placeholder:text-[#536358] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#465D50] hover:bg-[#102B21]/8 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="inline-flex h-9 items-center rounded-full border border-[#102B21]/14 px-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#465D50] hover:bg-[#102B21]/6 cursor-pointer"
              >
                Esc
              </button>
            </div>

            {/* Opaque Search Body */}
            <div className="max-h-[65dvh] overflow-y-auto bg-[#FFFDF6] p-4 sm:p-5">
              {!query.trim() ? (
                <div className="space-y-5">
                  {recentQueries.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358]">
                          Recent searches
                        </span>
                        <button
                          type="button"
                          onClick={clearHistory}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#465D50] hover:text-[#0D2C1F] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Clear history
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recentQueries.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setQuery(item)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F0DF] border border-[#102B21]/12 px-3.5 py-1.5 text-[13px] font-medium text-[#102B21] hover:border-[#227351] cursor-pointer"
                          >
                            <Clock className="h-3.5 w-3.5 text-[#465D50]" aria-hidden="true" />
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358] mb-2.5">
                      Popular queries
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTED_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-full bg-[#DDE9DF]/75 hover:bg-[#97CFB8]/50 px-3.5 py-1.5 text-[13px] font-medium text-[#0D2C1F] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-serif text-[22px] text-[#0D2C1F]">
                    No matching editions for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1.5 text-[14px] text-[#465D50]">
                    Try searching by product family (Windows 11, Office 2024,
                    Server 2022, Visio, or Microsoft 365).
                  </p>
                  <div className="mt-4 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="rounded-full border border-[#102B21]/15 bg-[#F7F0DF] px-4 py-2 text-[13px] font-semibold text-[#102B21] cursor-pointer"
                    >
                      Clear search
                    </button>
                    <Link
                      href="/shop"
                      onClick={closeSearch}
                      className="btn-accent rounded-full px-4 py-2 text-[13px] font-semibold"
                    >
                      Browse all software
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2 pb-1">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358]">
                      Matching software ({results.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigateToResult(
                          `/search?q=${encodeURIComponent(query.trim())}`,
                          query
                        )
                      }
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#227351] hover:text-[#0D2C1F] cursor-pointer"
                    >
                      View all results
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {results.map((match, idx) => {
                    const price = getEffectivePriceInPaise(match.variant);
                    const isActive = idx === safeActiveIndex;
                    return (
                      <button
                        key={`${match.product.id}-${match.variant.id}`}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() =>
                          navigateToResult(
                            `/product/${match.product.slug}?variant=${match.variant.id}`,
                            query
                          )
                        }
                        className={`flex w-full items-center gap-4 rounded-[18px] p-2.5 text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#DDE9DF]/80 ring-1 ring-[#227351]/30"
                            : "hover:bg-[#F7F0DF]/70"
                        }`}
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[12px] bg-[#FFFFFF] border border-[#102B21]/10">
                          <SmartProductImage
                            src={match.variant.thumbnail}
                            alt={match.product.name}
                            productName={match.product.name}
                            family={match.product.family}
                            sizes="56px"
                            compactFallback
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-sans text-[15px] font-semibold text-[#0D2C1F]">
                            {match.product.name}
                          </p>
                          <p className="truncate font-mono text-[11px] uppercase tracking-[0.06em] text-[#465D50]">
                            {match.variant.label} · {match.variant.platform}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-[14px] font-bold text-[#102B21]">
                            {formatPriceInPaise(price)}
                          </p>
                          <p className="font-mono text-[10px] text-[#536358]">
                            {match.variant.sku}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
