"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { FOOTER_COLUMNS } from "@/data/navigation";
import { siteConfig } from "@/config/site";
import { BrandMark } from "@/components/ui/BrandMark";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}) {
  const [openMobile, setOpenMobile] = useState(false);

  return (
    <div>
      {/* Mobile Accordion Header */}
      <button
        type="button"
        onClick={() => setOpenMobile((o) => !o)}
        aria-expanded={openMobile}
        className="flex w-full md:hidden min-h-[46px] items-center justify-between border-b border-[#97CFB8]/16 py-2.5 text-left font-sans text-[15px] font-semibold text-[#FFF9EB] cursor-pointer"
      >
        <span>{title}</span>
        {openMobile ? (
          <Minus className="h-4 w-4 text-[#97CFB8]" aria-hidden="true" />
        ) : (
          <Plus className="h-4 w-4 text-[#97CFB8]" aria-hidden="true" />
        )}
      </button>

      {/* Desktop Column Heading */}
      <h3 className="hidden md:block font-sans text-[13.5px] font-semibold tracking-[0.02em] text-[#FFF9EB]">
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
              prefetch={false}
              className="inline-block text-[14px] font-normal text-[#CFE2D7] hover:text-[#FFF9EB] hover:translate-x-0.5 hover:underline underline-offset-4 transition-all duration-150"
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

  return (
    <footer className="footer-evergreen mt-16 text-[#FFF9EB]">
      <div className="dg-container py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:gap-12">
          {/* Column 1 — Brand */}
          <div className="space-y-3.5">
            <BrandMark variant="light" size="md" />
            <p className="max-w-[310px] text-[14.5px] leading-[1.6] text-[#CFE2D7]">
              Find the right software for your work, your device and your
              everyday needs.
            </p>
            <div className="pt-0.5">
              <Link
                href="/#software-finder"
                className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#97CFB8] hover:text-[#FFF9EB] underline-offset-4 hover:underline transition-colors"
              >
                Find your software
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <FooterColumn title="Shop" links={FOOTER_COLUMNS.shop} />
          <FooterColumn title="Customer care" links={FOOTER_COLUMNS.care} />
          <FooterColumn title="Information" links={FOOTER_COLUMNS.info} />
        </div>

        {/* Bottom Legal & Currency Row */}
        <div className="mt-10 flex flex-col gap-2 border-t border-[#97CFB8]/16 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-[#B7CEC2]">
            © {currentYear} {siteConfig.brandName}. All rights reserved.
          </p>
          <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[#97CFB8]">
            {siteConfig.country} · {siteConfig.currency} ₹
          </p>
        </div>
      </div>
    </footer>
  );
}
