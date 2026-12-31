"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  HelpCircle,
  LogOut,
  Package,
  ShieldAlert,
  ShoppingBag,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useBasketStore } from "@/stores/basket-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/useHydrated";

export default function AccountPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const orders = useAuthStore((s) => s.orders);
  const basketQty = useBasketStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );
  const wishlistCount = useWishlistStore((s) => s.items.length);

  if (!hydrated) {
    return (
      <div className="dg-container py-16 text-[15px] text-[#465D50]">
        Loading account dashboard...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="dg-container py-14">
        <div className="mx-auto max-w-[560px] rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-8 sm:p-10 text-center">
          <span className="mono-eyebrow">Protected demo route</span>
          <h1 className="mt-2 font-serif text-[32px] text-[#0D2C1F]">
            Sign in to access your account
          </h1>
          <p className="mt-2.5 text-[15px] text-[#465D50]">
            Account overview and order history require an active demo session.
            Your basket and wishlist remain preserved when signing in.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login?returnTo=/account"
              className="btn-accent inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14.5px] font-semibold"
            >
              Sign in (Demo)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex min-h-[46px] items-center rounded-full border border-[#102B21]/16 bg-[#FFFFFF] px-5 text-[14px] font-semibold text-[#0D2C1F]"
            >
              Explore software
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dg-container pt-6 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#102B21]/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDE9DF] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#0D2C1F]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#227351]" aria-hidden="true" />
            Demo customer account
          </span>
          <h1 className="section-heading mt-2 text-[#0D2C1F]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-[15px] text-[#465D50]">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#102B21]/16 bg-[#FFFCF5] px-5 text-[14px] font-semibold text-[#0D2C1F] hover:border-[#227351] cursor-pointer"
        >
          <LogOut className="h-4 w-4 text-[#227351]" aria-hidden="true" />
          Sign out
        </button>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/cart"
          className="product-card-surface rounded-[22px] p-5 flex flex-col justify-between"
        >
          <ShoppingBag className="h-6 w-6 text-[#227351]" aria-hidden="true" />
          <div className="mt-4">
            <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
              Shopping basket
            </p>
            <p className="mt-1 text-[13.5px] text-[#465D50]">
              {basketQty} {basketQty === 1 ? "item" : "items"} saved
            </p>
          </div>
        </Link>

        <Link
          href="/wishlist"
          className="product-card-surface rounded-[22px] p-5 flex flex-col justify-between"
        >
          <Heart className="h-6 w-6 text-[#227351]" aria-hidden="true" />
          <div className="mt-4">
            <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
              Wishlist
            </p>
            <p className="mt-1 text-[13.5px] text-[#465D50]">
              {wishlistCount} {wishlistCount === 1 ? "edition" : "editions"} bookmarked
            </p>
          </div>
        </Link>

        <Link
          href="/account/orders"
          className="product-card-surface rounded-[22px] p-5 flex flex-col justify-between"
        >
          <Package className="h-6 w-6 text-[#227351]" aria-hidden="true" />
          <div className="mt-4">
            <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
              Order history
            </p>
            <p className="mt-1 text-[13.5px] text-[#465D50]">
              {orders.length} recorded orders
            </p>
          </div>
        </Link>

        <Link
          href="/support"
          className="product-card-surface rounded-[22px] p-5 flex flex-col justify-between"
        >
          <HelpCircle className="h-6 w-6 text-[#227351]" aria-hidden="true" />
          <div className="mt-4">
            <p className="font-sans text-[18px] font-bold text-[#0D2C1F]">
              Support hub
            </p>
            <p className="mt-1 text-[13.5px] text-[#465D50]">
              Licensing &amp; format guidance
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
