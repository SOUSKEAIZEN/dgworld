"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { STORE_FAQS } from "@/data/faq";
import { RevealSection } from "@/components/motion/MotionPrimitives";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(STORE_FAQS[0]?.id ?? null);

  return (
    <section className="dg-section dg-section-divider">
      <div className="dg-container">
        <RevealSection>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <span className="mono-eyebrow">Questions &amp; clarity</span>
              <h2 className="section-heading mt-1 text-[#0D2C1F]">
                Frequently asked questions
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.58] text-[#465D50]">
                Clear answers about licensing formats, Windows and macOS
                compatibility, and our current storefront preview mode.
              </p>
              <Link
                href="/faq"
                className="mt-4 inline-flex items-center rounded-full border border-[#102B21]/14 bg-[#FFFDF6] px-4 py-2 text-[13.5px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
              >
                View all FAQs →
              </Link>
            </div>

            <div className="lg:col-span-8 space-y-2.5">
              {STORE_FAQS.slice(0, 5).map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-[20px] border border-[#102B21]/10 bg-[#FFFCF5]/92 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full min-h-[56px] items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="font-sans text-[15.5px] font-bold text-[#0D2C1F]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#227351] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#102B21]/8 px-5 py-4 text-[14.5px] leading-[1.65] text-[#465D50]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
