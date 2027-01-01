import { PRODUCTS } from "@/data/products";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedSoftwareSection } from "@/components/home/FeaturedSoftwareSection";
import { SoftwareFinder } from "@/components/home/SoftwareFinder";
import { CategoryCollectionBand } from "@/components/home/CategoryCollectionBand";
import { BuyingGuidanceSection } from "@/components/home/BuyingGuidanceSection";
import { FaqSection } from "@/components/home/FaqSection";

export default function HomePage() {
  const heroProducts = PRODUCTS.filter((p) => typeof p.heroOrder === "number")
    .sort((a, b) => (a.heroOrder ?? 99) - (b.heroOrder ?? 99));

  const heroIds = new Set(heroProducts.map((p) => p.id));

  // Featured grid: exclude hero showcase primary items when we have enough other featured products
  const featuredProducts = PRODUCTS.filter(
    (p) => p.featured && !heroIds.has(p.id)
  ).slice(0, 4);

  const windowsCollection = PRODUCTS.filter(
    (p) => p.category === "windows" && p.id !== "win-11-pro"
  ).slice(0, 4);

  const officeCollection = PRODUCTS.filter(
    (p) => p.category === "office" && !featuredProducts.some((f) => f.id === p.id)
  ).slice(0, 4);

  const serverCollection = PRODUCTS.filter(
    (p) => p.category === "windows-server"
  ).slice(0, 4);

  return (
    <>
      <HeroShowcase heroProducts={heroProducts} />
      <CategoryShowcase />
      <FeaturedSoftwareSection products={featuredProducts} />
      <SoftwareFinder />
      <CategoryCollectionBand
        eyebrow="Operating systems"
        title="Microsoft Windows collection"
        description="Explore Windows 11, Windows 10, and IoT Enterprise LTSC editions across Retail Box (FPP), OEM System Builder DVD, and Digital formats."
        ctaHref="/category/windows"
        ctaLabel="View all Windows"
        products={windowsCollection}
      />
      <CategoryCollectionBand
        eyebrow="Productivity"
        title="Microsoft Office collection"
        description="Perpetual Home & Business, Home & Student, and Professional Plus suites tailored for Windows PC and macOS setups."
        ctaHref="/category/office"
        ctaLabel="View all Office"
        products={officeCollection}
        variant="sage"
      />
      <CategoryCollectionBand
        eyebrow="Infrastructure"
        title="Windows Server collection"
        description="Standard and Datacenter licensing from 2016 through 2025 in 16-core OEM DVD and Digital editions."
        ctaHref="/category/windows-server"
        ctaLabel="View all Server"
        products={serverCollection}
        showDivider
      />
      <BuyingGuidanceSection />
      <FaqSection />
    </>
  );
}
