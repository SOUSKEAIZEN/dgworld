import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { getAllProducts } from "@/lib/catalogue/catalogue-helpers";
import type { CategorySlug } from "@/types/catalogue";
import { CatalogueView } from "@/components/catalogue/CatalogueView";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORY_MAP[slug as CategorySlug];
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = CATEGORY_MAP[slug as CategorySlug];
  if (!category) {
    notFound();
  }

  const categoryProducts = getAllProducts().filter(
    (p) => p.category === category.slug
  );

  return (
    <Suspense fallback={<div className="dg-container py-16">Loading category...</div>}>
      <CatalogueView
        baseProducts={categoryProducts}
        eyebrow={category.productFamily}
        heading={category.name}
        intro={category.editorialIntro}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "All Software", href: "/shop" },
          { label: category.name },
        ]}
        fixedCategory={category.slug}
      />
    </Suspense>
  );
}
