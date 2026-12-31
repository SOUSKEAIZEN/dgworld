"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BasketItem } from "@/types/catalogue";

export interface FlyingThumbnailEvent {
  id: string;
  imageSrc: string | null;
  productName: string;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  targetX: number;
  targetY: number;
}

export interface ToastNotice {
  id: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

interface RemovedRecord {
  item: BasketItem;
  index: number;
}

interface BasketState {
  items: BasketItem[];
  drawerOpen: boolean;
  hasDrawerOpened: boolean;
  hasFeedbackShown: boolean;
  lastRemoved: RemovedRecord | null;
  flyingEvents: FlyingThumbnailEvent[];
  toasts: ToastNotice[];
  basketPulseKey: number;
  addItem: (
    item: Omit<BasketItem, "quantity">,
    quantity?: number,
    options?: {
      openDrawer?: boolean;
      flightRect?: { left: number; top: number; width: number; height: number } | null;
    }
  ) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  undoRemove: () => void;
  clearLastRemoved: () => void;
  clearBasket: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  dismissFlightEvent: (id: string) => void;
  pushToast: (toast: Omit<ToastNotice, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useBasketStore = create<BasketState>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,
      hasDrawerOpened: false,
      hasFeedbackShown: false,
      lastRemoved: null,
      flyingEvents: [],
      toasts: [],
      basketPulseKey: 0,

      addItem: (item, quantity = 1, options) => {
        const qty = Math.max(1, Math.min(99, Math.round(quantity)));
        set((state) => {
          const idx = state.items.findIndex(
            (x) => x.variantId === item.variantId
          );
          const nextItems =
            idx >= 0
              ? state.items.map((x, i) =>
                  i === idx
                    ? { ...x, quantity: Math.min(99, x.quantity + qty) }
                    : x
                )
              : [...state.items, { ...item, quantity: qty }];

          const flightId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const targetEl =
            typeof document !== "undefined"
              ? document.querySelector<HTMLElement>('[data-basket-target="header"]')
              : null;
          const targetRect = targetEl?.getBoundingClientRect() ?? null;
          const nextFlights =
            options?.flightRect && targetRect
              ? [
                  ...state.flyingEvents,
                  {
                    id: flightId,
                    imageSrc: item.thumbnail,
                    productName: item.productName,
                    startX: options.flightRect.left,
                    startY: options.flightRect.top,
                    startWidth: options.flightRect.width,
                    startHeight: options.flightRect.height,
                    targetX:
                      targetRect.left +
                      targetRect.width / 2 -
                      options.flightRect.width / 2,
                    targetY:
                      targetRect.top +
                      targetRect.height / 2 -
                      options.flightRect.height / 2,
                  },
                ]
              : state.flyingEvents;

          const toastId = `toast-${flightId}`;
          const nextToasts = [
            ...state.toasts.slice(-2),
            {
              id: toastId,
              title: "Added to your basket",
              subtitle: `${item.productName} · ${item.variantLabel}`,
              ctaLabel: "View basket →",
              ctaHref: "/cart",
            },
          ];

          return {
            items: nextItems,
            drawerOpen: options?.openDrawer ?? state.drawerOpen,
            hasDrawerOpened: options?.openDrawer ? true : state.hasDrawerOpened,
            hasFeedbackShown: true,
            flyingEvents: nextFlights,
            toasts: nextToasts,
            basketPulseKey: state.basketPulseKey + 1,
          };
        });
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId);
          return;
        }
        const safeQty = Math.min(99, Math.round(quantity));
        set((state) => ({
          items: state.items.map((item) =>
            item.variantId === variantId ? { ...item, quantity: safeQty } : item
          ),
        }));
      },

      removeItem: (variantId) => {
        set((state) => {
          const index = state.items.findIndex((i) => i.variantId === variantId);
          if (index < 0) return state;
          const removed = state.items[index]!;
          const nextItems = state.items.filter((i) => i.variantId !== variantId);
          return {
            items: nextItems,
            lastRemoved: { item: removed, index },
          };
        });
      },

      undoRemove: () => {
        set((state) => {
          if (!state.lastRemoved) return state;
          const { item, index } = state.lastRemoved;
          if (state.items.some((x) => x.variantId === item.variantId)) {
            return { lastRemoved: null };
          }
          const copy = [...state.items];
          copy.splice(Math.min(index, copy.length), 0, item);
          return {
            items: copy,
            lastRemoved: null,
            basketPulseKey: state.basketPulseKey + 1,
          };
        });
      },

      clearLastRemoved: () => set({ lastRemoved: null }),
      clearBasket: () => set({ items: [], lastRemoved: null }),
      openDrawer: () => set({ drawerOpen: true, hasDrawerOpened: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      dismissFlightEvent: (id) =>
        set((state) => ({
          flyingEvents: state.flyingEvents.filter((e) => e.id !== id),
        })),
      pushToast: (toast) =>
        set((state) => ({
          toasts: [
            ...state.toasts.slice(-2),
            {
              ...toast,
              id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),
      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
    }),
    {
      name: "dgworld-basket-v1",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
