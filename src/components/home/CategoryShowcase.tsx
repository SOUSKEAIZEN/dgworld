import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { getCategoryCounts } from "@/lib/catalogue/catalogue-helpers";
import { RevealSection, StaggerItem } from "@/components/motion/MotionPrimitives";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

export function CategoryShowcase() {
  const counts = getCategoryCounts();

  return (
    <section id="shop-by-category" className="dg-section dg-section-divider">
      <div className="dg-container">
        <RevealSection>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mono-eyebrow">Browse by family</span>
              <h2 className="section-heading mt-1 text-[#0D2C1F]">
                Shop by category
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#102B21]/14 bg-[#FFFDF6] px-4 py-2 text-[13.5px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
            >
              View all software
              <ArrowUpRight className="h-4 w-4 text-[#227351]" aria-hidden="true" />
            </Link>
          </div>
        </RevealSection>

        <div className="dg-section-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category, idx) => {
            const count = counts[category.slug];
            return (
              <StaggerItem key={category.slug} index={idx}>
                <Link
                  href={`/category/${category.slug}`}
                  prefetch={false}
                  className="product-card-surface group flex h-full flex-col justify-between rounded-[22px] p-4"
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#FFFFFF] border border-[#102B21]/6">
                      <SmartProductImage
                        src={category.image}
                        alt={category.name}
                        productName={category.name}
                        family={category.productFamily}
                        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 240px"
                        className="transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-3 font-sans text-[16.5px] font-bold text-[#0D2C1F] group-hover:text-[#227351] transition-colors">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.48] text-[#465D50]">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-[#102B21]/8 pt-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#536358]">
                      {count.products} {count.products === 1 ? "title" : "titles"} ·{" "}
                      {count.variants} {count.variants === 1 ? "edition" : "editions"}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#227351] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </div>
      </div>
    </section>
  );
}
