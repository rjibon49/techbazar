"use client";

import { useState } from "react";

import Link from "next/link";

import Image from "next/image";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

interface FooterBrandProps {
  siteName: string;

  logo?: string | null;

  description?: string;
}

export default function FooterBrand({
  siteName,

  logo,

  description,
}: FooterBrandProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  const safeLogo =
    getSafeProductImage(logo);

  const showLogo =
    safeLogo &&
    failedSrc !== safeLogo;

  return (
    <div className="min-w-0">

      <Link
        href="/"
        aria-label={`${siteName} homepage`}
        className="inline-flex max-w-full items-center"
      >

        {showLogo ? (

          <Image
            src={safeLogo}
            alt={siteName}
            width={220}
            height={80}
            sizes="220px"
            unoptimized={
              isWordPressCdnImage(safeLogo)
            }
            onError={() =>
              setFailedSrc(safeLogo)
            }
            className="h-auto max-h-20 w-auto max-w-[220px] object-contain"
          />

        ) : (

          <span className="footer-heading text-2xl font-bold tracking-tight">
            {siteName || "TechBazar"}
          </span>

        )}

      </Link>

      {description && (
        <p className="footer-text mt-4 whitespace-pre-line text-sm leading-7">

          {description}

        </p>
      )}

    </div>
  );
}