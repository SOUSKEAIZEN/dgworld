"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Package } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/hooks/useHydrated";

export default function AccountOrdersPage() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const orders = useAuthStore((s) => s.orders);

  if (!hydrated) {
    return (
      <div className="dg-container py-16 text-[15px] text-[#465D50]">
        Loading order history...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="dg-container py-14">
        <div className="mx-auto max-w-[560px] rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-8 text-center">
          <span className="mono-eyebrow">Protected demo route</span>
          <h1 className="mt-2 font-serif text-[30px] text-[#0D2C1F]">
            Sign in to view orders
          </h1>
          <p className="mt-2 text-[15px] text-[#465D50]">
            Please sign into the demo session to inspect your order history.
          </p>
          <Link
            href="/login?returnTo=/account/orders"
            className="btn-accent mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
          >
            Sign in (Demo)
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dg-container pt-6 pb-20">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#227351] hover:text-[#0D2C1F]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to account
      </Link>

      <header className="mt-4 border-b border-[#102B21]/10 pb-6">
        <span className="mono-eyebrow">Demo order history</span>
        <h1 className="section-heading mt-1.5 text-[#0D2C1F]">Your orders</h1>
      </header>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/90 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DDE9DF] text-[#227351]">
            <Package className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-[26px] text-[#0D2C1F]">
            No orders placed yet
          </h2>
          <p className="mx-auto mt-2 max-w-[440px] text-[15px] text-[#465D50]">
            Live orders and digital product keys are disabled in demo mode. Once
            server-side payment verification is connected, completed purchases
            will appear here.
          </p>
          <Link
            href="/shop"
            className="btn-accent mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
          >
            Browse software
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
