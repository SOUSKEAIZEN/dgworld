export const featureFlags = {
  /**
   * Explicit demo mode enables sample demo login and demo checkout preview.
   * Defaults to true when NEXT_PUBLIC_DEMO_MODE is unset or "true".
   */
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",

  /**
   * Explicit demo pricing enables clearly labelled sample INR prices for local
   * development and checkout flow testing. Set NEXT_PUBLIC_DEMO_PRICING="false"
   * to display "Price coming soon" for unpriced commercial items.
   */
  demoPricing: process.env.NEXT_PUBLIC_DEMO_PRICING !== "false",

  /**
   * Keep search engine indexing disabled until commercial pricing, policies,
   * and live payments are finalized by the store owner.
   */
  indexingEnabled: process.env.NEXT_PUBLIC_INDEXING_ENABLED === "true",

  /**
   * Live payment processing is disabled until a payment gateway (e.g. Razorpay / Stripe)
   * is integrated and verified server-side.
   */
  paymentsEnabled: process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true",
} as const;
