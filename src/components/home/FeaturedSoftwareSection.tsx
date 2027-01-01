import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/catalogue";
import { ProductCard } from "@/components/products/ProductCard";
import { RevealSection, StaggerItem } from "@/components/motion/MotionPrimitives";

interface FeaturedSoftwareSectionProps {
  products: Product[];
}

export function FeaturedSoftwareSection({
  products,
}: FeaturedSoftwareSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="below-fold-section dg-section dg-section-sage">
      <div className="dg-container">
        <RevealSection>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mono-eyebrow">Curated archive</span>
              <h2 className="section-heading mt-1 text-[#0D2C1F]">
                Featured software
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#102B21]/14 bg-[#FFFDF6] px-4 py-2 text-[13.5px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
            >
              Browse full catalogue
              <ArrowUpRight className="h-4 w-4 text-[#227351]" aria-hidden="true" />
            </Link>
          </div>
        </RevealSection>

        <div className="dg-section-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, idx) => (
            <StaggerItem key={product.id} index={idx}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </div>
      </div>
    </section>
  );
}
