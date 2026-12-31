import type { Metadata } from "next";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description: "Draft delivery policy distinguishing digital and physical packaging formats.",
};

export default function DeliveryPolicyPage() {
  return (
    <EditorialPageShell
      eyebrow="Customer Care"
      title="Delivery policy"
      subtitle="How digital key editions and physical boxed software packs will be distinguished once fulfilment is enabled."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Delivery policy" },
      ]}
      ownerReviewNotice="Fulfilment dispatch times, courier coverage across India, and digital email delivery procedures remain pending store owner sign-off."
    >
      <section className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6 space-y-3">
        <h2 className="font-serif text-[22px] text-[#0D2C1F]">
          1. Digital vs physical formats
        </h2>
        <p>
          Each variant in the DG World catalogue explicitly identifies whether it
          is a digital delivery listing (Online, Offline, Email-Bound, or
          Account) or a physical package (Retail Box USB/FPP or OEM System Builder
          DVD). Exact dispatch schedules and shipping details will be finalized
          prior to accepting live orders.
        </p>
      </section>
    </EditorialPageShell>
  );
}
