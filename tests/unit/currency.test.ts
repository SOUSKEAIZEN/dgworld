import { describe, expect, it } from "vitest";
import {
  calculateSubtotalInPaise,
  formatPriceInPaise,
} from "@/lib/formatting/currency";

describe("INR integer paise formatting & totals", () => {
  it("formats paise accurately using en-IN INR conventions", () => {
    expect(formatPriceInPaise(1199900)).toBe("₹11,999");
    expect(formatPriceInPaise(249900)).toBe("₹2,499");
    expect(formatPriceInPaise(2499900)).toBe("₹24,999");
    expect(formatPriceInPaise(null)).toBe("Price coming soon");
    expect(formatPriceInPaise(0)).toBe("Price coming soon");
  });

  it("computes exact integer subtotal in paise without floating-point drift", () => {
    const subtotal = calculateSubtotalInPaise([
      { unitPriceInPaise: 299900, quantity: 2 },
      { unitPriceInPaise: 1499900, quantity: 1 },
    ]);
    expect(subtotal).toBe(2099700);
  });

  it("returns null subtotal if any basket item lacks pricing", () => {
    const subtotal = calculateSubtotalInPaise([
      { unitPriceInPaise: 299900, quantity: 1 },
      { unitPriceInPaise: null, quantity: 1 },
    ]);
    expect(subtotal).toBeNull();
  });
});
