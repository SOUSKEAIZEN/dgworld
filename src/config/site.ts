export const siteConfig = {
  brandName: "DG World",
  brandTagline: "Software curated around how you work.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  locale: "en-IN",
  currency: "INR",
  country: "India",
  support: {
    statusLabel: "Owner contact details pending verification",
    supportHoursNote: "Support contact details will be published here once confirmed by the store owner.",
    emailPlaceholder: "Configured prior to commercial launch",
  },
  metadata: {
    titleTemplate: "%s | DG World",
    defaultTitle: "DG World — Software Storefront for Windows, Office & Server",
    defaultDescription:
      "Explore operating systems, productivity suites, Microsoft 365, Visio & Project, and Windows Server editions curated for desktop, Mac, and enterprise workflows in India.",
  },
} as const;
