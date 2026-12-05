"use client";

import { useState } from "react";

import {
  ImageOff,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  HomepageBannerImage,
} from "@/lib/homepage/banners";

interface BannerImageProps {
  desktopImage: HomepageBannerImage;

  mobileImage?: HomepageBannerImage | null;

  alt: string;

  eager?: boolean;

  className?: string;

  fit?: "cover" | "contain";
}

export default function BannerImage({
  desktopImage,
  mobileImage,
  alt,
  eager = false,
  className,
  fit = "cover",
}: BannerImageProps) {
  const [failedImages, setFailedImages] =
    useState<string[]>([]);

  const desktopAvailable =
    !failedImages.includes(
      desktopImage.url,
    );

  const mobileAvailable =
    mobileImage !== null &&
    mobileImage !== undefined &&
    !failedImages.includes(
      mobileImage.url,
    );

  const fallbackImage =
    desktopAvailable
      ? desktopImage
      : mobileAvailable
        ? mobileImage
        : null;

  if (!fallbackImage) {
    return (
      <div
        role="img"
        aria-label={`${alt}: image unavailable`}
        className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-400"
      >
        <ImageOff
          size={40}
          strokeWidth={1.5}
        />
      </div>
    );
  }

  return (
    <picture className="block h-full w-full">

      {mobileAvailable && (
        <source
          media="(max-width: 767px)"
          srcSet={mobileImage.url}
        />
      )}

      {/* Native picture provides responsive art direction. */}
      <img
        src={fallbackImage.url}
        alt={alt}
        width={fallbackImage.width}
        height={fallbackImage.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={
          eager ? "high" : "auto"
        }
        decoding="async"
        onError={(event) => {
          const failedUrl =
            event.currentTarget.currentSrc ||
            fallbackImage.url;

          setFailedImages((previous) =>
            previous.includes(failedUrl)
              ? previous
              : [...previous, failedUrl],
          );
        }}
        className={cn(
          "block h-full w-full",

          fit === "contain"
            ? "object-contain"
            : "object-cover",

          className,
        )}
      />

    </picture>
  );
}