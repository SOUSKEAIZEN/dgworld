import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { AuthExperience } from "@/components/auth/AuthExperience";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip auth-immersive-bg">
      {/* Immersive Ambient Mesh & Delicate Architectural Geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="auth-mesh-blob-a absolute -top-24 -left-16 h-[420px] w-[420px] rounded-full bg-[#97CFB8]/30 blur-3xl" />
        <div className="auth-mesh-blob-b absolute -bottom-28 -right-12 h-[460px] w-[460px] rounded-full bg-[#227351]/14 blur-3xl" />
        <div className="hidden lg:block absolute top-1/2 left-[24%] h-[360px] w-[360px] -translate-y-1/2 rounded-full bg-[#227351]/10 blur-3xl" />

        {/* Translucent geometric framing arcs around the showroom perimeter */}
        <div className="auth-geo-shape hidden md:block absolute top-[11%] left-[4%] h-44 w-44 rounded-[36px] -rotate-12 opacity-65" />
        <div className="auth-geo-shape hidden md:block absolute bottom-[9%] right-[5%] h-52 w-52 rounded-full opacity-55" />
        <div className="auth-geo-shape hidden lg:block absolute top-[16%] right-[9%] h-28 w-28 rounded-[24px] rotate-12 opacity-50" />
      </div>

      <header className="relative z-10 w-full shrink-0 py-2.5 sm:py-3.5">
        <div className="dg-container flex items-center justify-between gap-4">
          <BrandMark size="sm" />
          <Link
            href="/shop"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#102B21]/14 bg-[#FFFDF6]/95 px-3.5 text-[13px] font-semibold text-[#0D2C1F] shadow-[0_4px_14px_rgba(13,44,31,0.06)] hover:border-[#227351] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#227351]" aria-hidden="true" />
            Return to store
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="relative z-10 flex flex-1 items-center justify-center px-3 pt-1 pb-3 sm:px-6 sm:pb-5"
      >
        <Suspense
          fallback={
            <div className="h-[520px] w-full max-w-[1040px] rounded-[24px] sm:rounded-[30px] border border-[#102B21]/10 bg-[#FFFDF6]" />
          }
        >
          <AuthExperience />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
