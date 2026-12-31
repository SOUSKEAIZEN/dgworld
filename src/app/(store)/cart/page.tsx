"use client";

import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Undo2,
} from "lucide-react";
import { featureFlags } from "@/config/features";
import {
  calculateSubtotalInPaise,
  formatPriceInPaise,
} from "@/lib/formatting/currency";
import { useBasketStore } from "@/stores/basket-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/useHydrated";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

export default function CartPage() {
  const hydrated = useHydrated();
  const items = useBasketStore((s) => s.items);
  const lastRemoved = useBasketStore((s) => s.lastRemoved);
  const updateQuantity = useBasketStore((s) => s.updateQuantity);
  const removeItem = useBasketStore((s) => s.removeItem);
  const undoRemove = useBasketStore((s) => s.undoRemove);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const wishlistHas = useWishlistStore((s) => s.hasVariant);

  const subtotal = calculateSubtotalInPaise(items);

  return (
    <div className="dg-container pt-6 pb-20">
      <header className="border-b border-[#102B21]/10 pb-6">
        <span className="mono-eyebrow">Order review</span>
        <h1 className="section-heading mt-1.5 text-[#0D2C1F]">
          Shopping basket
        </h1>
      </header>

      {hydrated && lastRemoved && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[#DDE9DF] border border-[#227351]/20 px-5 py-3.5 text-[14px] text-[#0D2C1F]">
          <span>
            Removed <strong>{lastRemoved.item.productName}</strong> (
            {lastRemoved.item.variantLabel}) from your basket.
          </span>
          <button
            type="button"
            onClick={undoRemove}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0D2C1F] px-4 py-1.5 text-[13px] font-semibold text-[#FFF9EB] hover:bg-[#164230] cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Undo removal
          </button>
        </div>
      )}

      {!hydrated ? (
        <div className="py-16 text-[15px] text-[#465D50]">
          Loading basket...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DDE9DF] text-[#227351]">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-[26px] text-[#0D2C1F]">
            Your shopping basket is empty
          </h2>
          <p className="mx-auto mt-2 max-w-[440px] text-[15px] text-[#465D50]">
            Add Windows, Microsoft Office, Microsoft 365, or Windows Server
            editions to preview quantities and pricing here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="btn-accent inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
            >
              Explore software
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex min-h-[46px] items-center rounded-full border border-[#102B21]/16 bg-[#FFFFFF] px-6 text-[14px] font-semibold text-[#0D2C1F]"
            >
              Check wishlist
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-col sm:flex-row gap-4 rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/92 p-4 sm:p-5"
              >
                <Link
                  href={`/product/${item.productSlug}?variant=${item.variantId}`}
                  className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[16px] bg-[#FFFFFF] border border-[#102B21]/8"
                >
                  <SmartProductImage
                    src={item.thumbnail}
                    alt={item.productName}
                    productName={item.productName}
                    family={item.licenceType}
                    sizes="112px"
                    compactFallback
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#227351]">
                        {item.licenceType} · {item.deliveryFormat}
                      </span>
                      <Link
                        href={`/product/${item.productSlug}?variant=${item.variantId}`}
                        className="mt-0.5 block font-sans text-[18px] font-bold text-[#0D2C1F] hover:text-[#227351]"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-[13.5px] text-[#465D50]">
                        {item.variantLabel} · {item.platform} · SKU: {item.sku}
                      </p>
                    </div>
                    <p className="font-sans text-[18px] font-bold text-[#102B21]">
                      {item.unitPriceInPaise !== null
                        ? formatPriceInPaise(
                            item.unitPriceInPaise * item.quantity
                          )
                        : "Price coming soon"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#102B21]/8 pt-3">
                    <div className="inline-flex items-center rounded-full border border-[#102B21]/14 bg-[#FFF9EB]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${item.productName}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[28px] text-center font-mono text-[13px] font-medium text-[#0D2C1F]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity + 1)
                        }
                        aria-label={`Increase quantity of ${item.productName}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (!wishlistHas(item.variantId)) {
                            toggleWishlist({
                              productId: item.productId,
                              productSlug: item.productSlug,
                              variantId: item.variantId,
                            });
                          }
                          removeItem(item.variantId);
                        }}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#227351] hover:text-[#0D2C1F] cursor-pointer"
                      >
                        <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                        Move to wishlist
                      </button>

                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#536358] hover:text-[#0D2C1F] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-[26px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 shadow-[0_8px_28px_rgba(13,44,31,0.05)]">
              <h2 className="font-serif text-[24px] text-[#0D2C1F]">
                Summary
              </h2>

              <dl className="mt-4 space-y-3 border-b border-[#102B21]/10 pb-4 text-[14.5px]">
                <div className="flex justify-between">
                  <dt className="text-[#465D50]">Items</dt>
                  <dd className="font-semibold text-[#0D2C1F]">
                    {items.reduce((s, i) => s + i.quantity, 0)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#465D50]">Subtotal</dt>
                  <dd className="font-bold text-[#0D2C1F]">
                    {subtotal !== null
                      ? formatPriceInPaise(subtotal)
                      : "Pending commercial pricing"}
                  </dd>
                </div>
              </dl>

              {featureFlags.demoPricing && (
                <p className="mt-3 font-mono text-[11px] leading-[1.5] text-[#536358]">
                  Illustrative demo INR pricing shown. Taxes, commercial pricing,
                  and payment fees are not calculated in demo preview.
                </p>
              )}

              <Link
                href="/checkout"
                className="btn-accent mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold"
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/shop"
                className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#102B21]/14 text-[14px] font-semibold text-[#0D2C1F] hover:border-[#227351]"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
