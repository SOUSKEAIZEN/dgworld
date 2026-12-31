"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WishlistItem } from "@/types/catalogue";

interface WishlistState {
  items: WishlistItem[];
  toggleItem: (item: Omit<WishlistItem, "addedAt">) => boolean;
  removeItem: (variantId: string) => void;
  hasVariant: (variantId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      toggleItem: (item) => {
        const exists = get().items.some((x) => x.variantId === item.variantId);
        if (exists) {
          set((state) => ({
            items: state.items.filter((x) => x.variantId !== item.variantId),
          }));
          return false;
        }
        set((state) => ({
          items: [
            ...state.items,
            { ...item, addedAt: new Date().toISOString() },
          ],
        }));
        return true;
      },

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((x) => x.variantId !== variantId),
        })),

      hasVariant: (variantId) =>
        get().items.some((x) => x.variantId === variantId),

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "dgworld-wishlist-v1",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
