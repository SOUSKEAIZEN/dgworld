"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Undo2, X } from "lucide-react";
import { featureFlags } from "@/config/features";
import {
  calculateSubtotalInPaise,
  formatPriceInPaise,
} from "@/lib/formatting/currency";
import { useBasketStore } from "@/stores/basket-store";
import { useHydrated } from "@/hooks/useHydrated";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

export function MiniBasketDrawer() {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const items = useBasketStore((s) => s.items);
  const drawerOpen = useBasketStore((s) => s.drawerOpen);
  const lastRemoved = useBasketStore((s) => s.lastRemoved);
  const closeDrawer = useBasketStore((s) => s.closeDrawer);
  const updateQuantity = useBasketStore((s) => s.updateQuantity);
  const removeItem = useBasketStore((s) => s.removeItem);
  const undoRemove = useBasketStore((s) => s.undoRemove);

  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useBodyScrollLock(drawerOpen);

  useEffect(() => {
    if (drawerOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const t = setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 40);
      return () => clearTimeout(t);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
    }
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  if (!hydrated) return null;

  const subtotal = calculateSubtotalInPaise(items);
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return createPortal(
    <AnimatePresence>
      {/* Layer 1: Independent Blurred Backdrop */}
      {drawerOpen && (
        <motion.div
          key="basket-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={closeDrawer}
          aria-hidden="true"
          className="fixed inset-0 z-[200] bg-[#071C14]/38 backdrop-blur-[6px]"
        />
      )}

      {/* Layer 2: 100% Opaque Solid Cream Basket Panel */}
      {drawerOpen && (
        <motion.aside
          key="basket-panel"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping basket"
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { x: "100%" }
          }
          animate={{ x: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { x: "100%" }
          }
          transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
          className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:top-0 sm:right-0 z-[210] flex h-[88dvh] sm:h-[100dvh] w-full sm:w-[min(460px,100vw)] flex-col rounded-t-[26px] sm:rounded-l-[26px] sm:rounded-tr-none bg-[#FFFDF6] opacity-100 border-t sm:border-t-0 sm:border-l border-[#0D2C1F]/10 shadow-[-20px_0_56px_rgba(13,44,31,0.18)]"
        >
            {/* Opaque Basket Header */}
            <div className="flex items-center justify-between border-b border-[#102B21]/10 bg-[#FFFDF6] px-6 py-5 rounded-t-[26px] sm:rounded-tl-[26px] sm:rounded-tr-none">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#227351]" aria-hidden="true" />
                <h2 className="font-serif text-[22px] font-medium text-[#0D2C1F]">
                  Your basket
                </h2>
                <span className="rounded-full bg-[#DDE9DF] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0D2C1F]">
                  {totalCount}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close basket drawer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/8 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Undo Banner */}
            {lastRemoved && (
              <div className="mx-5 mt-4 flex items-center justify-between gap-2 rounded-[14px] bg-[#DDE9DF] px-4 py-2.5 text-[13px] text-[#0D2C1F]">
                <span className="truncate">
                  Removed {lastRemoved.item.productName}
                </span>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#227351] hover:text-[#0D2C1F] cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Undo
                </button>
              </div>
            )}

            {/* Scrollable Basket Content */}
            <div className="flex-1 overflow-y-auto bg-[#FFFDF6] px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DDE9DF] text-[#227351]">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-[24px] text-[#0D2C1F]">
                    Your basket is empty
                  </h3>
                  <p className="mt-2 max-w-[270px] text-[14.5px] leading-[1.55] text-[#465D50]">
                    Explore our software collection and add the editions you
                    need.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="btn-accent mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
                  >
                    Explore software
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-3.5 rounded-[18px] bg-[#F7F0DF]/70 border border-[#102B21]/10 p-3.5"
                  >
                    <Link
                      href={`/product/${item.productSlug}?variant=${item.variantId}`}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] bg-[#FFFFFF] border border-[#102B21]/8"
                    >
                      <SmartProductImage
                        src={item.thumbnail}
                        alt={item.productName}
                        productName={item.productName}
                        family={item.licenceType}
                        sizes="80px"
                        compactFallback
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.productSlug}?variant=${item.variantId}`}
                          onClick={closeDrawer}
                          className="truncate font-sans text-[14.5px] font-bold text-[#0D2C1F] hover:text-[#227351]"
                        >
                          {item.productName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Remove ${item.productName} (${item.variantLabel})`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#536358] hover:bg-[#102B21]/8 hover:text-[#0D2C1F] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="truncate font-mono text-[11px] uppercase tracking-[0.06em] text-[#465D50]">
                        {item.variantLabel}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#102B21]/14 bg-[#FFFDF6]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity for ${item.productName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/8 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[26px] text-center font-mono text-[12px] font-medium text-[#0D2C1F]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            aria-label={`Increase quantity for ${item.productName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/8 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="text-[14.5px] font-bold text-[#102B21]">
                          {item.unitPriceInPaise !== null
                            ? formatPriceInPaise(
                                item.unitPriceInPaise * item.quantity
                              )
                            : "Price coming soon"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Opaque Basket Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#102B21]/10 bg-[#F7F0DF]/70 px-6 pt-4 pb-[calc(20px+env(safe-area-inset-bottom))] space-y-3 sm:rounded-bl-[26px]">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[14px] font-medium text-[#465D50]">
                      Subtotal
                    </span>
                    {featureFlags.demoPricing && (
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#536358]">
                        Illustrative demo INR pricing
                      </p>
                    )}
                  </div>
                  <span className="font-sans text-[19px] font-bold text-[#0D2C1F]">
                    {subtotal !== null
                      ? formatPriceInPaise(subtotal)
                      : "Pending commercial pricing"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="flex min-h-[44px] items-center justify-center rounded-full border border-[#102B21]/18 bg-[#FFFDF6] px-4 text-[14px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
                  >
                    View basket
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="btn-accent flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-semibold"
                  >
                    Checkout
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  className="w-full py-1 text-center text-[13px] font-medium text-[#465D50] hover:text-[#0D2C1F] cursor-pointer"
                >
                  Continue shopping
                </button>
              </div>
            )}
        </motion.aside>
      )}
    </AnimatePresence>,
    document.body
  );
}
