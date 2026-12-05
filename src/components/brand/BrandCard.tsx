"use client";

import { useState } from "react";

import Link from "next/link";

import Image from "next/image";

import {
  cn,
} from "@/lib/utils";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

import type {
  HomepageBrand,
} from "@/lib/homepage/brands";

interface BrandCardProps {
  brand: HomepageBrand;

  showCount?: boolean;

  className?: string;
}

export default function BrandCard({
  brand,

  showCount = false,

  className,
}: BrandCardProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const safeImage =
    getSafeProductImage(
      brand.image,
    );

  const showLogo =
    safeImage !== null &&
    safeImage !== failedSrc;

  return (
    <Link
      href={brand.href}
      prefetch={false}
      aria-label={`Explore ${brand.name} products`}
      className={cn(
        "brand-card group",

        "flex h-full min-w-0 flex-col items-center",

        "rounded-lg border border-border bg-surface",

        "p-3 text-center md:p-4",

        "transition-colors duration-200",

        "hover:border-primary/50",

        className,
      )}
    >

      {/* Brand Logo */}

      <div className="relative flex h-20 w-full items-center justify-center overflow-hidden md:h-24">

        {showLogo ? (

          <Image
            src={safeImage}
            alt={brand.imageAlt}
            fill
            sizes="(max-width: 767px) 150px, 180px"
            loading="lazy"
            unoptimized={
              isWordPressCdnImage(
                safeImage,
              )
            }
            onError={() =>
              setFailedSrc(safeImage)
            }
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />

        ) : (

          <span className="break-words px-2 text-center text-lg font-bold text-foreground md:text-xl">

            {brand.name}

          </span>

        )}

      </div>

      {/* Brand Name */}

      <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-5 text-foreground group-hover:text-primary">

        {brand.name}

      </h3>

      {/* Optional Product Count */}

      {showCount && (
        <p className="mt-1 text-xs text-muted">

          {brand.count.toLocaleString("en-BD")}

          {" "}

          {brand.count === 1
            ? "Product"
            : "Products"}

        </p>
      )}

    </Link>
  );
}