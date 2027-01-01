import type { CategoryInfo, CategorySlug } from "@/types/catalogue";

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "windows",
    name: "Windows",
    shortLabel: "Windows",
    description:
      "Windows 11, Windows 10 & IoT LTSC operating systems.",
    editorialIntro:
      "Choose between Retail Full Packaged Products, System Builder OEM packs, Digital licences, and long-term IoT editions verified from our product archive.",
    image: "/images/categories/windows.webp",
    productFamily: "Microsoft Windows",
  },
  {
    slug: "office",
    name: "Microsoft Office",
    shortLabel: "Office",
    description:
      "Perpetual Office suites for Windows and macOS.",
    editorialIntro:
      "Compare single-purchase Office suites across 2016, 2019, 2021, and 2024 releases with retail box, DVD pack, email-bound, online, and offline options.",
    image: "/images/categories/office.webp",
    productFamily: "Microsoft Office",
  },
  {
    slug: "microsoft-365",
    name: "Microsoft 365",
    shortLabel: "Microsoft 365",
    description:
      "Word, Excel, PowerPoint & OneDrive by account.",
    editorialIntro:
      "Explore our Microsoft 365 Account listing tailored for multi-application productivity workflows.",
    image: "/images/categories/microsoft-365.webp",
    productFamily: "Microsoft 365",
  },
  {
    slug: "windows-server",
    name: "Windows Server",
    shortLabel: "Server",
    description:
      "Standard & Datacenter server software (2016–2025).",
    editorialIntro:
      "Select Standard or Datacenter licensing in OEM System Builder DVD packs or Digital delivery formats based on your server environment.",
    image: "/images/categories/windows-server.webp",
    productFamily: "Windows Server",
  },
  {
    slug: "visio-project",
    name: "Visio & Project",
    shortLabel: "Visio & Project",
    description:
      "Professional 2021 diagramming and scheduling tools.",
    editorialIntro:
      "Dedicated technical diagramming and scheduling software pairing Visio Professional 2021 and Project Professional 2021 for Windows.",
    image: "/images/categories/visio-project.webp",
    productFamily: "Visio & Project",
  },
];

export const CATEGORY_MAP: Record<CategorySlug, CategoryInfo> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
) as Record<CategorySlug, CategoryInfo>;
