export type CategorySlug =
  | "windows"
  | "office"
  | "microsoft-365"
  | "windows-server"
  | "visio-project";

export type ProductFamily =
  | "Microsoft Windows"
  | "Microsoft Office"
  | "Microsoft 365"
  | "Windows Server"
  | "Visio & Project";

export type PlatformType = "Windows" | "macOS" | "Windows & macOS" | "Windows IoT";

export type LicenceType =
  | "Retail (FPP)"
  | "Retail Digital"
  | "OEM System Builder"
  | "OEM Digital"
  | "OEM COA Sticker"
  | "Digital Licence"
  | "Account";

export type DeliveryFormat =
  | "Retail Box (USB / Media)"
  | "Physical DVD Pack"
  | "Physical COA Sticker"
  | "Digital Key (Online)"
  | "Digital Key (Offline)"
  | "Email-Bound Digital"
  | "Account Delivery";

export type MetadataVerificationStatus =
  | "verified_from_assets"
  | "needs_owner_pricing"
  | "needs_owner_review";

export type AvailabilityStatus =
  | "available_demo"
  | "pricing_pending"
  | "imagery_pending_redaction";

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  sourceFolder: string;
  platform: PlatformType;
  licenceType: LicenceType;
  deliveryFormat: DeliveryFormat;
  images: string[];
  thumbnail: string | null;
  demoPriceInPaise: number | null;
  commercialPriceInPaise: number | null;
  availability: AvailabilityStatus;
  shortNote: string;
  specifications: Record<string, string>;
  compatibility: string[];
  metadataVerificationStatus: MetadataVerificationStatus;
  manualReviewNote?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  family: ProductFamily;
  edition: string;
  version: string;
  shortDescription: string;
  description: string;
  featured: boolean;
  heroOrder?: number;
  defaultVariantId: string;
  variants: ProductVariant[];
  relatedProductSlugs: string[];
  searchAliases: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortLabel: string;
  description: string;
  editorialIntro: string;
  image: string;
  productFamily: ProductFamily;
}

export interface BasketItem {
  productId: string;
  productSlug: string;
  productName: string;
  category: CategorySlug;
  variantId: string;
  variantLabel: string;
  sku: string;
  platform: PlatformType;
  licenceType: LicenceType;
  deliveryFormat: DeliveryFormat;
  thumbnail: string | null;
  unitPriceInPaise: number | null;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  productSlug: string;
  variantId: string;
  addedAt: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  isDemo: true;
  createdAt: string;
}

export interface DemoOrderPreview {
  id: string;
  createdAt: string;
  items: BasketItem[];
  subtotalInPaise: number | null;
  status: "preview_only";
}
