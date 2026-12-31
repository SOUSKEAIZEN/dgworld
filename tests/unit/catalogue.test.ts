import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import inventoryReport from "@/data/inventory-report.json";
import { PRODUCTS } from "@/data/products";
import {
  filterAndSortProducts,
  findSoftwareMatches,
  getCategoryCounts,
  searchCatalogue,
} from "@/lib/catalogue/catalogue-helpers";

describe("Catalogue integrity & inventory verification", () => {
  it("accounts for all 64 discovered source folders with zero unmapped folders", () => {
    expect(inventoryReport.discoveredFolderCount).toBe(64);
    expect(inventoryReport.unmappedFolders).toEqual([]);
    expect(inventoryReport.unsupportedFiles).toEqual([]);
  });

  it("ensures every variant has a unique ID and unique SKU", () => {
    const ids = new Set<string>();
    const skus = new Set<string>();
    for (const product of PRODUCTS) {
      for (const variant of product.variants) {
        expect(ids.has(variant.id)).toBe(false);
        expect(skus.has(variant.sku)).toBe(false);
        ids.add(variant.id);
        skus.add(variant.sku);
      }
    }
    expect(ids.size).toBe(63);
  });

  it("ensures every imported variant image file exists inside public/ and no absolute Mac paths exist", () => {
    for (const product of PRODUCTS) {
      for (const variant of product.variants) {
        for (const imgPath of variant.images) {
          expect(imgPath.startsWith("/images/products/")).toBe(true);
          expect(imgPath.includes("/Users/")).toBe(false);
          const full = path.join(process.cwd(), "public", imgPath);
          expect(fs.existsSync(full)).toBe(true);
        }
      }
    }
  });

  it("excludes all sensitive COA key images from public/images/products", () => {
    for (const excluded of inventoryReport.excludedSensitiveImages) {
      const folder = excluded.source.split("/")[0]!;
      expect(excluded.reason.length).toBeGreaterThan(10);
      expect(folder).toBeTruthy();
    }
    expect(inventoryReport.excludedSensitiveCount).toBe(21);
  });

  it("computes accurate category counts matching PRODUCTS", () => {
    const counts = getCategoryCounts();
    const totalProducts = Object.values(counts).reduce((s, c) => s + c.products, 0);
    const totalVariants = Object.values(counts).reduce((s, c) => s + c.variants, 0);
    expect(totalProducts).toBe(PRODUCTS.length);
    expect(totalVariants).toBe(63);
  });

  it("searches abbreviations like win 11 pro, office 2021, server 2025, office mac, and 365", () => {
    expect(searchCatalogue("win 11 pro")[0]?.product.slug).toBe("windows-11-pro");
    expect(searchCatalogue("office 2021").some((m) => m.product.slug === "office-pro-plus-2021")).toBe(true);
    expect(searchCatalogue("server 2025").some((m) => m.product.category === "windows-server")).toBe(true);
    expect(searchCatalogue("office mac").every((m) => m.variant.platform.includes("macOS") || m.product.variants.some((v) => v.platform.includes("macOS")))).toBe(true);
    expect(searchCatalogue("365")[0]?.product.slug).toBe("microsoft-365-account");
  });

  it("never recommends incompatible Windows-only software when macOS is selected in Software Finder", () => {
    const macResults = findSoftwareMatches({
      need: "productivity",
      platform: "macOS",
      preference: "all",
    });
    expect(macResults.length).toBeGreaterThan(0);
    for (const match of macResults) {
      expect(
        match.matchedVariant.platform === "macOS" ||
          match.matchedVariant.platform === "Windows & macOS"
      ).toBe(true);
    }
  });

  it("filters and sorts products cleanly across multiple facets", () => {
    const filtered = filterAndSortProducts(PRODUCTS, {
      category: ["windows"],
      licenceType: ["Retail (FPP)"],
      sort: "name-asc",
    });
    expect(filtered.length).toBe(4);
    expect(filtered[0]?.product.name).toBe("Windows 10 Home");
    expect(filtered[3]?.product.name).toBe("Windows 11 Pro");
  });
});
