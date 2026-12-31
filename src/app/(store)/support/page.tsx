import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, HelpCircle, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "Support",
  description:
    "Support resources, licensing guidance, and pre-launch contact configuration details for DG World.",
};

export default function SupportPage() {
  return (
    <EditorialPageShell
      eyebrow="Help centre"
      title="Customer support & guidance"
      subtitle="Clear format comparisons and pre-launch support status while direct business contact channels are being finalized."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Support" }]}
    >
      <div className="rounded-[24px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-2.5 text-[#0D2C1F]">
          <Clock className="h-5 w-5 text-[#227351]" aria-hidden="true" />
          <h2 className="font-serif text-[24px]">
            {siteConfig.support.statusLabel}
          </h2>
        </div>
        <p>{siteConfig.support.supportHoursNote}</p>
        <p className="font-mono text-[12px] text-[#536358]">
          Configurable in src/config/site.ts once official email and support
          hours are supplied by the store owner.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/faq"
          className="product-card-surface rounded-[22px] p-6 block"
        >
          <HelpCircle className="h-5 w-5 text-[#227351]" aria-hidden="true" />
          <h3 className="mt-3 font-sans text-[17px] font-bold text-[#0D2C1F]">
            Frequently asked questions
          </h3>
          <p className="mt-1 text-[14px] text-[#465D50]">
            Compare FPP, OEM, Digital, and macOS variants across our catalogue.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#227351]">
            Open FAQ
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/#software-finder"
          className="product-card-surface rounded-[22px] p-6 block"
        >
          <ShieldCheck className="h-5 w-5 text-[#227351]" aria-hidden="true" />
          <h3 className="mt-3 font-sans text-[17px] font-bold text-[#0D2C1F]">
            Interactive software finder
          </h3>
          <p className="mt-1 text-[14px] text-[#465D50]">
            Match your operating system or productivity need in three steps.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#227351]">
            Launch finder
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </EditorialPageShell>
  );
}
