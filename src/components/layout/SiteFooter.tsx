"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ChevronDown } from "lucide-react";
import { FOOTER_COLUMNS } from "@/data/navigation";
import { siteConfig } from "@/config/site";
import { BrandMark } from "@/components/ui/BrandMark";

function FooterAccordionColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}) {
  const [openMobile, setOpenMobile] = useState(false);

  return (
    <div>
      {/* Mobile collapsible heading */}
      <button
        type="button"
        onClick={() => setOpenMobile((o) => !o)}
        aria-expanded={openMobile}
        className="flex w-full md:hidden min-h-[44px] items-center justify-between border-b border-[#97CFB8]/15 py-2 text-left font-mono text-[12px] uppercase tracking-[0.1em] text-[#97CFB8] cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${
            openMobile ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Desktop static heading */}
      <h3 className="hidden md:block font-mono text-[12px] uppercase tracking-[0.1em] text-[#97CFB8]">
        {title}
      </h3>

      <ul
        className={`mt-3 space-y-2.5 ${
          openMobile ? "block pb-3" : "hidden md:block"
        }`}
      >
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="inline-block py-0.5 text-[14px] text-[#FFF9EB]/85 hover:text-[#97CFB8] transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="mt-20 bg-[#0D2C1F] text-[#FFF9EB]">
      <div className="dg-container py-14 sm:py-16 lg:py-20">
        {/* Top Row: Oversized Brand Statement + 4 Columns */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 — DG World Brand Intro (no physical address) */}
          <div className="lg:col-span-4 space-y-4">
            <BrandMark variant="light" size="lg" />
            <p className="max-w-[340px] text-[15px] leading-[1.6] text-[#FFF9EB]/80">
              Discover software designed around the way you work. Explore
              operating systems, productivity tools, and server solutions in one
              place.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              {FOOTER_COLUMNS.discover.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center rounded-full border border-[#97CFB8]/30 px-3.5 py-1.5 text-[13px] font-medium text-[#97CFB8] hover:border-[#97CFB8] hover:bg-[#97CFB8]/10 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <FooterAccordionColumn title="Shop" links={FOOTER_COLUMNS.shop} />
            <FooterAccordionColumn
              title="Customer care"
              links={FOOTER_COLUMNS.care}
            />
            <FooterAccordionColumn
              title="Information"
              links={FOOTER_COLUMNS.info}
            />
          </div>
        </div>

        {/* Bottom Legal & Utility Bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[#97CFB8]/18 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#97CFB8]/90">
            <span>
              © {currentYear} {siteConfig.brandName}. All rights reserved.
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#97CFB8]/75">
              {siteConfig.currency} (₹) · {siteConfig.country}
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top of page"
            className="inline-flex min-h-[40px] self-start sm:self-auto items-center gap-2 rounded-full border border-[#97CFB8]/28 px-4 py-1.5 text-[13px] font-medium text-[#FFF9EB] hover:border-[#97CFB8] hover:bg-[#97CFB8]/10 transition-colors cursor-pointer"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 text-[#97CFB8]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
