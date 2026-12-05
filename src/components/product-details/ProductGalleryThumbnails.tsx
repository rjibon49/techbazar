"use client";

import {
  useEffect,
  useRef,
} from "react";

import { cn } from "@/lib/utils";

import ProductGalleryImage from
  "./ProductGalleryImage";

import {
  PRODUCT_GALLERY_CONFIG,
} from "@/lib/product-details/gallery";

import type {
  ProductDetailsImage,
} from "@/lib/product-details/types";

// ==========================================
// Component Props
// ==========================================

interface ProductGalleryThumbnailsProps {
  images: ProductDetailsImage[];

  productName: string;

  activeIndex: number;

  onSelect: (
    index: number,
  ) => void;

  className?: string;
}

// ==========================================
// Product Gallery Thumbnails
// ==========================================

export default function ProductGalleryThumbnails({
  images,

  productName,

  activeIndex,

  onSelect,

  className,
}: ProductGalleryThumbnailsProps) {
  const containerRef =
    useRef<HTMLDivElement>(null);

  // ========================================
  // Keep Selected Thumbnail Visible
  // ========================================

  useEffect(() => {
    const container =
      containerRef.current;

    if (!container) {
      return;
    }

    const activeButton =
      container.querySelector<HTMLButtonElement>(
        `[data-gallery-index="${activeIndex}"]`,
      );

    if (!activeButton) {
      return;
    }

    const containerBounds =
      container.getBoundingClientRect();

    const buttonBounds =
      activeButton.getBoundingClientRect();

    if (
      buttonBounds.left <
      containerBounds.left
    ) {
      container.scrollBy({
        left:
          buttonBounds.left -
          containerBounds.left -
          8,

        behavior: "auto",
      });
    } else if (
      buttonBounds.right >
      containerBounds.right
    ) {
      container.scrollBy({
        left:
          buttonBounds.right -
          containerBounds.right +
          8,

        behavior: "auto",
      });
    }
  }, [activeIndex]);

  if (images.length <= 1) {
    return null;
  }

  return (
    <div
      ref={containerRef}

      role="group"

      aria-label="Product image thumbnails"

      className={cn(
        "product-gallery-thumbnails",

        className,
      )}
    >

      {images.map((image, index) => {
        const active =
          index === activeIndex;

        return (
          <button
            key={image.src}

            type="button"

            data-gallery-index={index}

            aria-label={`Show image ${index + 1} of ${images.length}: ${image.alt}`}

            aria-pressed={active}

            onClick={() =>
              onSelect(index)
            }

            className={cn(
              "product-gallery-thumbnail",

              active &&
                "product-gallery-thumbnail-active",
            )}
          >

            <ProductGalleryImage
              image={image}

              productName={
                productName
              }

              sizes={
                PRODUCT_GALLERY_CONFIG
                  .thumbnailSizes
              }

              thumbnail

              imageClassName="p-1.5"
            />

          </button>
        );
      })}

    </div>
  );
}