import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="w-full shrink-0 py-3 sm:py-3.5">
        <div className="dg-container flex items-center justify-between gap-4">
          <BrandMark size="sm" />
          <Link
            href="/shop"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#102B21]/14 bg-[#FFFDF6] px-3.5 text-[13px] font-semibold text-[#0D2C1F] hover:border-[#227351] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#227351]" aria-hidden="true" />
            Return to store
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 pt-1 pb-4 sm:px-6 sm:pb-6"
      >
        {children}
      </main>
    </div>
  );
}
