import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import type { CategorySlug, Product, ProductVariant } from "@/types/catalogue";
import {
  findSoftwareMatchesInList,
  searchProductsInList,
  type FilteredProductResult,
  type FinderNeed,
  type FinderPlatform,
  type FinderPreference,
  type SearchMatch,
} from "./product-utils";

export * from "./product-utils";

export function getAllProducts(): Product[] {
  return PRODUCTS;
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getVariantById(
  variantId: string
): { product: Product; variant: ProductVariant } | undefined {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return undefined;
}

export function getCategoryCounts(): Record<
  CategorySlug,
  { products: number; variants: number }
> {
  const counts = Object.fromEntries(
    CATEGORIES.map((c) => [c.slug, { products: 0, variants: 0 }])
  ) as Record<CategorySlug, { products: number; variants: number }>;

  for (const p of PRODUCTS) {
    counts[p.category].products += 1;
    counts[p.category].variants += p.variants.length;
  }
  return counts;
}

export function searchCatalogue(query: string, limit = 12): SearchMatch[] {
  return searchProductsInList(PRODUCTS, query, limit);
}

export function findSoftwareMatches(input: {
  need: FinderNeed;
  platform: FinderPlatform;
  preference: FinderPreference;
}): FilteredProductResult[] {
  return findSoftwareMatchesInList(PRODUCTS, input);
}
