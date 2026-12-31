"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { featureFlags } from "@/config/features";
import {
  getEffectivePriceInPaise,
  getVariantById,
} from "@/lib/catalogue/catalogue-helpers";
import {
  calculateSubtotalInPaise,
  formatPriceInPaise,
} from "@/lib/formatting/currency";
import { previewPaymentProvider } from "@/lib/payments/payment-provider";
import { useAuthStore } from "@/stores/auth-store";
import { useBasketStore } from "@/stores/basket-store";
import { useHydrated } from "@/hooks/useHydrated";
import type { BasketItem } from "@/types/catalogue";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const hydrated = useHydrated();

  const basketItems = useBasketStore((s) => s.items);
  const user = useAuthStore((s) => s.user);
  const loginDemo = useAuthStore((s) => s.loginDemo);

  const [previewEmail, setPreviewEmail] = useState("");
  const [previewState, setPreviewState] = useState<
    "idle" | "preview_confirmed"
  >("idle");
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);

  const buyNowVariantId = searchParams.get("buyNow");
  const buyNowQty = Math.max(
    1,
    Math.min(99, Number(searchParams.get("qty") ?? "1") || 1)
  );

  // Express Buy Now preserves existing basket without overwriting it
  const checkoutItems: BasketItem[] = useMemo(() => {
    if (buyNowVariantId) {
      const found = getVariantById(buyNowVariantId);
      if (found) {
        return [
          {
            productId: found.product.id,
            productSlug: found.product.slug,
            productName: found.product.name,
            category: found.product.category,
            variantId: found.variant.id,
            variantLabel: found.variant.label,
            sku: found.variant.sku,
            platform: found.variant.platform,
            licenceType: found.variant.licenceType,
            deliveryFormat: found.variant.deliveryFormat,
            thumbnail: found.variant.thumbnail,
            unitPriceInPaise: getEffectivePriceInPaise(found.variant),
            quantity: buyNowQty,
          },
        ];
      }
    }
    return hydrated ? basketItems : [];
  }, [buyNowVariantId, buyNowQty, hydrated, basketItems]);

  const subtotal = calculateSubtotalInPaise(checkoutItems);
  const validation = previewPaymentProvider.validateBasketForPreview(checkoutItems);

  const handleDemoCheckoutPreview = async () => {
    const result = await previewPaymentProvider.initiatePayment({
      items: checkoutItems.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
      })),
      customerEmail: user?.email ?? previewEmail,
      customerName: user?.name ?? "Demo Preview",
    });
    setPaymentMessage(result.message);
    if (featureFlags.demoMode && checkoutItems.length > 0) {
      setPreviewState("preview_confirmed");
    }
  };

  return (
    <div className="dg-container pt-6 pb-20">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#227351] hover:text-[#0D2C1F]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to basket
        </Link>
        {buyNowVariantId && (
          <span className="rounded-full bg-[#DDE9DF] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#0D2C1F]">
            Express Buy Now preview · Saved basket preserved
          </span>
        )}
      </div>

      <header className="border-b border-[#102B21]/10 pb-6">
        <span className="mono-eyebrow">Checkout preview</span>
        <h1 className="section-heading mt-1.5 text-[#0D2C1F]">
          Checkout &amp; order preview
        </h1>
        <p className="mt-2 max-w-[640px] text-[15px] text-[#465D50]">
          Review your selected editions, customer preview profile, and delivery
          format before payment gateway integration goes live.
        </p>
      </header>

      {!hydrated ? (
        <div className="py-16 text-[15px] text-[#465D50]">
          Loading checkout preview...
        </div>
      ) : checkoutItems.length === 0 ? (
        <div className="mt-10 rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-12 text-center">
          <h2 className="font-serif text-[26px] text-[#0D2C1F]">
            Nothing queued for checkout
          </h2>
          <p className="mx-auto mt-2 max-w-[420px] text-[15px] text-[#465D50]">
            Add a software edition to your basket or click Buy Now on any
            product page to preview checkout.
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
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Customer Preview, Delivery Format & Payment Notice */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Account / Demo Session */}
            <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/92 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="mono-eyebrow">01 · Customer contact preview</span>
                {user && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DDE9DF] px-3 py-0.5 font-mono text-[10.5px] uppercase text-[#0D2C1F]">
                    <UserCheck className="h-3.5 w-3.5 text-[#227351]" aria-hidden="true" />
                    Demo session active
                  </span>
                )}
              </div>

              {user ? (
                <div className="mt-4 rounded-[16px] bg-[#F7F0DF]/75 p-4 text-[14px]">
                  <p className="font-bold text-[#0D2C1F]">{user.name}</p>
                  <p className="text-[#465D50]">{user.email}</p>
                  <p className="mt-1 font-mono text-[11px] text-[#536358]">
                    Demo account preview — no physical address or sensitive data collected.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-[14px] text-[#465D50]">
                    Sign into the demo account to attach a preview contact, or
                    enter a placeholder label below (do not enter real passwords
                    or sensitive personal info).
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/login?returnTo=${encodeURIComponent(
                        buyNowVariantId
                          ? `/checkout?buyNow=${buyNowVariantId}&qty=${buyNowQty}`
                          : "/checkout"
                      )}`}
                      className="inline-flex min-h-[42px] items-center rounded-full bg-[#0D2C1F] px-5 text-[13.5px] font-semibold text-[#FFF9EB] hover:bg-[#164230]"
                    >
                      Go to Demo Login
                    </Link>
                    <button
                      type="button"
                      onClick={() => loginDemo()}
                      className="inline-flex min-h-[42px] items-center rounded-full border border-[#102B21]/16 bg-[#FFFFFF] px-4 text-[13.5px] font-semibold text-[#0D2C1F] hover:border-[#227351] cursor-pointer"
                    >
                      One-click Demo Sign In
                    </button>
                  </div>
                  <input
                    type="email"
                    value={previewEmail}
                    onChange={(e) => setPreviewEmail(e.target.value)}
                    placeholder="Optional demo preview email (e.g. demo@example.com)"
                    aria-label="Demo preview email"
                    className="min-h-[44px] w-full rounded-[14px] border border-[#102B21]/14 bg-[#FFFFFF] px-4 text-[14px] text-[#102B21] placeholder:text-[#536358] focus:border-[#227351] focus:outline-none"
                  />
                </div>
              )}
            </section>

            {/* Step 2: Delivery Format Summary (No physical address requested) */}
            <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/92 p-6">
              <span className="mono-eyebrow">02 · Delivery format overview</span>
              <ul className="mt-4 space-y-2.5 text-[14px]">
                {checkoutItems.map((item) => (
                  <li
                    key={item.variantId}
                    className="flex items-start justify-between gap-3 rounded-[14px] bg-[#F7F0DF]/65 px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0D2C1F]">
                        {item.productName} ({item.variantLabel})
                      </p>
                      <p className="text-[12.5px] text-[#465D50]">
                        Format: {item.deliveryFormat} · Licence: {item.licenceType}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] uppercase text-[#536358]">
                      Qty {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12.5px] text-[#536358]">
                Physical shipping or electronic dispatch collection will be
                configured once commercial operations and policy workflows go live.
              </p>
            </section>

            {/* Step 3: Payment Section — Disabled & Transparent */}
            <section className="rounded-[24px] border border-[#227351]/24 bg-[#DDE9DF]/45 p-6">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-[#227351]" aria-hidden="true" />
                <h2 className="font-serif text-[24px] text-[#0D2C1F]">
                  Payment status
                </h2>
              </div>

              <div className="mt-3 flex items-start gap-3 rounded-[16px] bg-[#FFFCF5] border border-[#102B21]/10 p-4">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#227351]"
                  aria-hidden="true"
                />
                <div className="text-[14px] leading-[1.55] text-[#102B21]">
                  <p className="font-bold">Online payments are not enabled yet.</p>
                  <p className="mt-1 text-[#465D50]">
                    No card fields are displayed, no money is charged, and no
                    licence keys are issued in this preview. Server-side INR
                    pricing verification and payment gateway hooks are prepared
                    in <code className="font-mono text-[12px]">payment-provider.ts</code>.
                  </p>
                </div>
              </div>

              {paymentMessage && (
                <div
                  role="status"
                  className="mt-4 rounded-[16px] bg-[#0D2C1F] p-4 text-[14px] text-[#FFF9EB]"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#97CFB8]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold">
                        Demo Checkout Preview Recorded (Local Only)
                      </p>
                      <p className="mt-1 text-[13px] text-[#FFF9EB]/80">
                        {paymentMessage}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!featureFlags.demoMode || !validation.canPreview}
                  onClick={handleDemoCheckoutPreview}
                  className="btn-accent min-h-[48px] inline-flex items-center gap-2 rounded-full px-6 text-[14.5px] font-semibold cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {previewState === "preview_confirmed"
                    ? "Demo checkout preview verified"
                    : "Run demo checkout preview"}
                </button>

                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="min-h-[48px] inline-flex items-center rounded-full border border-[#102B21]/14 bg-[#FFFCF5]/60 px-5 text-[14px] font-semibold text-[#536358] cursor-not-allowed"
                >
                  Live order placement disabled
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-28 rounded-[26px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 shadow-[0_8px_28px_rgba(13,44,31,0.05)]">
              <h2 className="font-serif text-[24px] text-[#0D2C1F]">
                Basket summary
              </h2>

              <div className="mt-4 divide-y divide-[#102B21]/8">
                {checkoutItems.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex items-center gap-3 py-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[12px] bg-[#FFFFFF] border border-[#102B21]/8">
                      <SmartProductImage
                        src={item.thumbnail}
                        alt={item.productName}
                        productName={item.productName}
                        family={item.licenceType}
                        sizes="56px"
                        compactFallback
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold text-[#0D2C1F]">
                        {item.productName}
                      </p>
                      <p className="truncate text-[12px] text-[#465D50]">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-[14px] font-bold text-[#102B21]">
                      {item.unitPriceInPaise !== null
                        ? formatPriceInPaise(
                            item.unitPriceInPaise * item.quantity
                          )
                        : "Pending"}
                    </p>
                  </div>
                ))}
              </div>

              <dl className="mt-4 space-y-2.5 border-t border-[#102B21]/10 pt-4 text-[14.5px]">
                <div className="flex justify-between">
                  <dt className="text-[#465D50]">Subtotal</dt>
                  <dd className="font-semibold text-[#0D2C1F]">
                    {subtotal !== null
                      ? formatPriceInPaise(subtotal)
                      : "Pending pricing"}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#102B21]/10 pt-3 text-[17px]">
                  <dt className="font-bold text-[#0D2C1F]">Preview total</dt>
                  <dd className="font-bold text-[#0D2C1F]">
                    {subtotal !== null
                      ? formatPriceInPaise(subtotal)
                      : "Pending pricing"}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="dg-container py-16">Loading checkout preview...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
