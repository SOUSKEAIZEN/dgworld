import type { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, ChevronRight } from "lucide-react";

interface EditorialPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbs: Array<{ label: string; href?: string }>;
  ownerReviewNotice?: string;
  children: ReactNode;
}

export function EditorialPageShell({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  ownerReviewNotice,
  children,
}: EditorialPageShellProps) {
  return (
    <div className="dg-container pt-3 pb-12 sm:pt-4 sm:pb-14">
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#465D50]">
          {breadcrumbs.map((crumb, idx) => (
            <li key={crumb.label} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-[#536358]" aria-hidden="true" />
              )}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-[#0D2C1F]">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-[#0D2C1F]">{crumb.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <header className="max-w-[780px] border-b border-[#102B21]/10 pb-8">
        <span className="mono-eyebrow">{eyebrow}</span>
        <h1 className="section-heading mt-1.5 text-[#0D2C1F]">{title}</h1>
        <p className="mt-3 text-[16px] leading-[1.65] text-[#465D50]">
          {subtitle}
        </p>
      </header>

      {ownerReviewNotice && (
        <div className="mt-6 flex max-w-[820px] items-start gap-3 rounded-[18px] border border-[#227351]/24 bg-[#DDE9DF]/65 p-4 text-[14px] text-[#0D2C1F]">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#227351]"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold">Draft policy — pending owner review</p>
            <p className="mt-0.5 text-[#465D50]">{ownerReviewNotice}</p>
          </div>
        </div>
      )}

      <div className="mt-8 max-w-[820px] space-y-6 text-[15.5px] leading-[1.7] text-[#465D50]">
        {children}
      </div>
    </div>
  );
}
