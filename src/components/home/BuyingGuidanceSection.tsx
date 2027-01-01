import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealSection } from "@/components/motion/MotionPrimitives";

const COMPARISON_ROWS = [
  {
    format: "Retail (FPP)",
    packaging: "Physical retail box with USB flash drive or media",
    typicalScope: "Personal & business workstations",
    platformNotes: "Available across Windows 10/11 and Office 1 PC/Mac boxes",
  },
  {
    format: "OEM System Builder",
    packaging: "System builder DVD envelope (or embedded IoT kit)",
    typicalScope: "New PC assembly & server builds",
    platformNotes: "Available for Windows Home/Pro, IoT LTSC, and Windows Server",
  },
  {
    format: "Digital Licence",
    packaging: "Electronic key format (Online, Offline, or Email-Bound)",
    typicalScope: "Individual or single-device deployment",
    platformNotes: "Distinct macOS, Windows, and Server Digital variants listed",
  },
  {
    format: "Microsoft 365 Account",
    packaging: "Account-delivered productivity suite",
    typicalScope: "Cross-platform apps & cloud storage",
    platformNotes: "Supports Windows & macOS desktop workflows",
  },
];

export function BuyingGuidanceSection() {
  return (
    <section id="buying-guidance" className="below-fold-section dg-section dg-section-sage">
      <div className="dg-container">
        <RevealSection>
          <div className="rounded-[28px] border border-[#102B21]/10 bg-[#FFFCF5]/94 p-5 sm:p-8 lg:p-9 shadow-[0_8px_28px_rgba(13,44,31,0.05)]">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[680px]">
                <span className="mono-eyebrow">Buying guidance</span>
                <h2 className="section-heading mt-1 text-[#0D2C1F]">
                  Understanding licence formats
                </h2>
                <p className="mt-2 text-[15px] leading-[1.58] text-[#465D50]">
                  We keep Retail, OEM, DVD, and Digital options separate rather
                  than merging them into ambiguous listings so you always know
                  the exact format you are inspecting.
                </p>
              </div>
              <Link
                href="/support"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#102B21]/14 bg-[#FFFDF6] px-4 py-2 text-[13.5px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors self-start lg:self-end"
              >
                Visit support guide
                <ArrowRight className="h-4 w-4 text-[#227351]" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#102B21]/12 font-mono text-[11px] uppercase tracking-[0.08em] text-[#536358]">
                    <th className="py-3 pr-4 font-medium">Licence format</th>
                    <th className="py-3 px-4 font-medium">Packaging &amp; delivery</th>
                    <th className="py-3 px-4 font-medium">Common use case</th>
                    <th className="py-3 pl-4 font-medium">Catalogue coverage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#102B21]/8 text-[14px]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.format} className="align-top">
                      <td className="py-4 pr-4 font-bold text-[#0D2C1F]">
                        {row.format}
                      </td>
                      <td className="py-4 px-4 text-[#465D50]">{row.packaging}</td>
                      <td className="py-4 px-4 text-[#465D50]">{row.typicalScope}</td>
                      <td className="py-4 pl-4 text-[#465D50]">{row.platformNotes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
