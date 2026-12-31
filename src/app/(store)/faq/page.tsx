import type { Metadata } from "next";
import { STORE_FAQS } from "@/data/faq";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers covering Windows, Microsoft Office, macOS compatibility, Server licensing formats, and demo checkout status.",
};

export default function FaqPage() {
  return (
    <EditorialPageShell
      eyebrow="Knowledge base"
      title="Frequently asked questions"
      subtitle="Helpful answers covering software editions, packaging formats, platform support, and preview checkout behaviour."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
    >
      <div className="space-y-4">
        {STORE_FAQS.map((faq) => (
          <article
            key={faq.id}
            className="rounded-[22px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-6"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#227351]">
              {faq.category}
            </span>
            <h2 className="mt-1 font-sans text-[18px] font-bold text-[#0D2C1F]">
              {faq.question}
            </h2>
            <p className="mt-2 text-[15px] leading-[1.65] text-[#465D50]">
              {faq.answer}
            </p>
          </article>
        ))}
      </div>
    </EditorialPageShell>
  );
}
