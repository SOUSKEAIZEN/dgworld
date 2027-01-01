"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import {
  getDefaultVariant,
  getEffectivePriceInPaise,
  isVariantPurchasable,
} from "@/lib/catalogue/product-utils";
import { formatPriceInPaise } from "@/lib/formatting/currency";
import { useBasketStore } from "@/stores/basket-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/useHydrated";
import type { Product, ProductVariant } from "@/types/catalogue";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

const LazyQuickViewDialog = dynamic(
  () =>
    import("./ProductQuickViewDialog").then((m) => m.ProductQuickViewDialog),
  { ssr: false }
);

interface ProductCardProps {
  product: Product;
  variant?: ProductVariant;
  priorityImage?: boolean;
}

export function ProductCard({
  product,
  variant,
  priorityImage = false,
}: ProductCardProps) {
  const hydrated = useHydrated();
  const activeVariant = variant ?? getDefaultVariant(product);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [quickViewLoaded, setQuickViewLoaded] = useState(false);

  const imageContainerRef = useRef<HTMLDivElement>(null);
  const addItem = useBasketStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isSaved = useWishlistStore((s) =>
    hydrated ? s.items.some((i) => i.variantId === activeVariant.id) : false
  );
  const price = getEffectivePriceInPaise(activeVariant);
  const canBuy = isVariantPurchasable(activeVariant);
  const productHref = `/product/${product.slug}?variant=${activeVariant.id}`;

  const handleAddToBasket = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canBuy) return;
    const rect = imageContainerRef.current?.getBoundingClientRect() ?? null;
    addItem(
      {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        category: product.category,
        variantId: activeVariant.id,
        variantLabel: activeVariant.label,
        sku: activeVariant.sku,
        platform: activeVariant.platform,
        licenceType: activeVariant.licenceType,
        deliveryFormat: activeVariant.deliveryFormat,
        thumbnail: activeVariant.thumbnail,
        unitPriceInPaise: price,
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
  };

  const handleWishlist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      productId: product.id,
      productSlug: product.slug,
      variantId: activeVariant.id,
    });
  };

  const handleQuickView = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewLoaded(true);
    setQuickViewOpen(true);
  };

  return (
    <>
      <article className="product-card-surface group relative flex h-full flex-col rounded-[22px] p-3.5 sm:p-4">
        {/* Image Container + Floating Card Controls */}
        <div
          ref={imageContainerRef}
          className="relative aspect-square w-full overflow-hidden rounded-[16px] bg-[#FFFFFF] border border-[#102B21]/6"
        >
          <Link
            href={productHref}
            prefetch={false}
            aria-label={`View ${product.name}`}
            className="block h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          >
            <SmartProductImage
              src={activeVariant.thumbnail}
              alt={`${product.name} — ${activeVariant.label}`}
              productName={product.name}
              family={product.family}
              edition={activeVariant.label}
              priority={priorityImage}
              compactFallback
            />
          </Link>

          {/* Top-right Action Buttons (Wishlist + Quick View, accessible on touch & desktop) */}
          <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`Quick view ${product.name}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFCF5]/92 border border-[#102B21]/12 text-[#102B21] shadow-xs hover:bg-[#FFFFFF] hover:border-[#227351] sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200 cursor-pointer"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-label={
                isSaved
                  ? `Remove ${product.name} from wishlist`
                  : `Add ${product.name} to wishlist`
              }
              aria-pressed={isSaved}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition-all duration-150 active:scale-[0.88] cursor-pointer ${
                isSaved
                  ? "border-[#227351] bg-[#DDE9DF] text-[#0D2C1F]"
                  : "border-[#102B21]/12 bg-[#FFFCF5]/92 text-[#102B21] hover:border-[#227351]"
              }`}
            >
              <Heart
                className={`h-4 w-4 transition-transform ${
                  isSaved ? "fill-[#227351] text-[#227351]" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Metadata & Title */}
        <div className="mt-3.5 flex flex-1 flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#227351]">
                {product.family}
              </span>
              {product.variants.length > 1 && (
                <span className="shrink-0 font-mono text-[10px] tracking-[0.04em] text-[#536358]">
                  {product.variants.length} options
                </span>
              )}
            </div>

            <Link href={productHref} prefetch={false} className="mt-1 block">
              <h3 className="font-sans text-[16px] sm:text-[17px] font-bold leading-[1.3] text-[#0D2C1F] group-hover:text-[#227351] transition-colors line-clamp-2 min-h-[2.6em]">
                {product.name}
              </h3>
            </Link>

            <p className="mt-1 text-[12.5px] text-[#465D50] line-clamp-1">
              {activeVariant.label} · {activeVariant.platform}
            </p>
          </div>

          {/* Price + Interactive CTA Row aligned across grid */}
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#102B21]/8 pt-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-sans text-[16px] sm:text-[18px] font-bold text-[#102B21]">
                {formatPriceInPaise(price)}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#536358]">
                {activeVariant.licenceType}
              </span>
            </div>

            {canBuy ? (
              <button
                type="button"
                onClick={handleAddToBasket}
                className="btn-accent flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-semibold cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Add to basket
              </button>
            ) : (
              <Link
                href={productHref}
                prefetch={false}
                className="flex min-h-[42px] w-full items-center justify-center rounded-full border border-[#102B21]/15 bg-[#F7F0DF] px-4 text-[13.5px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
              >
                Select options
              </Link>
            )}
          </div>
        </div>
      </article>

      {quickViewLoaded && (
        <LazyQuickViewDialog
          product={product}
          initialVariant={activeVariant}
          open={quickViewOpen}
          onClose={() => setQuickViewOpen(false)}
        />
      )}
    </>
  );
}
