import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalogue/catalogue-helpers";
import { CatalogueView } from "@/components/catalogue/CatalogueView";

export const metadata: Metadata = {
  title: "Search Software",
  description:
    "Search across Microsoft Windows, Office, Microsoft 365, Windows Server, and Visio & Project editions.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const initialQuery = sp.q ?? "";
  const products = getAllProducts();

  return (
    <Suspense fallback={<div className="dg-container py-16">Loading search results...</div>}>
      <CatalogueView
        baseProducts={products}
        eyebrow="Catalogue Search"
        heading={initialQuery ? `Results for "${initialQuery}"` : "Search Software"}
        intro="Search across product names, editions, SKUs, platforms, and verified shorthand terms like win 11 pro, office 2021, or server 2025."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Search" },
        ]}
        initialSearchQuery={initialQuery}
      />
    </Suspense>
  );
}
