"use client";

import { useState } from "react";
import Image from "next/image";
import { ProductFallbackArtwork } from "./ProductFallbackArtwork";

interface SmartProductImageProps {
  src: string | null | undefined;
  alt: string;
  productName: string;
  family: string;
  edition?: string;
  sizes?: string;
  priority?: boolean;
  compactFallback?: boolean;
  className?: string;
}

export function SmartProductImage({
  src,
  alt,
  productName,
  family,
  edition,
  sizes = "(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 280px",
  priority = false,
  compactFallback = false,
  className = "",
}: SmartProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <ProductFallbackArtwork
        productName={productName}
        family={family}
        edition={edition}
        compact={compactFallback}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "low"}
      onError={() => setHasError(true)}
      className={`object-contain p-2 ${className}`}
    />
  );
}
