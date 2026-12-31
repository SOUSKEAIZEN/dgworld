import { featureFlags } from "@/config/features";
import type { DemoUser } from "@/types/catalogue";

/**
 * AuthProvider interface abstraction.
 *
 * Replace `demoAuthProvider` with a real provider (e.g. NextAuth, Clerk, Supabase Auth,
 * or custom HTTP-only session API) prior to launch without modifying UI pages.
 *
 * Integration Checklist for Production Auth:
 * 1. Authenticate users via server-side endpoint / OAuth / passkey.
 * 2. Issue HttpOnly, Secure, SameSite session cookies.
 * 3. Enforce authorization on /api/orders and /account server components.
 * 4. Remove one-click demo login and set NEXT_PUBLIC_DEMO_MODE=false.
 */
export interface AuthService {
  isDemoMode: boolean;
  signInDemo: (params?: { name?: string; email?: string }) => Promise<DemoUser>;
  registerDemoAccount: (params: {
    name: string;
    email: string;
  }) => Promise<{ status: "registered_demo"; email: string }>;
  signOut: () => Promise<void>;
}

export const demoAuthProvider: AuthService = {
  isDemoMode: featureFlags.demoMode,

  async signInDemo(params) {
    const cleanName = params?.name?.trim() || "Demo Customer";
    const cleanEmail = params?.email?.trim() || "demo@dgworld.example";
    return {
      id: "demo-user-01",
      name: cleanName,
      email: cleanEmail,
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
  },

  async registerDemoAccount(params) {
    // Passwords are intentionally never persisted or transmitted in demo mode.
    return {
      status: "registered_demo",
      email: params.email.trim() || "demo@dgworld.example",
    };
  },

  async signOut() {
    return;
  },
};
