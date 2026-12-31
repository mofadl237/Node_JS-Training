"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface IProps {
  src: string | null;
  alt: string;
  sizes: string;
  className?: string;
  preload?: boolean;
  fallbackLabel?: string;
}

export const StoreImage = ({ src, alt, sizes, className, preload, fallbackLabel }: IProps) => {
  // 1- state
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // 3- render
  if (!src || failedSrc === src) {
    return (
      <div className={cn("absolute inset-0 flex items-center justify-center bg-surface-2", fallbackLabel && "flex-col gap-2 p-4 text-center", className)}>
        <ImageOff aria-hidden="true" className="size-8 text-ink-soft" />
        {fallbackLabel ? <p role="status" className="text-sm text-ink-soft">{fallbackLabel}</p> : null}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      decoding="async"
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
};
