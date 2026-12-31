export interface FaqEntry {
  id: string;
  category: "Licensing" | "Platforms" | "Ordering & Demo" | "Delivery";
  question: string;
  answer: string;
}

export const STORE_FAQS: FaqEntry[] = [
  {
    id: "fpp-vs-oem",
    category: "Licensing",
    question: "What is the difference between Retail (FPP), OEM, and Digital variants?",
    answer:
      "Retail (FPP) listings refer to full packaged software editions with retail media or USB packaging. OEM System Builder packs are intended for system builders assembling or installing on a PC or server. Digital variants represent electronic delivery formats (online, offline, or email-bound) depending on the specific product selected.",
  },
  {
    id: "office-mac-compatibility",
    category: "Platforms",
    question: "Which Microsoft Office editions work on macOS?",
    answer:
      "Office Home & Business 2019, 2021, and 2024 Retail (FPP) editions indicate 1 PC/Mac compatibility on their packaging, alongside dedicated macOS Digital variants for Home & Business 2016, 2019, 2021, and 2024. Office Professional Plus and Office Home & Student 2019 in this catalogue are for Windows PCs only.",
  },
  {
    id: "email-bind-vs-offline",
    category: "Licensing",
    question: "How do Email-Bound, Online, and Offline Office variants differ?",
    answer:
      "We preserve each supplied variant separately because activation workflows differ: Email-Bound variants link to an account email, Online variants activate over an internet connection, and Offline variants are listed as separate SKUs matching the supplied archive folders. Exact activation documentation will be verified prior to commercial launch.",
  },
  {
    id: "demo-pricing-status",
    category: "Ordering & Demo",
    question: "Are the displayed INR prices and checkout final commercial rates?",
    answer:
      "No. While demo pricing is enabled for storefront testing, sample INR figures are strictly illustrative placeholders. Online payments are currently disabled, and no real transactions or licence keys are issued during this preview.",
  },
  {
    id: "server-editions",
    category: "Platforms",
    question: "How should I choose between Windows Server Standard and Datacenter?",
    answer:
      "Windows Server Standard and Datacenter target different virtualization densities and server infrastructure scopes across 2016, 2019, 2022, and 2025 releases. Both physical OEM DVD packs and Digital variants are catalogued separately where confirmed by our product archive.",
  },
  {
    id: "delivery-timeline",
    category: "Delivery",
    question: "How are digital and boxed items handled once live checkout launches?",
    answer:
      "Physical boxed (FPP/DVD) variants and digital variants are catalogued separately. Confirmed fulfilment timelines, shipping coverage, and electronic dispatch terms will be published in our Delivery Policy once store operations are finalized.",
  },
];
