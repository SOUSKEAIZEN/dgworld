"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { FOOTER_COLUMNS } from "@/data/navigation";
import { siteConfig } from "@/config/site";
import { BrandMark } from "@/components/ui/BrandMark";
import { RevealSection, StaggerItem } from "@/components/motion/MotionPrimitives";

function FooterColumn({
  title,
  links,
  index,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
  index: number;
}) {
  const [openMobile, setOpenMobile] = useState(false);

  return (
    <StaggerItem index={index}>
      <div>
        {/* Mobile Accordion Trigger (< md) */}
        <button
          type="button"
          onClick={() => setOpenMobile((o) => !o)}
          aria-expanded={openMobile}
          className="flex w-full md:hidden min-h-[44px] items-center justify-between border-b border-[#97CFB8]/14 py-2 text-left font-sans text-[14.5px] font-semibold text-[#FFF9EB] cursor-pointer"
        >
          <span>{title}</span>
          <ChevronDown
            className={`h-4 w-4 text-[#97CFB8] transition-transform duration-200 ${
              openMobile ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Desktop & Tablet Heading */}
        <h3 className="hidden md:block font-sans text-[14.5px] font-semibold tracking-[-0.01em] text-[#FFF9EB]">
          {title}
        </h3>

        <ul
          className={`mt-2 space-y-[6px] ${
            openMobile ? "block pt-1 pb-2" : "hidden md:block"
          }`}
        >
          {links.map((link) => (
            <li key={link.href + link.label}>
              <Link
                href={link.href}
                prefetch={false}
                className="footer-link group text-[13.5px] font-normal leading-[1.3] text-[#CBE0D4] hover:text-[#FFF9EB] transition-colors duration-150"
              >
                <span>{link.label}</span>
                <ArrowRight
                  className="h-3 w-3 opacity-0 -translate-x-1 text-[#97CFB8] transition-all duration-200 group-hover:opacity-90 group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </StaggerItem>
  );
}

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-5 sm:mt-7 lg:mt-8 px-3 sm:px-6 lg:px-9 pb-4 sm:pb-6 lg:pb-7">
      <div className="mx-auto w-full max-w-[1360px]">
        <div className="footer-evergreen relative overflow-hidden rounded-[24px] sm:rounded-[28px] lg:rounded-[30px] text-[#FFF9EB] px-5 py-5 sm:px-8 sm:py-6 lg:px-11 lg:pt-6 lg:pb-4">
          {/* Subtle oversized engraved DG monogram watermark */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none hidden sm:block absolute -right-4 -bottom-7 font-serif font-medium text-[150px] lg:text-[185px] leading-none tracking-[-0.06em] text-[#97CFB8]/[0.04]"
          >
            DG
          </span>

          <RevealSection yOffset={10}>
            <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-x-8 md:gap-y-6 lg:grid-cols-[1.45fr_0.9fr_0.95fr_0.9fr] lg:gap-9">
              {/* Column 1 — Enhanced Brand Presence & Glass CTA */}
              <StaggerItem index={0}>
                <div className="flex flex-col items-start justify-between space-y-3">
                  <BrandMark variant="light" size="md" />
                  <p className="max-w-[300px] text-[14px] leading-[1.5] text-[#CBE0D4]">
                    Software for work, creation, and server infrastructure across Windows &amp; macOS.
                  </p>
                  <div className="pt-0.5">
                    <Link
                      href="/#software-finder"
                      className="footer-cta-glass group inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-[#FFF9EB]"
                    >
                      <span>Find your software</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-[#97CFB8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </StaggerItem>

              <FooterColumn index={1} title="Shop" links={FOOTER_COLUMNS.shop} />
              <FooterColumn
                index={2}
                title="Customer care"
                links={FOOTER_COLUMNS.care}
              />
              <FooterColumn
                index={3}
                title="Information"
                links={FOOTER_COLUMNS.info}
              />
            </div>

            {/* Delicate Divider & Aligned Bottom Row */}
            <div className="relative z-10 mt-4 flex flex-col gap-1.5 border-t border-[#97CFB8]/16 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12.5px] text-[#B7CEC2]">
                © {currentYear} {siteConfig.brandName}. All rights reserved.
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.09em] text-[#97CFB8]">
                {siteConfig.country} · {siteConfig.currency} ₹
              </p>
            </div>
          </RevealSection>
        </div>
      </div>
    </footer>
  );
}
