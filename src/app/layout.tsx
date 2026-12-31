import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Mono, Manrope } from "next/font/google";
import { featureFlags } from "@/config/features";
import { siteConfig } from "@/config/site";
import { BasketFlightLayer } from "@/components/basket/BasketFlightLayer";
import { MiniBasketDrawer } from "@/components/basket/MiniBasketDrawer";
import { ToastStack } from "@/components/basket/ToastStack";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.metadata.defaultTitle,
    template: siteConfig.metadata.titleTemplate,
  },
  description: siteConfig.metadata.defaultDescription,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.brandName,
    title: siteConfig.metadata.defaultTitle,
    description: siteConfig.metadata.defaultDescription,
  },
  robots: featureFlags.indexingEnabled
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFF9EB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${fraunces.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <body className="ambient-grain relative flex min-h-dvh flex-col font-sans antialiased selection:bg-[#97CFB8]/45 selection:text-[#0D2C1F]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#0D2C1F] focus:px-5 focus:py-2.5 focus:text-[14px] focus:font-semibold focus:text-[#FFF9EB]"
        >
          Skip to main content
        </a>

        <SiteHeader />

        <main
          id="main-content"
          className="flex-1 min-h-dvh pt-[88px] sm:pt-[108px]"
        >
          {children}
        </main>

        <SiteFooter />

        <SearchOverlay />
        <MiniBasketDrawer />
        <BasketFlightLayer />
        <ToastStack />
      </body>
    </html>
  );
}
