import { featureFlags } from "@/config/features";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import type {
  CategorySlug,
  DeliveryFormat,
  LicenceType,
  PlatformType,
  Product,
  ProductVariant,
} from "@/types/catalogue";

export type SortOption =
  | "recommended"
  | "name-asc"
  | "name-desc"
  | "price-asc"
  | "price-desc"
  | "version-desc";

export interface CatalogueFilterState {
  category?: CategorySlug[];
  family?: string[];
  version?: string[];
  edition?: string[];
  platform?: PlatformType[];
  licenceType?: LicenceType[];
  deliveryFormat?: DeliveryFormat[];
  priceBand?: "under-3000" | "3000-10000" | "above-10000" | "";
  search?: string;
  sort?: SortOption;
}

export function getEffectivePriceInPaise(variant: ProductVariant): number | null {
  if (
    typeof variant.commercialPriceInPaise === "number" &&
    variant.commercialPriceInPaise > 0
  ) {
    return variant.commercialPriceInPaise;
  }
  if (
    featureFlags.demoPricing &&
    typeof variant.demoPriceInPaise === "number" &&
    variant.demoPriceInPaise > 0
  ) {
    return variant.demoPriceInPaise;
  }
  return null;
}

export function isVariantPurchasable(variant: ProductVariant): boolean {
  const price = getEffectivePriceInPaise(variant);
  if (price === null) return false;
  if (!featureFlags.demoMode && variant.commercialPriceInPaise === null) {
    return false;
  }
  return variant.availability !== "pricing_pending";
}

export function getDefaultVariant(product: Product): ProductVariant {
  return (
    product.variants.find((v) => v.id === product.defaultVariantId) ??
    product.variants[0]!
  );
}

export function getProductPriceBounds(product: Product): {
  minPaise: number | null;
  maxPaise: number | null;
} {
  const prices = product.variants
    .map(getEffectivePriceInPaise)
    .filter((p): p is number => typeof p === "number" && p > 0);
  if (prices.length === 0) return { minPaise: null, maxPaise: null };
  return {
    minPaise: Math.min(...prices),
    maxPaise: Math.max(...prices),
  };
}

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

function variantMatchesFilters(
  variant: ProductVariant,
  filters: CatalogueFilterState
): boolean {
  if (
    filters.platform?.length &&
    !filters.platform.some((plat) => {
      if (variant.platform === plat) return true;
      if (
        variant.platform === "Windows & macOS" &&
        (plat === "Windows" || plat === "macOS")
      ) {
        return true;
      }
      return false;
    })
  ) {
    return false;
  }

  if (
    filters.licenceType?.length &&
    !filters.licenceType.includes(variant.licenceType)
  ) {
    return false;
  }

  if (
    filters.deliveryFormat?.length &&
    !filters.deliveryFormat.includes(variant.deliveryFormat)
  ) {
    return false;
  }

  if (filters.priceBand) {
    const price = getEffectivePriceInPaise(variant);
    if (price === null) return false;
    const rupees = price / 100;
    if (filters.priceBand === "under-3000" && rupees >= 3000) return false;
    if (
      filters.priceBand === "3000-10000" &&
      (rupees < 3000 || rupees > 10000)
    ) {
      return false;
    }
    if (filters.priceBand === "above-10000" && rupees <= 10000) return false;
  }

  return true;
}

const ABBREVIATION_MAP: Record<string, string[]> = {
  win: ["windows"],
  win10: ["windows 10"],
  win11: ["windows 11"],
  hb: ["home & business", "home business"],
  hs: ["home & student", "home student"],
  pp: ["professional plus"],
  pro: ["professional", "pro"],
  std: ["standard"],
  dat: ["datacenter"],
  fpp: ["retail (fpp)", "full packaged"],
  oem: ["oem system builder", "oem digital", "oem coa sticker"],
  mac: ["macos"],
  macbook: ["macos"],
  "365": ["microsoft 365"],
};

function expandQueryTokens(query: string): string[] {
  const cleaned = query
    .toLowerCase()
    .replace(/[^\w\s&]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return cleaned;
}

function buildProductSearchHaystack(product: Product): string {
  const parts = [
    product.name,
    product.family,
    product.edition,
    product.version,
    product.category,
    product.shortDescription,
    ...product.searchAliases,
    ...product.variants.flatMap((v) => [
      v.sku,
      v.label,
      v.platform,
      v.licenceType,
      v.deliveryFormat,
      v.sourceFolder,
    ]),
  ];
  return parts.join(" ").toLowerCase();
}

export function productMatchesSearch(product: Product, query: string): boolean {
  const tokens = expandQueryTokens(query);
  if (tokens.length === 0) return true;
  const haystack = buildProductSearchHaystack(product);
  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    const expansions = ABBREVIATION_MAP[token];
    if (expansions) {
      return expansions.some((exp) => haystack.includes(exp));
    }
    return false;
  });
}

export interface FilteredProductResult {
  product: Product;
  matchedVariant: ProductVariant;
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogueFilterState
): FilteredProductResult[] {
  const results: FilteredProductResult[] = [];

  for (const product of products) {
    if (
      filters.category?.length &&
      !filters.category.includes(product.category)
    ) {
      continue;
    }
    if (filters.family?.length && !filters.family.includes(product.family)) {
      continue;
    }
    if (filters.version?.length && !filters.version.includes(product.version)) {
      continue;
    }
    if (filters.edition?.length && !filters.edition.includes(product.edition)) {
      continue;
    }
    if (filters.search && !productMatchesSearch(product, filters.search)) {
      continue;
    }

    const matchingVariants = product.variants.filter((v) =>
      variantMatchesFilters(v, filters)
    );
    if (matchingVariants.length === 0) continue;

    const preferred =
      matchingVariants.find((v) => v.id === product.defaultVariantId) ??
      matchingVariants[0]!;

    results.push({ product, matchedVariant: preferred });
  }

  const sort = filters.sort ?? "recommended";
  results.sort((a, b) => {
    if (sort === "name-asc") {
      return a.product.name.localeCompare(b.product.name);
    }
    if (sort === "name-desc") {
      return b.product.name.localeCompare(a.product.name);
    }
    if (sort === "version-desc") {
      return b.product.version.localeCompare(a.product.version, undefined, {
        numeric: true,
      });
    }
    if (sort === "price-asc" || sort === "price-desc") {
      const priceA =
        getEffectivePriceInPaise(a.matchedVariant) ??
        getProductPriceBounds(a.product).minPaise;
      const priceB =
        getEffectivePriceInPaise(b.matchedVariant) ??
        getProductPriceBounds(b.product).minPaise;
      if (priceA === null && priceB === null) return 0;
      if (priceA === null) return 1;
      if (priceB === null) return -1;
      return sort === "price-asc" ? priceA - priceB : priceB - priceA;
    }
    // recommended: featured items first, then preserve curated order
    if (a.product.featured !== b.product.featured) {
      return a.product.featured ? -1 : 1;
    }
    return 0;
  });

  return results;
}

export interface AvailableFilters {
  families: string[];
  versions: string[];
  editions: string[];
  platforms: PlatformType[];
  licenceTypes: LicenceType[];
  deliveryFormats: DeliveryFormat[];
  hasAnyPricing: boolean;
}

export function getAvailableFilterOptions(
  products: Product[]
): AvailableFilters {
  const families = new Set<string>();
  const versions = new Set<string>();
  const editions = new Set<string>();
  const platforms = new Set<PlatformType>();
  const licenceTypes = new Set<LicenceType>();
  const deliveryFormats = new Set<DeliveryFormat>();
  let hasAnyPricing = false;

  for (const p of products) {
    families.add(p.family);
    versions.add(p.version);
    editions.add(p.edition);
    for (const v of p.variants) {
      platforms.add(v.platform);
      licenceTypes.add(v.licenceType);
      deliveryFormats.add(v.deliveryFormat);
      if (getEffectivePriceInPaise(v) !== null) {
        hasAnyPricing = true;
      }
    }
  }

  return {
    families: [...families],
    versions: [...versions].sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true })
    ),
    editions: [...editions].sort(),
    platforms: [...platforms],
    licenceTypes: [...licenceTypes],
    deliveryFormats: [...deliveryFormats],
    hasAnyPricing,
  };
}

export interface SearchMatch {
  product: Product;
  variant: ProductVariant;
  score: number;
}

export function searchCatalogue(query: string, limit = 12): SearchMatch[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const tokens = expandQueryTokens(trimmed);
  const scored: SearchMatch[] = [];

  for (const product of PRODUCTS) {
    if (!productMatchesSearch(product, trimmed)) continue;

    let bestVariant = getDefaultVariant(product);
    let bestScore = product.name.toLowerCase().includes(trimmed) ? 30 : 10;

    if (product.searchAliases.some((a) => a.toLowerCase().includes(trimmed))) {
      bestScore += 15;
    }

    for (const variant of product.variants) {
      const varHaystack = `${variant.sku} ${variant.label} ${variant.platform} ${variant.licenceType} ${variant.deliveryFormat}`.toLowerCase();
      let vScore = 0;
      for (const tok of tokens) {
        if (varHaystack.includes(tok)) vScore += 8;
        const exps = ABBREVIATION_MAP[tok];
        if (exps && exps.some((e) => varHaystack.includes(e))) vScore += 6;
      }
      if (vScore > 0) {
        bestVariant = variant;
        bestScore += vScore;
        break;
      }
    }

    scored.push({ product, variant: bestVariant, score: bestScore });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export type FinderNeed = "os" | "productivity" | "server" | "diagrams";
export type FinderPlatform = "Windows" | "macOS" | "Windows IoT";
export type FinderPreference = "all" | "digital" | "boxed" | "professional";

export function findSoftwareMatches(input: {
  need: FinderNeed;
  platform: FinderPlatform;
  preference: FinderPreference;
}): FilteredProductResult[] {
  const needCategories: Record<FinderNeed, CategorySlug[]> = {
    os: ["windows"],
    productivity: ["office", "microsoft-365"],
    server: ["windows-server"],
    diagrams: ["visio-project"],
  };

  const candidates = PRODUCTS.filter((p) =>
    needCategories[input.need].includes(p.category)
  );

  const results: FilteredProductResult[] = [];

  for (const product of candidates) {
    const compatibleVariants = product.variants.filter((v) => {
      if (input.platform === "macOS") {
        return v.platform === "macOS" || v.platform === "Windows & macOS";
      }
      if (input.platform === "Windows IoT") {
        return v.platform === "Windows IoT";
      }
      return v.platform === "Windows" || v.platform === "Windows & macOS";
    });

    if (compatibleVariants.length === 0) continue;

    let preferredVariants = compatibleVariants;
    if (input.preference === "digital") {
      const digital = compatibleVariants.filter(
        (v) =>
          v.deliveryFormat.includes("Digital") ||
          v.deliveryFormat === "Account Delivery"
      );
      if (digital.length > 0) preferredVariants = digital;
      else continue;
    } else if (input.preference === "boxed") {
      const boxed = compatibleVariants.filter(
        (v) =>
          v.deliveryFormat === "Retail Box (USB / Media)" ||
          v.deliveryFormat === "Physical DVD Pack"
      );
      if (boxed.length > 0) preferredVariants = boxed;
      else continue;
    } else if (input.preference === "professional") {
      const isPro =
        product.edition.includes("Pro") ||
        product.edition.includes("Datacenter") ||
        product.edition.includes("Home & Business");
      if (!isPro) continue;
    }

    const chosen =
      preferredVariants.find((v) => v.id === product.defaultVariantId) ??
      preferredVariants[0]!;

    results.push({ product, matchedVariant: chosen });
  }

  return results;
}
