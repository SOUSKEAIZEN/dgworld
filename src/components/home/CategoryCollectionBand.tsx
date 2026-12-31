import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/catalogue";
import { ProductCard } from "@/components/products/ProductCard";
import { RevealSection, StaggerItem } from "@/components/motion/MotionPrimitives";

interface CategoryCollectionBandProps {
  eyebrow: string;
  title: string;
  description: string;
  ctaHref: string;
  ctaLabel: string;
  products: Product[];
}

export function CategoryCollectionBand({
  eyebrow,
  title,
  description,
  ctaHref,
  ctaLabel,
  products,
}: CategoryCollectionBandProps) {
  if (products.length === 0) return null;

  return (
    <section className="below-fold-section py-12 sm:py-16 lg:py-20">
      <div className="dg-container">
        <RevealSection>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[620px]">
              <span className="mono-eyebrow">{eyebrow}</span>
              <h2 className="section-heading mt-1.5 text-[#0D2C1F]">
                {title}
              </h2>
              <p className="mt-2 text-[15.5px] leading-[1.6] text-[#465D50]">
                {description}
              </p>
            </div>
            <Link
              href={ctaHref}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#102B21]/14 bg-[#FFFCF5] px-5 py-2.5 text-[14px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
            >
              {ctaLabel}
              <ArrowUpRight className="h-4 w-4 text-[#227351]" aria-hidden="true" />
            </Link>
          </div>
        </RevealSection>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
