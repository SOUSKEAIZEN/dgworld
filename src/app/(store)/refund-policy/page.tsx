import type { Metadata } from "next";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Draft refund policy structure awaiting store owner confirmation.",
};

export default function RefundPolicyPage() {
  return (
    <EditorialPageShell
      eyebrow="Customer Care"
      title="Refund policy"
      subtitle="Placeholder structure outlining refund and replacement workflow topics to be confirmed before live sales begin."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Refund policy" },
      ]}
      ownerReviewNotice="No live commercial sales or guarantees are active yet. The store owner must confirm exact eligibility windows, replacement rules for digital vs physical goods, and support channels before launch."
    >
      <section className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 space-y-3">
        <h2 className="font-serif text-[22px] text-[#0D2C1F]">
          1. Items requiring owner confirmation
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>Eligibility criteria for unredeemed digital licences versus sealed retail boxes.</li>
          <li>Verification procedure and replacement timelines if a delivered key fails validation.</li>
          <li>Exact refund processing window back to original payment method once gateway integration goes live.</li>
        </ul>
      </section>
    </EditorialPageShell>
  );
}
