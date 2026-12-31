"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useBasketStore } from "@/stores/basket-store";
import { useSearchStore } from "@/stores/search-store";

const LazySearchOverlay = dynamic(
  () => import("@/components/search/SearchOverlay").then((m) => m.SearchOverlay),
  { ssr: false }
);
const LazyMiniBasketDrawer = dynamic(
  () => import("@/components/basket/MiniBasketDrawer").then((m) => m.MiniBasketDrawer),
  { ssr: false }
);
const LazyBasketFlightLayer = dynamic(
  () => import("@/components/basket/BasketFlightLayer").then((m) => m.BasketFlightLayer),
  { ssr: false }
);
const LazyToastStack = dynamic(
  () => import("@/components/basket/ToastStack").then((m) => m.ToastStack),
  { ssr: false }
);

export function GlobalOverlays() {
  const searchOpen = useSearchStore((s) => s.open);
  const hasSearchOpened = useSearchStore((s) => s.hasOpened);
  const openSearch = useSearchStore((s) => s.openSearch);
  const closeSearch = useSearchStore((s) => s.closeSearch);

  const drawerOpen = useBasketStore((s) => s.drawerOpen);
  const hasDrawerOpened = useBasketStore((s) => s.hasDrawerOpened);
  const hasFeedbackShown = useBasketStore((s) => s.hasFeedbackShown);
  const closeDrawer = useBasketStore((s) => s.closeDrawer);
  const hasFlight = useBasketStore((s) => s.flyingEvents.length > 0);
  const hasToast = useBasketStore((s) => s.toasts.length > 0);

  // Global Cmd/Ctrl+K search shortcut (single listener for the whole app)
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchOpen) {
          closeSearch();
        } else {
          closeDrawer();
          openSearch();
        }
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [searchOpen, openSearch, closeSearch, closeDrawer]);

  // Pause global ambient CSS animations whenever the tab becomes inactive
  useEffect(() => {
    const syncVisibility = () => {
      document.documentElement.dataset.tabHidden = document.hidden
        ? "true"
        : "false";
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  return (
    <>
      {(hasSearchOpened || searchOpen) && <LazySearchOverlay />}
      {(hasDrawerOpened || drawerOpen) && <LazyMiniBasketDrawer />}
      {(hasFeedbackShown || hasFlight) && <LazyBasketFlightLayer />}
      {(hasFeedbackShown || hasToast) && <LazyToastStack />}
    </>
  );
}
