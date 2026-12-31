"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Heart, ShoppingBag, X } from "lucide-react";
import {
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
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

interface ProductQuickViewDialogProps {
  product: Product;
  initialVariant: ProductVariant;
  open: boolean;
  onClose: () => void;
}

export function ProductQuickViewDialog({
  product,
  initialVariant,
  open,
  onClose,
}: ProductQuickViewDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? initialVariant;
  const imageBoxRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(open);

  const addItem = useBasketStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const wishlistHas = useWishlistStore((s) => s.hasVariant);

  const handleClose = () => {
    setSelectedVariantId(null);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedVariantId(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!hydrated) return null;

  const effectivePrice = getEffectivePriceInPaise(selectedVariant);
  const canBuy = isVariantPurchasable(selectedVariant);
  const isSaved = wishlistHas(selectedVariant.id);

  const handleAdd = () => {
    if (!canBuy) return;
    const rect = imageBoxRef.current?.getBoundingClientRect() ?? null;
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
      1,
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
    handleClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-[200] bg-[#071C14]/38 backdrop-blur-[6px]"
          />

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: 10 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98, y: 6 }
            }
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="surface-opaque relative z-[220] max-h-[90dvh] w-full max-w-[820px] overflow-y-auto rounded-[28px] p-5 sm:p-8"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F0DF] text-[#102B21] hover:bg-[#ECE3CE] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div
                ref={imageBoxRef}
                className="md:col-span-5 relative aspect-square overflow-hidden rounded-[20px] bg-[#FFFFFF] border border-[#102B21]/10"
              >
                <SmartProductImage
                  src={selectedVariant.thumbnail}
                  alt={`${product.name} — ${selectedVariant.label}`}
                  productName={product.name}
                  family={product.family}
                  edition={selectedVariant.label}
                  sizes="(max-width: 768px) 85vw, 320px"
                />
              </div>

              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <span className="mono-eyebrow">{product.family}</span>
                  <h2 className="mt-1 font-serif text-[28px] leading-[1.12] tracking-[-0.03em] text-[#0D2C1F]">
                    {product.name}
                  </h2>

                  <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                    <span className="font-sans text-[22px] font-bold text-[#102B21]">
                      {formatPriceInPaise(effectivePrice)}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#536358]">
                      SKU: {selectedVariant.sku}
                    </span>
                  </div>

                  <p className="mt-3 text-[14px] leading-[1.6] text-[#465D50]">
                    {product.shortDescription}
                  </p>

                  {product.variants.length > 1 && (
                    <div className="mt-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358] mb-2">
                        Edition / format ({product.variants.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {product.variants.map((v) => {
                          const active = v.id === selectedVariant.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setSelectedVariantId(v.id)}
                              className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? "bg-[#F27949] text-[#0D2C1F] shadow-xs"
                                  : "bg-[#F7F0DF] border border-[#102B21]/14 text-[#102B21] hover:border-[#227351]"
                              }`}
                            >
                              {v.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-[14px] bg-[#F7F0DF] p-3 text-[12px]">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[#536358]">
                        Platform
                      </span>
                      <span className="font-semibold text-[#102B21]">
                        {selectedVariant.platform}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[#536358]">
                        Delivery
                      </span>
                      <span className="font-semibold text-[#102B21]">
                        {selectedVariant.deliveryFormat}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={handleAdd}
                    className="btn-accent flex-1 min-w-[170px] min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    {canBuy ? "Add to basket" : "Unavailable for demo"}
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
                    aria-label={
                      isSaved ? "Remove from wishlist" : "Save to wishlist"
                    }
                    className={`inline-flex h-[46px] w-[46px] items-center justify-center rounded-full border transition-colors cursor-pointer ${
                      isSaved
                        ? "border-[#227351] bg-[#DDE9DF] text-[#0D2C1F]"
                        : "border-[#102B21]/15 bg-[#F7F0DF] text-[#102B21] hover:border-[#227351]"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isSaved ? "fill-[#227351] text-[#227351]" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  <Link
                    href={`/product/${product.slug}?variant=${selectedVariant.id}`}
                    onClick={handleClose}
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#102B21]/16 bg-[#F7F0DF] px-4 text-[13px] font-semibold text-[#0D2C1F] hover:border-[#227351]"
                  >
                    Full details
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
