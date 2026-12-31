import type { Metadata } from "next";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Draft terms and conditions for DG World storefront preview.",
};

export default function TermsPage() {
  return (
    <EditorialPageShell
      eyebrow="Legal & Terms"
      title="Terms and conditions"
      subtitle="General usage scope for the DG World storefront preview prior to commercial activation."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Terms and conditions" },
      ]}
      ownerReviewNotice="This page is an unverified draft for storefront review. Final commercial terms, jurisdiction, and vendor details must be supplied by the store owner prior to accepting live transactions."
    >
      <section className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 space-y-3">
        <h2 className="font-serif text-[22px] text-[#0D2C1F]">
          1. Preview status &amp; pricing
        </h2>
        <p>
          Any INR prices displayed while demo pricing mode is active are strictly
          illustrative samples for interface testing. Live payment checkout is
          disabled until payment integration and commercial price verification
          are completed.
        </p>
      </section>

      <section className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 space-y-3">
        <h2 className="font-serif text-[22px] text-[#0D2C1F]">
          2. Compatibility verification
        </h2>
        <p>
          Customers are advised to verify device platform requirements (Windows,
          macOS, or Windows IoT) and edition scope before purchasing once live
          orders open.
        </p>
      </section>
    </EditorialPageShell>
  );
}
