"use client";

import { useState } from "react";

import Image from "next/image";

import {
  Package,
} from "lucide-react";

import type {
  ProductDetailsImage,
} from "@/lib/product-details/types";

interface ProductPrimaryImageProps {
  image?: ProductDetailsImage;

  productName: string;
}

export default function ProductPrimaryImage({
  image,

  productName,
}: ProductPrimaryImageProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const source =
    image?.src;

  const showImage =
    Boolean(source) &&
    source !== failedSrc;

  return (
    <div className="product-details-primary-image">

      {showImage && source ? (

        <Image
          src={source}

          alt={
            image?.alt ||
            productName
          }

          fill

          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 600px"

          loading="eager"

          fetchPriority="high"

          onError={() =>
            setFailedSrc(source)
          }

          className="object-contain p-4"
        />

      ) : (

        <div
          role="img"
          aria-label={`${productName}: image unavailable`}
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-50 text-muted"
        >

          <Package
            size={64}
            strokeWidth={1.2}
            aria-hidden="true"
          />

          <span className="text-sm">

            Image unavailable

          </span>

        </div>

      )}

    </div>
  );
}