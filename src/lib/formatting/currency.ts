import { siteConfig } from "@/config/site";

const inrFormatter = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
});

const inrDetailedFormatter = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format an integer paise amount into Indian Rupees (e.g. 749900 -> ₹7,499).
 */
export function formatPriceInPaise(
  paise: number | null | undefined,
  options?: { includeDecimals?: boolean; fallback?: string }
): string {
  if (typeof paise !== "number" || !Number.isFinite(paise) || paise <= 0) {
    return options?.fallback ?? "Price coming soon";
  }

  const rupees = paise / 100;
  if (options?.includeDecimals || paise % 100 !== 0) {
    return inrDetailedFormatter.format(rupees);
  }
  return inrFormatter.format(rupees);
}

/**
 * Calculate integer subtotal in paise across basket line items.
 * Returns null if any line item lacks a confirmed/demo price so no misleading
 * partial total is ever presented as complete.
 */
export function calculateSubtotalInPaise(
  items: Array<{ unitPriceInPaise: number | null; quantity: number }>
): number | null {
  if (items.length === 0) return 0;
  let total = 0;
  for (const item of items) {
    if (typeof item.unitPriceInPaise !== "number" || item.unitPriceInPaise <= 0) {
      return null;
    }
    total += item.unitPriceInPaise * item.quantity;
  }
  return total;
}
