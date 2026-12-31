"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SearchState {
  open: boolean;
  hasOpened: boolean;
  recentQueries: string[];
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
  recordQuery: (q: string) => void;
  clearHistory: () => void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      open: false,
      hasOpened: false,
      recentQueries: [],
      openSearch: () => set({ open: true, hasOpened: true }),
      closeSearch: () => set({ open: false }),
      toggleSearch: () =>
        set((state) => ({ open: !state.open, hasOpened: true })),
      recordQuery: (q) => {
        const clean = q.trim();
        if (!clean) return;
        set((state) => {
          const deduped = state.recentQueries.filter(
            (item) => item.toLowerCase() !== clean.toLowerCase()
          );
          return { recentQueries: [clean, ...deduped].slice(0, 6) };
        });
      },
      clearHistory: () => set({ recentQueries: [] }),
    }),
    {
      name: "dgworld-search-v1",
      partialize: (state) => ({ recentQueries: state.recentQueries }),
    }
  )
);
