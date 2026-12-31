import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/navigation/SiteHeader";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="flex-1 min-h-dvh pt-[78px] sm:pt-[92px]"
      >
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
