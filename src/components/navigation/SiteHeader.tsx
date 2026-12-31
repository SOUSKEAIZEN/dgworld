"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { MEGA_MENU_CATEGORIES, PRIMARY_NAV_LINKS } from "@/data/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useBasketStore } from "@/stores/basket-store";
import { useSearchStore } from "@/stores/search-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useHydrated } from "@/hooks/useHydrated";
import { BrandMark } from "@/components/ui/BrandMark";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { EDITORIAL_EASE, SPRING_TACTILE } from "@/components/motion/MotionPrimitives";

export function SiteHeader() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpenForPath, setMegaOpenForPath] = useState<string | null>(null);
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>("windows");

  const megaOpen = megaOpenForPath === pathname;
  const mobileOpen = mobileOpenForPath === pathname;
  const setMegaOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setMegaOpenForPath((prev) => {
      const next = typeof val === "function" ? val(prev === pathname) : val;
      return next ? pathname : null;
    });
  };
  const setMobileOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setMobileOpenForPath((prev) => {
      const next = typeof val === "function" ? val(prev === pathname) : val;
      return next ? pathname : null;
    });
  };

  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const basketItems = useBasketStore((s) => s.items);
  const openDrawer = useBasketStore((s) => s.openDrawer);
  const basketPulseKey = useBasketStore((s) => s.basketPulseKey);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const user = useAuthStore((s) => s.user);
  const openSearch = useSearchStore((s) => s.openSearch);

  const totalBasketQty = useMemo(
    () => basketItems.reduce((sum, item) => sum + item.quantity, 0),
    [basketItems]
  );

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpenForPath(null);
        setMobileOpenForPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaOpenForPath(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [megaOpen]);

  const scheduleMegaOpen = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setMegaOpen(true), 110);
  };

  const scheduleMegaClose = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setMegaOpen(false), 180);
  };

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? "pt-2.5 sm:pt-3" : "pt-3.5 sm:pt-6"
        }`}
      >
        <div className="dg-container">
          <div
            onMouseLeave={scheduleMegaClose}
            className="relative mx-auto w-full"
          >
            <nav
              aria-label="Primary navigation"
              className={`relative flex items-center justify-between gap-3 rounded-full px-3.5 sm:px-6 transition-all duration-300 ${
                scrolled
                  ? "glass-surface-strong h-[58px] sm:h-[64px]"
                  : "glass-surface h-[62px] sm:h-[74px]"
              }`}
            >
              {/* Left: Mobile Menu + Brand Wordmark */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileOpen}
                  className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 transition-colors cursor-pointer"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <BrandMark size="md" />
              </div>

              {/* Center: Desktop Nav Links */}
              <ul className="hidden lg:flex items-center gap-1">
                {PRIMARY_NAV_LINKS.map((item) => {
                  const active = isNavActive(item.href);
                  if (item.hasMegaMenu) {
                    return (
                      <li
                        key={item.href}
                        onMouseEnter={scheduleMegaOpen}
                        className="relative"
                      >
                        <div className="flex items-center">
                          <Link
                            href={item.href}
                            className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                              active || megaOpen
                                ? "text-[#0D2C1F] font-semibold"
                                : "text-[#465D50] hover:text-[#102B21]"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId={
                                  prefersReducedMotion ? undefined : "header-active-pill"
                                }
                                transition={SPRING_TACTILE}
                                className="absolute inset-0 rounded-full bg-[#227351]/10 border border-[#227351]/15"
                              />
                            )}
                            <span className="relative z-10">{item.label}</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMegaOpen((o) => !o)}
                            aria-label="Toggle software categories menu"
                            aria-expanded={megaOpen}
                            className="inline-flex h-8 w-7 items-center justify-center rounded-full text-[#465D50] hover:text-[#102B21] hover:bg-[#102B21]/5 transition-colors cursor-pointer -ml-1"
                          >
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                megaOpen ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`relative inline-flex items-center rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                          active
                            ? "text-[#0D2C1F] font-semibold"
                            : "text-[#465D50] hover:text-[#102B21]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={
                              prefersReducedMotion ? undefined : "header-active-pill"
                            }
                            transition={SPRING_TACTILE}
                            className="absolute inset-0 rounded-full bg-[#227351]/10 border border-[#227351]/15"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Right: Search, Wishlist, Basket, Auth */}
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={openSearch}
                  aria-label="Search software catalogue (Command or Control K)"
                  className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full px-2.5 sm:px-3 text-[#102B21] hover:bg-[#102B21]/6 transition-colors cursor-pointer"
                >
                  <Search className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span className="hidden xl:inline font-mono text-[11px] tracking-[0.06em] text-[#536358] border border-[#102B21]/14 rounded-md px-1.5 py-0.5">
                    ⌘K
                  </span>
                </button>

                <Link
                  href="/wishlist"
                  aria-label={`Wishlist (${hydrated ? wishlistCount : 0} saved items)`}
                  className="relative hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 transition-colors"
                >
                  <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                  {hydrated && wishlistCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#227351] px-1 font-mono text-[10px] font-medium text-[#FFF9EB]">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <motion.button
                  key={`basket-btn-${basketPulseKey}`}
                  type="button"
                  onClick={openDrawer}
                  data-basket-target="header"
                  aria-label={`Open shopping basket (${hydrated ? totalBasketQty : 0} items)`}
                  initial={
                    !prefersReducedMotion && basketPulseKey > 0
                      ? { scale: 1.14 }
                      : false
                  }
                  animate={{ scale: 1 }}
                  transition={SPRING_TACTILE}
                  className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
                  {hydrated && totalBasketQty > 0 && (
                    <span
                      data-testid="header-basket-count"
                      className="absolute top-1.5 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#F27949] px-1 font-mono text-[10px] font-semibold text-[#0D2C1F]"
                    >
                      {totalBasketQty}
                    </span>
                  )}
                </motion.button>

                {hydrated && user ? (
                  <Link
                    href="/account"
                    className="hidden sm:inline-flex h-10 items-center gap-2 rounded-full bg-[#0D2C1F] px-4 text-[13px] font-semibold text-[#FFF9EB] hover:bg-[#164230] transition-colors"
                  >
                    <User className="h-3.5 w-3.5 text-[#97CFB8]" aria-hidden="true" />
                    <span className="max-w-[100px] truncate">{user.name}</span>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0D2C1F] px-4 text-[13px] font-semibold text-[#FFF9EB] hover:bg-[#164230] transition-colors"
                  >
                    <span>Sign in</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#97CFB8]" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </nav>

            {/* Desktop Mega Menu Panel */}
            <AnimatePresence>
              {megaOpen && (
                <motion.div
                  onMouseEnter={scheduleMegaOpen}
                  onMouseLeave={scheduleMegaClose}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 8, scale: 0.99 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                  }
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="hidden lg:block absolute left-0 right-0 top-full pt-3 z-50"
                >
                  <div className="glass-surface-strong rounded-[28px] p-6">
                    <div className="grid grid-cols-12 gap-6 items-stretch">
                      <div className="col-span-8 grid grid-cols-2 gap-5">
                        {MEGA_MENU_CATEGORIES.map((group) => (
                          <div
                            key={group.slug}
                            className="rounded-[18px] bg-[#FFFCF5]/75 border border-[#102B21]/8 p-4"
                          >
                            <Link
                              href={group.href}
                              className="group flex items-center justify-between"
                            >
                              <div>
                                <p className="font-sans text-[15px] font-bold text-[#0D2C1F] group-hover:text-[#227351] transition-colors">
                                  {group.title}
                                </p>
                                <p className="text-[12px] text-[#536358]">
                                  {group.subtitle}
                                </p>
                              </div>
                              <ArrowUpRight
                                className="h-4 w-4 text-[#227351] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                                aria-hidden="true"
                              />
                            </Link>
                            <ul className="mt-3 space-y-1.5 border-t border-[#102B21]/8 pt-2.5">
                              {group.highlights.map((h) => (
                                <li key={h.href}>
                                  <Link
                                    href={h.href}
                                    className="block rounded-lg px-2 py-1 text-[13px] text-[#465D50] hover:bg-[#DDE9DF]/55 hover:text-[#0D2C1F] transition-colors"
                                  >
                                    {h.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* Featured Product Card inside Mega Menu */}
                      <div className="col-span-4 flex flex-col justify-between rounded-[22px] bg-[#F7F0DF]/90 border border-[#102B21]/10 p-5">
                        <div>
                          <span className="mono-eyebrow">Featured Edition</span>
                          <h3 className="mt-1 font-serif text-[22px] font-medium leading-tight text-[#0D2C1F]">
                            Windows 11 Pro
                          </h3>
                          <p className="mt-1 text-[13px] text-[#465D50]">
                            Retail Box (FPP), OEM DVD &amp; Digital editions available to compare.
                          </p>
                        </div>

                        <div className="relative my-3 h-36 w-full">
                          <SmartProductImage
                            src="/images/featured/windows-11-pro.webp"
                            alt="Windows 11 Pro Retail Box"
                            productName="Windows 11 Pro"
                            family="Microsoft Windows"
                            sizes="240px"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#102B21]/10">
                          <Link
                            href="/product/windows-11-pro"
                            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold"
                          >
                            View edition
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <Link
                            href="/shop"
                            className="text-[13px] font-semibold text-[#227351] hover:text-[#0D2C1F] transition-colors"
                          >
                            All software →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0D2C1F]/35 backdrop-blur-xs"
            />
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
              animate={{ x: 0, opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
              className="glass-surface-strong fixed inset-y-0 left-0 flex w-full max-w-[360px] flex-col justify-between overflow-y-auto px-5 pt-5 pb-[calc(24px+env(safe-area-inset-bottom))]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#102B21]/10 pb-4">
                  <BrandMark size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/8 cursor-pointer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 space-y-1">
                  {PRIMARY_NAV_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex min-h-[44px] items-center justify-between rounded-[14px] px-3.5 text-[15px] font-semibold ${
                        isNavActive(item.href)
                          ? "bg-[#227351]/12 text-[#0D2C1F]"
                          : "text-[#102B21] hover:bg-[#102B21]/5"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#227351]" aria-hidden="true" />
                    </Link>
                  ))}
                </div>

                {/* Expandable Categories */}
                <div className="mt-6 border-t border-[#102B21]/10 pt-4">
                  <p className="px-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#536358]">
                    Categories
                  </p>
                  <div className="mt-2 space-y-2">
                    {MEGA_MENU_CATEGORIES.map((group) => {
                      const expanded = mobileExpandedCat === group.slug;
                      return (
                        <div
                          key={group.slug}
                          className="rounded-[14px] bg-[#FFFCF5]/70 border border-[#102B21]/8"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setMobileExpandedCat(expanded ? null : group.slug)
                            }
                            aria-expanded={expanded}
                            className="flex w-full min-h-[44px] items-center justify-between px-3.5 text-left text-[14px] font-semibold text-[#0D2C1F] cursor-pointer"
                          >
                            <span>{group.title}</span>
                            <ChevronDown
                              className={`h-4 w-4 text-[#465D50] transition-transform ${
                                expanded ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {expanded && (
                            <div className="border-t border-[#102B21]/8 px-3.5 py-2 space-y-1">
                              <Link
                                href={group.href}
                                className="block py-1.5 text-[13px] font-semibold text-[#227351]"
                              >
                                View all in {group.title} →
                              </Link>
                              {group.highlights.map((h) => (
                                <Link
                                  key={h.href}
                                  href={h.href}
                                  className="block py-1.5 text-[13px] text-[#465D50]"
                                >
                                  {h.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-[#102B21]/10 pt-4">
                <Link
                  href="/wishlist"
                  className="flex min-h-[44px] items-center justify-between rounded-full bg-[#FFFCF5] border border-[#102B21]/12 px-4 text-[14px] font-medium text-[#102B21]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#227351]" aria-hidden="true" />
                    Wishlist
                  </span>
                  <span className="font-mono text-[12px] text-[#465D50]">
                    {hydrated ? wishlistCount : 0}
                  </span>
                </Link>

                {hydrated && user ? (
                  <Link
                    href="/account"
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0D2C1F] px-4 text-[14px] font-semibold text-[#FFF9EB]"
                  >
                    <User className="h-4 w-4 text-[#97CFB8]" aria-hidden="true" />
                    My Account ({user.name})
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      className="flex min-h-[46px] items-center justify-center rounded-full bg-[#0D2C1F] px-4 text-[14px] font-semibold text-[#FFF9EB]"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/signup"
                      className="flex min-h-[46px] items-center justify-center rounded-full border border-[#102B21]/20 bg-[#FFFCF5] px-4 text-[14px] font-semibold text-[#0D2C1F]"
                    >
                      Sign up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
