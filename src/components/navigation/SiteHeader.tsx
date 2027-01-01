"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from "motion/react";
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
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { BrandMark } from "@/components/ui/BrandMark";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

const HEADER_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 30,
  mass: 0.8,
};

function resolveActiveNavHref(pathname: string): string | null {
  if (pathname === "/") return "/";
  if (
    pathname === "/category/windows" ||
    pathname.startsWith("/category/windows/") ||
    (pathname.startsWith("/product/windows-") &&
      !pathname.startsWith("/product/windows-server"))
  ) {
    return "/category/windows";
  }
  if (
    pathname === "/category/office" ||
    pathname.startsWith("/category/office/") ||
    pathname.startsWith("/product/office-")
  ) {
    return "/category/office";
  }
  if (
    pathname === "/category/windows-server" ||
    pathname.startsWith("/category/windows-server/") ||
    pathname.startsWith("/product/windows-server")
  ) {
    return "/category/windows-server";
  }
  if (pathname === "/support" || pathname.startsWith("/support/")) {
    return "/support";
  }
  if (
    pathname === "/shop" ||
    pathname.startsWith("/shop/") ||
    pathname.startsWith("/category/microsoft-365") ||
    pathname.startsWith("/category/visio-project") ||
    pathname.startsWith("/product/microsoft-365") ||
    pathname.startsWith("/product/visio") ||
    pathname.startsWith("/search")
  ) {
    return "/shop";
  }
  return null;
}

export function SiteHeader() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [megaOpenForPath, setMegaOpenForPath] = useState<string | null>(null);
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>("windows");

  const megaOpen = megaOpenForPath === pathname;
  const mobileOpen = mobileOpenForPath === pathname;

  useBodyScrollLock(mobileOpen);

  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const totalBasketQty = useBasketStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const openDrawer = useBasketStore((s) => s.openDrawer);
  const closeDrawer = useBasketStore((s) => s.closeDrawer);
  const basketPulseKey = useBasketStore((s) => s.basketPulseKey);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const userName = useAuthStore((s) => s.user?.name ?? null);
  const openSearch = useSearchStore((s) => s.openSearch);
  const closeSearch = useSearchStore((s) => s.closeSearch);

  useEffect(() => {
    let rafId = 0;
    let last = window.scrollY > 24;
    const syncInitial = requestAnimationFrame(() => setScrolled(last));
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 24;
        if (next !== last) {
          last = next;
          setScrolled(next);
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(syncInitial);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const closeMegaMenu = () => {
    clearHoverTimer();
    setMegaOpenForPath(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearHoverTimer();
        setMegaOpenForPath(null);
        setMobileOpenForPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearHoverTimer();
    };
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        clearHoverTimer();
        setMegaOpenForPath(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [megaOpen]);

  const openMegaMenu = () => {
    clearHoverTimer();
    closeDrawer();
    closeSearch();
    setMegaOpenForPath(pathname);
  };

  const scheduleMegaOpen = () => {
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(openMegaMenu, 110);
  };

  const scheduleMegaClose = () => {
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => setMegaOpenForPath(null), 170);
  };

  const activeNavHref = resolveActiveNavHref(pathname);
  const pillTargetHref = hoveredHref ?? (megaOpen ? "/shop" : activeNavHref);

  const handleOpenSearch = () => {
    setMegaOpenForPath(null);
    setMobileOpenForPath(null);
    closeDrawer();
    openSearch();
  };

  const handleOpenBasket = () => {
    setMegaOpenForPath(null);
    setMobileOpenForPath(null);
    closeSearch();
    openDrawer();
  };

  return (
    <>
      {/* Separate subtle backdrop behind open Mega Menu and header */}
      {hydrated &&
        megaOpen &&
        createPortal(
          <div
            aria-hidden="true"
            onClick={() => setMegaOpenForPath(null)}
            className="hidden lg:block fixed inset-0 z-[90] bg-[#0D2C1F]/14 backdrop-blur-[4px]"
          />,
          document.body
        )}

      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-[100] transition-all duration-300 ${
          scrolled ? "pt-2 sm:pt-2.5" : "pt-3 sm:pt-4"
        }`}
      >
        <div className="dg-container">
          <div
            onMouseLeave={scheduleMegaClose}
            className="relative mx-auto w-full"
          >
            <nav
              aria-label="Primary navigation"
              className={`relative flex items-center justify-between gap-3 rounded-full px-3.5 sm:px-6 transition-all duration-200 ${
                scrolled
                  ? "header-surface-scrolled h-[58px] sm:h-[62px]"
                  : "header-surface h-[62px] sm:h-[68px]"
              }`}
            >
              {/* Left: Mobile Menu + Brand Wordmark */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMegaOpenForPath(null);
                    closeDrawer();
                    closeSearch();
                    setMobileOpenForPath(pathname);
                  }}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileOpen}
                  className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 transition-colors cursor-pointer"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <BrandMark size="md" />
              </div>

              {/* Center: Desktop Nav Links with Shared Liquid-Glass Floating Pill */}
              <LayoutGroup id="header-floating-nav">
                <ul
                  onMouseLeave={() => setHoveredHref(null)}
                  onBlurCapture={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setHoveredHref(null);
                    }
                  }}
                  className="hidden lg:flex items-center gap-1"
                >
                  {PRIMARY_NAV_LINKS.map((item) => {
                    const active = activeNavHref === item.href;
                    const showPill = pillTargetHref === item.href;

                    const floatingPill = showPill ? (
                      <m.span
                        layoutId="header-floating-pill"
                        data-testid="header-floating-pill"
                        aria-hidden="true"
                        initial={false}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : HEADER_PILL_SPRING
                        }
                        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full bg-gradient-to-b from-[#97CFB8]/24 via-[#227351]/11 to-[#227351]/15 border border-[#227351]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.78),0_2px_8px_rgba(13,44,31,0.05)]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2.5 top-[1px] h-[1px] rounded-full bg-white/75"
                        />
                      </m.span>
                    ) : null;

                    if (item.hasMegaMenu) {
                      return (
                        <li
                          key={item.href}
                          onMouseEnter={() => {
                            setHoveredHref(item.href);
                            scheduleMegaOpen();
                          }}
                          onFocusCapture={() => setHoveredHref(item.href)}
                          className="relative"
                        >
                          <div className="flex items-center">
                            <Link
                              href={item.href}
                              onClick={() => {
                                setMegaOpenForPath(null);
                                setHoveredHref(null);
                              }}
                              className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] whitespace-nowrap transition-colors duration-150 ${
                                active
                                  ? "text-[#0D2C1F] font-semibold"
                                  : showPill
                                    ? "text-[#0D2C1F] font-medium"
                                    : "text-[#465D50] font-medium hover:text-[#102B21]"
                              }`}
                            >
                              {floatingPill}
                              <span className="relative z-10">{item.label}</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                megaOpen ? closeMegaMenu() : openMegaMenu()
                              }
                              aria-label="Toggle software categories menu"
                              aria-expanded={megaOpen}
                              aria-controls="all-software-mega-menu"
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
                      <li
                        key={item.href}
                        onMouseEnter={() => setHoveredHref(item.href)}
                        onFocusCapture={() => setHoveredHref(item.href)}
                      >
                        <Link
                          href={item.href}
                          onClick={() => {
                            setMegaOpenForPath(null);
                            setHoveredHref(null);
                          }}
                          className={`relative inline-flex items-center rounded-full px-3.5 py-2 text-[14px] whitespace-nowrap transition-colors duration-150 ${
                            active
                              ? "text-[#0D2C1F] font-semibold"
                              : showPill
                                ? "text-[#0D2C1F] font-medium"
                                : "text-[#465D50] font-medium hover:text-[#102B21]"
                          }`}
                        >
                          {floatingPill}
                          <span className="relative z-10">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </LayoutGroup>

              {/* Right: Search, Wishlist, Basket, Auth */}
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={handleOpenSearch}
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
                  onClick={() => setMegaOpenForPath(null)}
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

                <button
                  type="button"
                  onClick={handleOpenBasket}
                  data-basket-target="header"
                  aria-label={`Open shopping basket (${hydrated ? totalBasketQty : 0} items)`}
                  className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full text-[#102B21] hover:bg-[#102B21]/6 active:scale-95 transition-transform duration-150 cursor-pointer ${
                    basketPulseKey > 0 ? "scale-100" : ""
                  }`}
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
                </button>

                {hydrated && userName ? (
                  <Link
                    href="/account"
                    onClick={() => setMegaOpenForPath(null)}
                    className="hidden sm:inline-flex h-10 items-center gap-2 rounded-full bg-[#0D2C1F] px-4 text-[13px] font-semibold text-[#FFF9EB] hover:bg-[#164230] transition-colors"
                  >
                    <User className="h-3.5 w-3.5 text-[#97CFB8]" aria-hidden="true" />
                    <span className="max-w-[100px] truncate">{userName}</span>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMegaOpenForPath(null)}
                    className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0D2C1F] px-4 text-[13px] font-semibold text-[#FFF9EB] hover:bg-[#164230] transition-colors"
                  >
                    <span>Sign in</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#97CFB8]" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </nav>

            {/* Desktop Mega Menu Panel — 100% Opaque Warm Ivory */}
            <AnimatePresence>
              {megaOpen && (
                <m.div
                  onMouseEnter={scheduleMegaOpen}
                  onMouseLeave={scheduleMegaClose}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }
                  }
                  transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                  className="hidden lg:block absolute left-0 right-0 top-full pt-2.5 z-[120]"
                >
                  <div
                    id="all-software-mega-menu"
                    className="surface-opaque max-h-[calc(100dvh-108px)] overflow-y-auto rounded-[24px] p-5 xl:p-6"
                  >
                    <div className="grid grid-cols-12 gap-5 items-stretch">
                      <div className="col-span-8 grid grid-cols-2 gap-4">
                        {MEGA_MENU_CATEGORIES.map((group) => (
                          <div
                            key={group.slug}
                            className="rounded-[16px] bg-[#F7F0DF]/70 border border-[#102B21]/8 p-4"
                          >
                            <Link
                              href={group.href}
                              onClick={() => setMegaOpenForPath(null)}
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
                                className="h-4 w-4 text-[#227351] opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                                aria-hidden="true"
                              />
                            </Link>
                            <ul className="mt-2.5 space-y-1 border-t border-[#102B21]/8 pt-2">
                              {group.highlights.map((h) => (
                                <li key={h.href}>
                                  <Link
                                    href={h.href}
                                    onClick={() => setMegaOpenForPath(null)}
                                    className="block rounded-lg px-2 py-1 text-[13px] text-[#465D50] hover:bg-[#FFFDF6] hover:text-[#0D2C1F] transition-colors"
                                  >
                                    {h.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* Featured Product Card inside Mega Menu — Solid Distinct Cream */}
                      <div className="col-span-4 flex flex-col justify-between rounded-[20px] bg-[#F7F0DF] border border-[#102B21]/10 p-5">
                        <div>
                          <span className="mono-eyebrow">Featured Edition</span>
                          <h3 className="mt-1 font-serif text-[21px] font-medium leading-tight text-[#0D2C1F]">
                            Windows 11 Pro
                          </h3>
                          <p className="mt-1 text-[13px] text-[#465D50]">
                            Compare Retail Box (FPP), OEM DVD &amp; Digital editions.
                          </p>
                        </div>

                        <div className="relative my-2.5 h-32 w-full rounded-[14px] bg-[#FFFFFF] border border-[#102B21]/6">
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
                            onClick={() => setMegaOpenForPath(null)}
                            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold"
                          >
                            View edition
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <Link
                            href="/shop"
                            onClick={() => setMegaOpenForPath(null)}
                            className="text-[13px] font-semibold text-[#227351] hover:text-[#0D2C1F] transition-colors"
                          >
                            All software →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Opaque Navigation Drawer via Portal */}
      {hydrated &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <div
                className="fixed inset-0 z-[210] lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile menu"
              >
                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={() => setMobileOpenForPath(null)}
                  className="fixed inset-0 bg-[#071C14]/38 backdrop-blur-[5px]"
                />
                <m.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="fixed inset-y-0 left-0 flex w-full max-w-[360px] flex-col justify-between overflow-y-auto bg-[#FFFDF6] px-5 pt-5 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[20px_0_50px_rgba(13,44,31,0.18)]"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#102B21]/10 pb-4">
                      <BrandMark size="sm" />
                      <button
                        type="button"
                        onClick={() => setMobileOpenForPath(null)}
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
                          onClick={() => setMobileOpenForPath(null)}
                          className={`flex min-h-[44px] items-center justify-between rounded-[14px] px-3.5 text-[15px] font-semibold ${
                            activeNavHref === item.href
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
                              className="rounded-[14px] bg-[#F7F0DF]/65 border border-[#102B21]/8"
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
                                    onClick={() => setMobileOpenForPath(null)}
                                    className="block py-1.5 text-[13px] font-semibold text-[#227351]"
                                  >
                                    View all in {group.title} →
                                  </Link>
                                  {group.highlights.map((h) => (
                                    <Link
                                      key={h.href}
                                      href={h.href}
                                      onClick={() => setMobileOpenForPath(null)}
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
                      onClick={() => setMobileOpenForPath(null)}
                      className="flex min-h-[44px] items-center justify-between rounded-full bg-[#F7F0DF] border border-[#102B21]/12 px-4 text-[14px] font-medium text-[#102B21]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Heart className="h-4 w-4 text-[#227351]" aria-hidden="true" />
                        Wishlist
                      </span>
                      <span className="font-mono text-[12px] text-[#465D50]">
                        {hydrated ? wishlistCount : 0}
                      </span>
                    </Link>

                    {hydrated && userName ? (
                      <Link
                        href="/account"
                        onClick={() => setMobileOpenForPath(null)}
                        className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0D2C1F] px-4 text-[14px] font-semibold text-[#FFF9EB]"
                      >
                        <User className="h-4 w-4 text-[#97CFB8]" aria-hidden="true" />
                        My Account ({userName})
                      </Link>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/login"
                          onClick={() => setMobileOpenForPath(null)}
                          className="flex min-h-[46px] items-center justify-center rounded-full bg-[#0D2C1F] px-4 text-[14px] font-semibold text-[#FFF9EB]"
                        >
                          Sign in
                        </Link>
                        <Link
                          href="/signup"
                          onClick={() => setMobileOpenForPath(null)}
                          className="flex min-h-[46px] items-center justify-center rounded-full border border-[#102B21]/20 bg-[#F7F0DF] px-4 text-[14px] font-semibold text-[#0D2C1F]"
                        >
                          Sign up
                        </Link>
                      </div>
                    )}
                  </div>
                </m.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
