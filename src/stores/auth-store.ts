"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { demoAuthProvider } from "@/lib/auth/auth-service";
import type { DemoOrderPreview, DemoUser } from "@/types/catalogue";

interface AuthState {
  user: DemoUser | null;
  pendingSignupNotice: string | null;
  orders: DemoOrderPreview[];
  loginDemo: (params?: { name?: string; email?: string }) => Promise<DemoUser>;
  signupDemo: (params: { name: string; email: string }) => Promise<void>;
  clearSignupNotice: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      pendingSignupNotice: null,
      orders: [],

      loginDemo: async (params) => {
        const demoUser = await demoAuthProvider.signInDemo(params);
        set({ user: demoUser, pendingSignupNotice: null });
        return demoUser;
      },

      signupDemo: async (params) => {
        const res = await demoAuthProvider.registerDemoAccount(params);
        set({
          pendingSignupNotice: `Demo profile created for ${res.email}. Sign in below to enter the demo session.`,
        });
      },

      clearSignupNotice: () => set({ pendingSignupNotice: null }),

      logout: async () => {
        await demoAuthProvider.signOut();
        set({ user: null });
      },
    }),
    {
      name: "dgworld-auth-v1",
      partialize: (state) => ({
        user: state.user,
        orders: state.orders,
      }),
    }
  )
);
