"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  X,
  ZoomIn,
} from "lucide-react";
import { featureFlags } from "@/config/features";
import { CATEGORY_MAP } from "@/data/categories";
import {
  getDefaultVariant,
  getEffectivePriceInPaise,
  isVariantPurchasable,
} from "@/lib/catalogue/catalogue-helpers";
import { formatPriceInPaise } from "@/lib/formatting/currency";
import { useBasketStore } from "@/stores/basket-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/useHydrated";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import type { Product, ProductVariant } from "@/types/catalogue";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { ProductCard } from "./ProductCard";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const initialVariantId = searchParams.get("variant");
  const selectedVariant =
    product.variants.find((v) => v.id === initialVariantId) ??
    getDefaultVariant(product);

  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  useBodyScrollLock(zoomOpen);

  const galleryRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const addItem = useBasketStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const wishlistHas = useWishlistStore((s) => s.hasVariant);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      else if (e.key === "ArrowRight") {
        setImageIndex((i) =>
          selectedVariant.images.length
            ? (i + 1) % selectedVariant.images.length
            : 0
        );
      } else if (e.key === "ArrowLeft") {
        setImageIndex((i) =>
          selectedVariant.images.length
            ? (i - 1 + selectedVariant.images.length) %
              selectedVariant.images.length
            : 0
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen, selectedVariant.images.length]);

  const selectVariant = (variant: ProductVariant) => {
    setImageIndex(0);
    const params = new URLSearchParams(searchParams.toString());
    params.set("variant", variant.id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Determine which variant attributes vary so only applicable selectors appear
  const distinctPlatforms = useMemo(
    () => [...new Set(product.variants.map((v) => v.platform))],
    [product.variants]
  );
  const distinctLicences = useMemo(
    () => [...new Set(product.variants.map((v) => v.licenceType))],
    [product.variants]
  );
  const distinctDeliveries = useMemo(
    () => [...new Set(product.variants.map((v) => v.deliveryFormat))],
    [product.variants]
  );

  const selectByAttribute = (
    key: "platform" | "licenceType" | "deliveryFormat",
    value: string
  ) => {
    const exactMatch = product.variants.find(
      (v) =>
        v[key] === value &&
        (key === "platform" || v.platform === selectedVariant.platform) &&
        (key === "licenceType" || v.licenceType === selectedVariant.licenceType)
    );
    const fallback =
      exactMatch ?? product.variants.find((v) => v[key] === value);
    if (fallback) selectVariant(fallback);
  };

  const images = selectedVariant.images;
  const safeImageIndex = images.length > 0 ? imageIndex % images.length : 0;
  const activeImage = images[safeImageIndex] ?? selectedVariant.thumbnail;
  const effectivePrice = getEffectivePriceInPaise(selectedVariant);
  const canBuy = isVariantPurchasable(selectedVariant);
  const isSaved = hydrated ? wishlistHas(selectedVariant.id) : false;
  const categoryInfo = CATEGORY_MAP[product.category];

  const handleAddToBasket = () => {
    if (!canBuy) return;
    const rect = galleryRef.current?.getBoundingClientRect() ?? null;
    addItem(
      {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        category: product.category,
        variantId: selectedVariant.id,
        variantLabel: selectedVariant.label,
        sku: selectedVariant.sku,
        platform: selectedVariant.platform,
        licenceType: selectedVariant.licenceType,
        deliveryFormat: selectedVariant.deliveryFormat,
        thumbnail: selectedVariant.thumbnail,
        unitPriceInPaise: effectivePrice,
      },
      quantity,
      {
        openDrawer: false,
        flightRect: rect
          ? {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
            }
          : null,
      }
    );
  };

  const handleBuyNow = () => {
    if (!canBuy) return;
    router.push(
      `/checkout?buyNow=${encodeURIComponent(selectedVariant.id)}&qty=${quantity}`
    );
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t || images.length <= 1) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) setImageIndex((i) => (i + 1) % images.length);
      else setImageIndex((i) => (i - 1 + images.length) % images.length);
    }
  };

  return (
    <div className="dg-container pt-4 pb-24 lg:pb-16 sm:pt-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#465D50]">
          <li>
            <Link href="/" className="hover:text-[#0D2C1F]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5 text-[#536358]" />
          </li>
          <li>
            <Link
              href={`/category/${categoryInfo.slug}`}
              className="hover:text-[#0D2C1F]"
            >
              {categoryInfo.name}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5 text-[#536358]" />
          </li>
          <li className="font-semibold text-[#0D2C1F]">{product.name}</li>
        </ol>
      </nav>

      {/* Main Two-Column Product Area */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* LEFT COLUMN: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            ref={galleryRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative aspect-square w-full overflow-hidden rounded-[26px] bg-[#FFFFFF] border border-[#102B21]/10 shadow-[0_10px_34px_rgba(13,44,31,0.06)]"
          >
            <SmartProductImage
              src={activeImage}
              alt={`${product.name} — ${selectedVariant.label} view ${safeImageIndex + 1}`}
              productName={product.name}
              family={product.family}
              edition={selectedVariant.label}
              sizes="(max-width: 1024px) 92vw, 560px"
              priority
            />

            {images.length > 0 && (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product image"
                className="absolute right-3.5 bottom-3.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFCF5]/92 border border-[#102B21]/14 text-[#0D2C1F] shadow-sm hover:border-[#227351] cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setImageIndex((i) => (i - 1 + images.length) % images.length)
                  }
                  aria-label="Previous gallery image"
                  className="absolute top-1/2 left-3 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFCF5]/92 border border-[#102B21]/14 text-[#0D2C1F] shadow-sm hover:border-[#227351] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setImageIndex((i) => (i + 1) % images.length)
                  }
                  aria-label="Next gallery image"
                  className="absolute top-1/2 right-3 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFCF5]/92 border border-[#102B21]/14 text-[#0D2C1F] shadow-sm hover:border-[#227351] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {images.map((src, idx) => {
                const active = idx === safeImageIndex;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setImageIndex(idx)}
                    aria-label={`View image ${idx + 1} of ${images.length}`}
                    aria-current={active ? "true" : undefined}
                    className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[14px] bg-[#FFFFFF] border-2 transition-all cursor-pointer ${
                      active
                        ? "border-[#227351] shadow-sm"
                        : "border-[#102B21]/10 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <SmartProductImage
                      src={src}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      productName={product.name}
                      family={product.family}
                      sizes="72px"
                      compactFallback
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Sticky Purchase & Variant Panel */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28 rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/92 p-6 sm:p-8 shadow-[0_8px_32px_rgba(13,44,31,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="mono-eyebrow">{product.family}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358]">
                SKU: {selectedVariant.sku}
              </span>
            </div>

            <h1 className="mt-2 font-serif text-[32px] sm:text-[40px] font-medium leading-[1.1] tracking-[-0.035em] text-[#0D2C1F]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3 border-b border-[#102B21]/10 pb-5">
              <span className="font-sans text-[28px] font-bold text-[#102B21]">
                {formatPriceInPaise(effectivePrice)}
              </span>
              {effectivePrice !== null && featureFlags.demoPricing && (
                <span className="rounded-full bg-[#DDE9DF] px-3 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#0D2C1F]">
                  Demo INR pricing
                </span>
              )}
              {selectedVariant.availability === "imagery_pending_redaction" && (
                <span className="rounded-full bg-[#F7F0DF] border border-[#102B21]/14 px-3 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#465D50]">
                  Redacted image pending
                </span>
              )}
            </div>

            <p className="mt-4 text-[15.5px] leading-[1.6] text-[#465D50]">
              {product.shortDescription}
            </p>

            {/* Variant / Format Selector */}
            {product.variants.length > 1 && (
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358] mb-2">
                    Select edition &amp; format
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const active = v.id === selectedVariant.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => selectVariant(v)}
                          aria-pressed={active}
                          className={`min-h-[40px] rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all cursor-pointer ${
                            active
                              ? "bg-[#F27949] text-[#0D2C1F] shadow-xs"
                              : "bg-[#FFF9EB] border border-[#102B21]/14 text-[#102B21] hover:border-[#227351]"
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Attribute Sub-Selectors when product varies by platform/licence/delivery */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-[18px] bg-[#F7F0DF]/75 p-4 border border-[#102B21]/8">
                  {distinctPlatforms.length > 1 && (
                    <div>
                      <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#536358] mb-1.5">
                        Platform
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {distinctPlatforms.map((plat) => (
                          <button
                            key={plat}
                            type="button"
                            onClick={() => selectByAttribute("platform", plat)}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                              selectedVariant.platform === plat
                                ? "bg-[#0D2C1F] text-[#FFF9EB]"
                                : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21]"
                            }`}
                          >
                            {plat}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {distinctLicences.length > 1 && (
                    <div>
                      <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#536358] mb-1.5">
                        Licence type
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {distinctLicences.map((lic) => (
                          <button
                            key={lic}
                            type="button"
                            onClick={() => selectByAttribute("licenceType", lic)}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                              selectedVariant.licenceType === lic
                                ? "bg-[#0D2C1F] text-[#FFF9EB]"
                                : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21]"
                            }`}
                          >
                            {lic}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {distinctDeliveries.length > 1 && (
                    <div className="sm:col-span-2">
                      <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#536358] mb-1.5">
                        Delivery format
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {distinctDeliveries.map((del) => (
                          <button
                            key={del}
                            type="button"
                            onClick={() =>
                              selectByAttribute("deliveryFormat", del)
                            }
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                              selectedVariant.deliveryFormat === del
                                ? "bg-[#0D2C1F] text-[#FFF9EB]"
                                : "bg-[#FFFCF5] border border-[#102B21]/14 text-[#102B21]"
                            }`}
                          >
                            {del}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Selected Variant Summary */}
            <div className="mt-5 rounded-[16px] bg-[#DDE9DF]/45 border border-[#227351]/15 p-3.5 text-[13.5px] text-[#0D2C1F]">
              <p className="font-semibold">
                {selectedVariant.label} · {selectedVariant.platform}
              </p>
              <p className="mt-0.5 text-[#465D50]">{selectedVariant.shortNote}</p>
            </div>

            {selectedVariant.manualReviewNote && (
              <div className="mt-3 flex items-start gap-2.5 rounded-[14px] bg-[#F7F0DF] border border-[#102B21]/10 p-3 text-[12.5px] text-[#465D50]">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#227351]"
                  aria-hidden="true"
                />
                <span>{selectedVariant.manualReviewNote}</span>
              </div>
            )}

            {/* Quantity + Primary Purchase Actions */}
            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-[#102B21]/16 bg-[#FFF9EB]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="pdp-quantity"
                    className="min-w-[32px] text-center font-mono text-[14px] font-medium text-[#0D2C1F]"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={handleAddToBasket}
                  className="btn-accent flex-1 min-w-[180px] min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  {canBuy ? "Add to basket" : "Unavailable for checkout"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleWishlist({
                      productId: product.id,
                      productSlug: product.slug,
                      variantId: selectedVariant.id,
                    })
                  }
                  aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={isSaved}
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                    isSaved
                      ? "border-[#227351] bg-[#DDE9DF] text-[#0D2C1F]"
                      : "border-[#102B21]/16 bg-[#FFFCF5] text-[#102B21] hover:border-[#227351]"
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 ${isSaved ? "fill-[#227351] text-[#227351]" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {canBuy && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0D2C1F] px-6 text-[14.5px] font-semibold text-[#FFF9EB] hover:bg-[#164230] transition-colors cursor-pointer"
                >
                  Buy now (demo checkout preview)
                  <ArrowRight className="h-4 w-4 text-[#97CFB8]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Information Sections */}
      <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-6 sm:p-8">
            <span className="mono-eyebrow">Overview</span>
            <h2 className="mt-1 font-serif text-[26px] text-[#0D2C1F]">
              About {product.name}
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.68] text-[#465D50]">
              {product.description}
            </p>
          </section>

          <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-6 sm:p-8">
            <span className="mono-eyebrow">Compatibility &amp; scope</span>
            <h2 className="mt-1 font-serif text-[26px] text-[#0D2C1F]">
              Confirmed platform compatibility
            </h2>
            <ul className="mt-4 space-y-2.5">
              {selectedVariant.compatibility.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[15px] text-[#102B21]"
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-[#227351]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {product.faqs.length > 0 && (
            <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-6 sm:p-8">
              <span className="mono-eyebrow">Questions</span>
              <h2 className="mt-1 font-serif text-[26px] text-[#0D2C1F]">
                Product questions
              </h2>
              <div className="mt-4 divide-y divide-[#102B21]/10">
                {product.faqs.map((f) => (
                  <div key={f.question} className="py-4 first:pt-2 last:pb-0">
                    <h3 className="font-sans text-[15.5px] font-bold text-[#0D2C1F]">
                      {f.question}
                    </h3>
                    <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#465D50]">
                      {f.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-6 sm:p-8">
            <span className="mono-eyebrow">Specifications</span>
            <h2 className="mt-1 font-serif text-[24px] text-[#0D2C1F]">
              Selected variant specs
            </h2>
            <dl className="mt-4 divide-y divide-[#102B21]/10 text-[14px]">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#536358]">Variant SKU</dt>
                <dd className="font-mono font-medium text-[#0D2C1F]">
                  {selectedVariant.sku}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#536358]">Licence type</dt>
                <dd className="font-semibold text-[#0D2C1F]">
                  {selectedVariant.licenceType}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#536358]">Delivery format</dt>
                <dd className="font-semibold text-[#0D2C1F]">
                  {selectedVariant.deliveryFormat}
                </dd>
              </div>
              {Object.entries(selectedVariant.specifications).map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4 py-3">
                  <dt className="text-[#536358]">{k}</dt>
                  <dd className="text-right font-medium text-[#102B21]">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-[24px] border border-[#227351]/18 bg-[#DDE9DF]/45 p-6">
            <span className="mono-eyebrow">Licence &amp; delivery notice</span>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#102B21]">
              Online payments are not enabled in this storefront preview. Final
              commercial pricing, GST invoicing details, and delivery fulfilment
              timelines will be confirmed prior to commercial launch.
            </p>
            <Link
              href="/delivery-policy"
              className="mt-3 inline-block text-[13.5px] font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2"
            >
              Read delivery policy →
            </Link>
          </section>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="mono-eyebrow">Related editions</span>
              <h2 className="section-heading mt-1 text-[#0D2C1F]">
                Pairs well with
              </h2>
            </div>
            <Link
              href={`/category/${product.category}`}
              className="text-[14px] font-semibold text-[#227351] hover:text-[#0D2C1F]"
            >
              View category →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Compact Sticky Bottom Purchase Bar — Solid cream surface */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex lg:hidden items-center justify-between gap-3 border-t border-[#102B21]/12 bg-[#FFFDF6] px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(13,44,31,0.08)]">
        <div className="min-w-0">
          <p className="truncate font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#465D50]">
            {selectedVariant.label}
          </p>
          <p className="font-sans text-[17px] font-bold text-[#0D2C1F]">
            {formatPriceInPaise(effectivePrice)}
          </p>
        </div>
        <button
          type="button"
          disabled={!canBuy}
          onClick={handleAddToBasket}
          className="btn-accent min-h-[44px] shrink-0 inline-flex items-center gap-2 rounded-full px-5 text-[14px] font-semibold cursor-pointer disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          {canBuy ? "Add to basket" : "Unavailable"}
        </button>
      </div>

      {/* Image Zoom Dialog — Portal over global backdrop */}
      {hydrated &&
        createPortal(
          <AnimatePresence>
            {zoomOpen && activeImage && (
              <>
                <motion.div
                  key="zoom-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setZoomOpen(false)}
                  aria-hidden="true"
                  className="fixed inset-0 z-[200] bg-[#071C14]/50 backdrop-blur-[6px]"
                />
                <div
                  className="fixed inset-0 z-[220] flex items-center justify-center p-4 pointer-events-none"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${product.name} enlarged product image`}
                >
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="surface-opaque pointer-events-auto relative w-full max-w-[760px] rounded-[28px] bg-[#FFFFFF] p-4 sm:p-6 shadow-2xl"
                  >
                    <button
                      type="button"
                      onClick={() => setZoomOpen(false)}
                      aria-label="Close zoomed view"
                      className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF9EB] border border-[#102B21]/14 text-[#0D2C1F] cursor-pointer"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <div className="relative aspect-square w-full">
                      <SmartProductImage
                        src={activeImage}
                        alt={`${product.name} zoom view`}
                        productName={product.name}
                        family={product.family}
                        sizes="(max-width: 768px) 92vw, 720px"
                      />
                    </div>

                    {images.length > 1 && (
                      <div className="mt-3 flex items-center justify-between px-2">
                        <button
                          type="button"
                          onClick={() =>
                            setImageIndex((i) => (i - 1 + images.length) % images.length)
                          }
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#102B21]/14 px-4 text-[13px] font-semibold text-[#0D2C1F] cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          Prev
                        </button>
                        <span className="font-mono text-[12px] text-[#465D50]">
                          {safeImageIndex + 1} / {images.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setImageIndex((i) => (i + 1) % images.length)
                          }
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#102B21]/14 px-4 text-[13px] font-semibold text-[#0D2C1F] cursor-pointer"
                        >
                          Next
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
