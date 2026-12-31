import type { Metadata } from "next";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Draft privacy notice for DG World storefront preview.",
};

export default function PrivacyPolicyPage() {
  return (
    <EditorialPageShell
      eyebrow="Legal & Privacy"
      title="Privacy policy"
      subtitle="How local browser data is used during storefront preview and what must be finalized before production launch."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Privacy policy" },
      ]}
      ownerReviewNotice="This page is an unverified draft prepared for the DG World storefront prototype. Legal entity name, grievance officer contact, and data retention rules must be reviewed by the store owner before going live."
    >
      <section className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 space-y-3">
        <h2 className="font-serif text-[22px] text-[#0D2C1F]">
          1. Local demo storage
        </h2>
        <p>
          In demo mode, shopping basket items, wishlist selections, recent search
          queries, and demo session labels are saved locally inside your own
          browser via <code className="font-mono text-[13px]">localStorage</code>.
          No real passwords, payment card details, or street addresses are
          collected or transmitted.
        </p>
      </section>

      <section className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 space-y-3">
        <h2 className="font-serif text-[22px] text-[#0D2C1F]">
          2. Future commercial launch requirements
        </h2>
        <p>
          Before accepting real customer accounts or orders in India, the store
          owner will publish verified contact information, invoicing retention
          terms, third-party payment processor disclosures, and lawful data
          processing notices under applicable Indian regulations.
        </p>
      </section>
    </EditorialPageShell>
  );
}
