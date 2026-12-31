import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="dg-container py-16 sm:py-24">
      <div className="surface-opaque mx-auto max-w-[640px] rounded-[32px] p-8 sm:p-12 text-center shadow-[0_18px_50px_rgba(13,44,31,0.08)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DDE9DF] text-[#227351]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <span className="mt-5 block mono-eyebrow">Error 404</span>
        <h1 className="mt-2 font-serif text-[36px] sm:text-[46px] font-medium leading-[1.08] tracking-[-0.035em] text-[#0D2C1F]">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-[440px] text-[15.5px] leading-[1.6] text-[#465D50]">
          The software route or page you requested could not be located. Explore
          our full catalogue or return to the homepage.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="btn-accent inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[14.5px] font-semibold"
          >
            Browse software
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center rounded-full border border-[#102B21]/16 bg-[#FFFCF5] px-6 text-[14.5px] font-semibold text-[#0D2C1F] hover:border-[#227351]"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
