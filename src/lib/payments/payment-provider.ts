import { featureFlags } from "@/config/features";
import type { BasketItem } from "@/types/catalogue";

export interface CheckoutInitRequest {
  items: Array<{ variantId: string; quantity: number }>;
  customerEmail: string;
  customerName: string;
}

export interface CheckoutInitResult {
  enabled: boolean;
  status: "payments_disabled" | "ready";
  message: string;
  serverCalculatedSubtotalInPaise?: number;
  providerOrderId?: string;
}

/**
 * PaymentProvider abstraction for DG World checkout.
 *
 * Future Production Integration Points:
 * - Server-side pricing lookup: NEVER accept unit prices from the client basket;
 *   compute totals on the server strictly from verified catalogue SKU prices.
 * - Order creation: Persist a pending order record in the database before opening checkout.
 * - Payment creation: Call Razorpay / Stripe server SDK using private API secrets.
 * - Payment verification: Verify gateway cryptographic signature via webhook/callback.
 * - Digital delivery: Release verified fulfilment tokens only after confirmed capture.
 */
export interface PaymentProvider {
  readonly id: string;
  readonly isEnabled: boolean;
  initiatePayment: (req: CheckoutInitRequest) => Promise<CheckoutInitResult>;
  validateBasketForPreview: (items: BasketItem[]) => {
    canPreview: boolean;
    warnings: string[];
  };
}

export const previewPaymentProvider: PaymentProvider = {
  id: "dgw-preview-disabled",
  isEnabled: featureFlags.paymentsEnabled,

  async initiatePayment() {
    return {
      enabled: false,
      status: "payments_disabled",
      message:
        "Online payments are not enabled yet. Live transactions and key issuance require gateway integration.",
    };
  },

  validateBasketForPreview(items) {
    const warnings: string[] = [];
    if (items.length === 0) {
      warnings.push("Your basket is currently empty.");
    }
    if (items.some((item) => item.unitPriceInPaise === null)) {
      warnings.push(
        "One or more selected variants are awaiting verified pricing."
      );
    }
    return {
      canPreview: items.length > 0,
      warnings,
    };
  },
};
