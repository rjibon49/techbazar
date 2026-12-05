"use client";

import { useState } from "react";

import Image from "next/image";

import {
  Package,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

import type {
  ProductDetailsImage,
} from "@/lib/product-details/types";

// ==========================================
// Component Props
// ==========================================

interface ProductGalleryImageProps {
  image?: ProductDetailsImage;

  productName: string;

  sizes: string;

  eager?: boolean;

  highPriority?: boolean;

  thumbnail?: boolean;

  className?: string;

  imageClassName?: string;
}

// ==========================================
// Reusable Product Gallery Image
// ==========================================

export default function ProductGalleryImage({
  image,

  productName,

  sizes,

  eager = false,

  highPriority = false,

  thumbnail = false,

  className,

  imageClassName,
}: ProductGalleryImageProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const source =
    getSafeProductImage(
      image?.src,
    );

  const alt =
    image?.alt?.trim() ||
    productName;

  const showImage =
    Boolean(source) &&
    source !== failedSrc;

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden",

        className,
      )}
    >

      {showImage && source ? (

        <Image
          src={source}

          alt={alt}

          fill

          sizes={sizes}

          loading={
            eager
              ? "eager"
              : "lazy"
          }

          fetchPriority={
            highPriority
              ? "high"
              : "auto"
          }

          unoptimized={
            isWordPressCdnImage(
              source,
            )
          }

          onError={() =>
            setFailedSrc(source)
          }

          className={cn(
            "object-contain",

            imageClassName,
          )}
        />

      ) : (

        <div
          role="img"

          aria-label={`${productName}: image unavailable`}

          className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-50 text-muted"
        >

          <Package
            size={
              thumbnail
                ? 22
                : 56
            }

            strokeWidth={1.4}

            aria-hidden="true"
          />

          {!thumbnail && (

            <span className="text-xs md:text-sm">

              Image unavailable

            </span>

          )}

        </div>

      )}

    </div>
  );
}