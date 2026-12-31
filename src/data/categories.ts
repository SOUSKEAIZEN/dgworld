import type { CategoryInfo, CategorySlug } from "@/types/catalogue";

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "windows",
    name: "Windows",
    shortLabel: "Windows",
    description:
      "Desktop and embedded operating systems across Windows 11, Windows 10, and IoT LTSC editions.",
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
      "Perpetual productivity suites for Windows and macOS across Home & Business, Home & Student, and Professional Plus.",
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
      "Account-based productivity suite offering Word, Excel, PowerPoint, Outlook, OneNote, and OneDrive.",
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
      "Standard and Datacenter server editions across 2016, 2019, 2022, and 2025 infrastructure releases.",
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
      "Diagramming and project planning tools represented in the supplied 2021 Professional collection.",
    editorialIntro:
      "Dedicated technical diagramming and scheduling software pairing Visio Professional 2021 and Project Professional 2021 for Windows.",
    image: "/images/categories/visio-project.webp",
    productFamily: "Visio & Project",
  },
];

export const CATEGORY_MAP: Record<CategorySlug, CategoryInfo> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
) as Record<CategorySlug, CategoryInfo>;
