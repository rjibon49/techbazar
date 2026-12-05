"use client";

import { useState } from "react";

import Image from "next/image";

import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

interface ProductImageProps {
  src?: string | null;

  alt: string;

  className?: string;

  imageClassName?: string;

  eager?: boolean;

  sizes?: string;

  aspectRatio?:
    | "square"
    | "portrait"
    | "landscape";

  fit?: "contain" | "cover";
}

export default function ProductImage({
  src,

  alt,

  className,

  imageClassName,

  eager = false,

  sizes =
    "(max-width: 767px) 50vw, (max-width: 1279px) 25vw, 17vw",

  aspectRatio = "square",

  fit = "contain",
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const safeSrc =
    getSafeProductImage(src);

  const showFallback =
    !safeSrc ||
    failedSrc === safeSrc;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-white",

        aspectRatio === "square" &&
          "aspect-square",

        aspectRatio === "portrait" &&
          "aspect-[3/4]",

        aspectRatio === "landscape" &&
          "aspect-[4/3]",

        className,
      )}
    >
      {showFallback ? (
        <div
          role="img"
          aria-label={`${alt}: image unavailable`}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 text-slate-400"
        >
          <ImageOff
            size={32}
            strokeWidth={1.5}
            aria-hidden="true"
          />

          <span className="text-xs">
            No Image Available
          </span>
        </div>
      ) : (
        <Image
          src={safeSrc}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          unoptimized={
            isWordPressCdnImage(safeSrc)
          }
          onError={() =>
            setFailedSrc(safeSrc)
          }
          className={cn(
            fit === "contain"
              ? "object-contain"
              : "object-cover",

            imageClassName,
          )}
        />
      )}
    </div>
  );
}