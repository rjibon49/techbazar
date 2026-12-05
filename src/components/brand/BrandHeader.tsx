"use client";

import { useState } from "react";

import Image from "next/image";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

import type {
  BrandArchive,
} from "@/lib/brand/types";

interface BrandHeaderProps {
  brand: BrandArchive;
}

export default function BrandHeader({
  brand,
}: BrandHeaderProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const source =
    getSafeProductImage(
      brand.image,
    );

  const showImage =
    source !== null &&
    source !== failedSrc;

  return (
    <header className="brand-archive-header">

      {/* Brand Logo */}

      <div className="brand-archive-logo">

        {showImage ? (
          <Image
            src={source}
            alt={brand.imageAlt}
            fill
            sizes="180px"
            unoptimized={
              isWordPressCdnImage(source)
            }
            onError={() =>
              setFailedSrc(source)
            }
            className="object-contain p-4"
          />
        ) : (
          <span className="break-words px-3 text-center text-lg font-bold text-foreground">
            {brand.name}
          </span>
        )}

      </div>

      {/* Brand Information */}

      <div className="min-w-0 flex-1">

        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">

          {brand.name}

        </h1>

        <p className="mt-2 max-w-3xl break-words text-sm leading-6 text-muted">

          {brand.description ||
            `Explore our collection of ${brand.name} products.`}

        </p>

      </div>

    </header>
  );
}