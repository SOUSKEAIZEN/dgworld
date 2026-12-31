import { ShieldCheck } from "lucide-react";

interface ProductFallbackArtworkProps {
  productName: string;
  family: string;
  edition?: string;
  note?: string;
  compact?: boolean;
}

/**
 * Tasteful typographic artwork shown when an original asset was excluded for
 * security (e.g. exposed COA keys) or is pending clean owner-supplied imagery.
 * Strictly avoids unrelated placeholder photography or orange decorative fills.
 */
export function ProductFallbackArtwork({
  productName,
  family,
  edition,
  note = "Artwork pending redacted packaging photo",
  compact = false,
}: ProductFallbackArtworkProps) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between rounded-[14px] border border-[#227351]/18 bg-gradient-to-br from-[#F7F0DF] via-[#FFF9EB] to-[#DDE9DF]/65 text-[#102B21] ${
        compact ? "p-3.5" : "p-6"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#227351]">
          {family}
        </span>
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#227351]/70" aria-hidden="true" />
      </div>

      <div className="my-auto py-2">
        <p
          className={`font-serif font-medium leading-[1.15] tracking-[-0.025em] text-[#0D2C1F] ${
            compact ? "text-[16px]" : "text-[22px]"
          }`}
        >
          {productName}
        </p>
        {edition ? (
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#465D50]">
            {edition}
          </p>
        ) : null}
      </div>

      <p className="font-mono text-[10px] leading-[1.35] tracking-[0.04em] text-[#536358]">
        {note}
      </p>
    </div>
  );
}
