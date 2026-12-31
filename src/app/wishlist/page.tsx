"use client";

import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import {
  getEffectivePriceInPaise,
  getVariantById,
  isVariantPurchasable,
} from "@/lib/catalogue/catalogue-helpers";
import { formatPriceInPaise } from "@/lib/formatting/currency";
import { useBasketStore } from "@/stores/basket-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/useHydrated";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const wishlistItems = useWishlistStore((s) => s.items);
  const removeWishlist = useWishlistStore((s) => s.removeItem);
  const addItem = useBasketStore((s) => s.addItem);

  const resolved = hydrated
    ? wishlistItems
        .map((entry) => {
          const found = getVariantById(entry.variantId);
          return found ? { entry, ...found } : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
    : [];

  return (
    <div className="dg-container pt-6 pb-20">
      <header className="border-b border-[#102B21]/10 pb-6">
        <span className="mono-eyebrow">Saved items</span>
        <div className="mt-1.5 flex items-baseline gap-3">
          <h1 className="section-heading text-[#0D2C1F]">Your wishlist</h1>
          <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-[#536358]">
            {resolved.length} saved
          </span>
        </div>
      </header>

      {!hydrated ? (
        <div className="py-16 text-[15px] text-[#465D50]">Loading saved items...</div>
      ) : resolved.length === 0 ? (
        <div className="mt-10 rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DDE9DF] text-[#227351]">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-[26px] text-[#0D2C1F]">
            No software saved yet
          </h2>
          <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#465D50]">
            Tap the heart icon on any edition while browsing to bookmark it here
            for easy comparison.
          </p>
          <Link
            href="/shop"
            className="btn-accent mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
          >
            Browse software
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resolved.map(({ product, variant }) => {
            const price = getEffectivePriceInPaise(variant);
            const canBuy = isVariantPurchasable(variant);
            return (
              <div
                key={variant.id}
                className="product-card-surface flex flex-col justify-between rounded-[22px] p-4"
              >
                <div>
                  <Link
                    href={`/product/${product.slug}?variant=${variant.id}`}
                    className="relative block aspect-square w-full overflow-hidden rounded-[16px] bg-[#FFFFFF] border border-[#102B21]/6"
                  >
                    <SmartProductImage
                      src={variant.thumbnail}
                      alt={product.name}
                      productName={product.name}
                      family={product.family}
                      edition={variant.label}
                    />
                  </Link>

                  <span className="mt-3.5 block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#227351]">
                    {product.family}
                  </span>
                  <Link
                    href={`/product/${product.slug}?variant=${variant.id}`}
                    className="mt-1 block font-sans text-[17px] font-bold text-[#0D2C1F] hover:text-[#227351]"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-0.5 text-[13px] text-[#465D50]">
                    {variant.label} · {variant.platform}
                  </p>
                  <p className="mt-2 font-sans text-[18px] font-bold text-[#102B21]">
                    {formatPriceInPaise(price)}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#102B21]/8 pt-3">
                  {canBuy ? (
                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          productId: product.id,
                          productSlug: product.slug,
                          productName: product.name,
                          category: product.category,
                          variantId: variant.id,
                          variantLabel: variant.label,
                          sku: variant.sku,
                          platform: variant.platform,
                          licenceType: variant.licenceType,
                          deliveryFormat: variant.deliveryFormat,
                          thumbnail: variant.thumbnail,
                          unitPriceInPaise: price,
                        });
                        removeWishlist(variant.id);
                      }}
                      className="btn-accent flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-semibold cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      Move to basket
                    </button>
                  ) : (
                    <Link
                      href={`/product/${product.slug}?variant=${variant.id}`}
                      className="flex-1 min-h-[42px] inline-flex items-center justify-center rounded-full border border-[#102B21]/14 bg-[#F7F0DF] px-4 text-[13.5px] font-semibold text-[#0D2C1F]"
                    >
                      View details
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => removeWishlist(variant.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#102B21]/14 bg-[#FFFCF5] text-[#465D50] hover:border-[#227351] hover:text-[#0D2C1F] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
