"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, X } from "lucide-react";
import { useBasketStore } from "@/stores/basket-store";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

export function ToastStack() {
  const prefersReducedMotion = useReducedMotion();
  const toasts = useBasketStore((s) => s.toasts);
  const drawerOpen = useBasketStore((s) => s.drawerOpen);
  const dismissToast = useBasketStore((s) => s.dismissToast);
  const openDrawer = useBasketStore((s) => s.openDrawer);

  useEffect(() => {
    if (toasts.length === 0) return;
    const latest = toasts[toasts.length - 1]!;
    const timer = setTimeout(() => {
      dismissToast(latest.id);
    }, 4200);
    return () => clearTimeout(timer);
  }, [toasts, dismissToast]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-[300] flex w-full max-w-[360px] flex-col gap-2.5 pl-4"
    >
      <AnimatePresence>
        {!drawerOpen &&
          toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.96 }
            }
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="surface-opaque pointer-events-auto rounded-[20px] p-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#227351]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-bold text-[#0D2C1F]">
                  {toast.title}
                </p>
                {toast.subtitle && (
                  <p className="mt-0.5 truncate text-[13px] text-[#465D50]">
                    {toast.subtitle}
                  </p>
                )}
                {toast.ctaHref && (
                  <div className="mt-2 flex items-center gap-3">
                    <Link
                      href={toast.ctaHref}
                      onClick={() => dismissToast(toast.id)}
                      className="text-[13px] font-semibold text-[#227351] hover:text-[#0D2C1F] underline underline-offset-2"
                    >
                      {toast.ctaLabel ?? "View basket →"}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        dismissToast(toast.id);
                        openDrawer();
                      }}
                      className="text-[12px] font-medium text-[#465D50] hover:text-[#0D2C1F] cursor-pointer"
                    >
                      Open mini basket
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#465D50] hover:bg-[#102B21]/8 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
