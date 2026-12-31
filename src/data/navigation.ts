export interface NavLinkItem {
  label: string;
  href: string;
  hasMegaMenu?: boolean;
}

export const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "All Software", href: "/shop", hasMegaMenu: true },
  { label: "Windows", href: "/category/windows" },
  { label: "Office", href: "/category/office" },
  { label: "Windows Server", href: "/category/windows-server" },
  { label: "Support", href: "/support" },
];

export const MEGA_MENU_CATEGORIES = [
  {
    slug: "windows",
    title: "Microsoft Windows",
    subtitle: "Operating systems for PCs & embedded devices",
    href: "/category/windows",
    highlights: [
      { label: "Windows 11 Pro", href: "/product/windows-11-pro" },
      { label: "Windows 11 Home", href: "/product/windows-11-home" },
      { label: "Windows 10 Pro", href: "/product/windows-10-pro" },
      { label: "Windows 11 IoT LTSC 2024", href: "/product/windows-11-iot-ltsc-2024" },
    ],
  },
  {
    slug: "office",
    title: "Microsoft Office",
    subtitle: "Perpetual productivity for Windows & macOS",
    href: "/category/office",
    highlights: [
      { label: "Office Home & Business 2024", href: "/product/office-home-business-2024" },
      { label: "Office Professional Plus 2024", href: "/product/office-pro-plus-2024" },
      { label: "Office Professional Plus 2021", href: "/product/office-pro-plus-2021" },
      { label: "Office Home & Student 2019", href: "/product/office-home-student-2019" },
    ],
  },
  {
    slug: "windows-server",
    title: "Windows Server",
    subtitle: "Standard & Datacenter server platforms",
    href: "/category/windows-server",
    highlights: [
      { label: "Windows Server 2025 Datacenter", href: "/product/windows-server-2025-datacenter" },
      { label: "Windows Server 2025 Standard", href: "/product/windows-server-2025-standard" },
      { label: "Windows Server 2022 Datacenter", href: "/product/windows-server-2022-datacenter" },
      { label: "Windows Server 2019 Standard", href: "/product/windows-server-2019-standard" },
    ],
  },
  {
    slug: "microsoft-365",
    title: "Microsoft 365 & Planning",
    subtitle: "Account delivery, Visio & Project suites",
    href: "/category/microsoft-365",
    highlights: [
      { label: "Microsoft 365 Account", href: "/product/microsoft-365-account" },
      { label: "Visio & Project Pro 2021", href: "/product/visio-project-professional-2021" },
      { label: "All Visio & Project", href: "/category/visio-project" },
    ],
  },
];

export const FOOTER_COLUMNS = {
  discover: [
    { label: "Explore all software", href: "/shop" },
    { label: "Software finder", href: "/#software-finder" },
    { label: "Compare editions", href: "/#buying-guidance" },
  ],
  shop: [
    { label: "All software", href: "/shop" },
    { label: "Windows", href: "/category/windows" },
    { label: "Office", href: "/category/office" },
    { label: "Microsoft 365", href: "/category/microsoft-365" },
    { label: "Windows Server", href: "/category/windows-server" },
    { label: "Visio and Project", href: "/category/visio-project" },
  ],
  care: [
    { label: "Help centre", href: "/support" },
    { label: "Frequently asked questions", href: "/faq" },
    { label: "My account", href: "/account" },
    { label: "Wishlist", href: "/wishlist" },
    { label: "Shopping basket", href: "/cart" },
  ],
  info: [
    { label: "About us", href: "/about" },
    { label: "Privacy policy", href: "/privacy-policy" },
    { label: "Terms and conditions", href: "/terms" },
    { label: "Refund policy", href: "/refund-policy" },
    { label: "Delivery policy", href: "/delivery-policy" },
  ],
} as const;
