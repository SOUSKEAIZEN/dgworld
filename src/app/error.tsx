"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="dg-container py-16 sm:py-24">
      <div className="mx-auto max-w-[600px] rounded-[28px] border border-[#102B21]/12 bg-[#FFFCF5] p-8 sm:p-10 text-center">
        <span className="mono-eyebrow">Unexpected error</span>
        <h1 className="mt-2 font-serif text-[32px] text-[#0D2C1F]">
          Something went wrong loading this view
        </h1>
        <p className="mt-2.5 text-[15px] text-[#465D50]">
          You can try reloading this page or return to the main storefront.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn-accent inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-[14px] font-semibold cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#102B21]/16 bg-[#FFF9EB] px-6 text-[14px] font-semibold text-[#0D2C1F]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
