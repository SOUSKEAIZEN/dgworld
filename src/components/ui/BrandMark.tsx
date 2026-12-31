import Link from "next/link";
import { siteConfig } from "@/config/site";

interface BrandMarkProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  asLink?: boolean;
  className?: string;
}

export function BrandMark({
  variant = "dark",
  size = "md",
  asLink = true,
  className = "",
}: BrandMarkProps) {
  const textColor = variant === "light" ? "text-[#FFF9EB]" : "text-[#0D2C1F]";
  const markBg = variant === "light" ? "bg-[#97CFB8]/20 border-[#97CFB8]/40" : "bg-[#0D2C1F] border-[#227351]/30";
  const innerAccent = variant === "light" ? "text-[#97CFB8]" : "text-[#FFF9EB]";

  const sizes = {
    sm: { box: "h-7 w-7 text-[11px]", text: "text-[15px]" },
    md: { box: "h-8 w-8 text-[12px]", text: "text-[17px]" },
    lg: { box: "h-10 w-10 text-[14px]", text: "text-[22px]" },
  }[size];

  const content = (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-[10px] border font-serif font-semibold tracking-tight ${markBg} ${innerAccent} ${sizes.box}`}
      >
        DG
      </span>
      <span className={`font-sans font-extrabold tracking-[-0.03em] uppercase ${textColor} ${sizes.text}`}>
        {siteConfig.brandName}
      </span>
    </span>
  );

  if (!asLink) return content;

  return (
    <Link
      href="/"
      className="inline-flex items-center rounded-full py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-4"
      aria-label={`${siteConfig.brandName} — return to homepage`}
    >
      {content}
    </Link>
  );
}
