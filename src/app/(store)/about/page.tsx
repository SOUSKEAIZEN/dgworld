import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "About DG World",
  description:
    "Overview of the DG World software storefront, catalogue organization, and edition transparency.",
};

export default function AboutPage() {
  return (
    <EditorialPageShell
      eyebrow="About us"
      title="Clarity first software curation"
      subtitle="DG World organizes operating systems, productivity suites, and Windows Server editions around transparent licensing formats and platform compatibility."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "About us" }]}
    >
      <section className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/92 p-6 sm:p-8 space-y-4">
        <h2 className="font-serif text-[26px] text-[#0D2C1F]">
          Why variants stay distinct
        </h2>
        <p>
          Software packaging comes in distinct forms—full retail boxes (FPP),
          system builder OEM packs, and electronic formats such as online,
          offline, and email-bound digital editions. Rather than collapsing
          different formats into a single ambiguous listing, DG World groups
          families cleanly while letting you switch and inspect every SKU
          individually.
        </p>
        <p>
          Commercial pricing, verified business registration details, and
          payment gateway settlement are intentionally kept separate until final
          store owner verification prior to commercial launch.
        </p>
        <div className="pt-2">
          <Link
            href="/shop"
            className="btn-accent inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
          >
            Browse all software
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </EditorialPageShell>
  );
}
