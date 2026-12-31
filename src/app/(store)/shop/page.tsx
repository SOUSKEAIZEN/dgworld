import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalogue/catalogue-helpers";
import { CatalogueView } from "@/components/catalogue/CatalogueView";

export const metadata: Metadata = {
  title: "All Software",
  description:
    "Browse the complete DG World catalogue of Microsoft Windows, Office, Microsoft 365, Visio & Project, and Windows Server editions.",
};

export default function ShopPage() {
  const products = getAllProducts();

  return (
    <Suspense fallback={<div className="dg-container py-16">Loading software catalogue...</div>}>
      <CatalogueView
        baseProducts={products}
        eyebrow="Complete Catalogue"
        heading="All Software"
        intro="Every edition, licence format, and platform confirmed across our supplied software archive—filter by platform, licence type, or delivery format."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "All Software" }]}
      />
    </Suspense>
  );
}
