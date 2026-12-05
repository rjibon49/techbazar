import {
  getSafeProductImage,
} from "@/lib/product/images";

import type {
  ProductDetailsImage,
} from "./types";

// ==========================================
// Gallery Configuration
// ==========================================

export const PRODUCT_GALLERY_CONFIG = {
  maxImages: 50,

  zoomScale: 2,

  swipeThreshold: 50,

  mainImageSizes:
    "(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 650px",

  thumbnailSizes: "80px",

  lightboxImageSizes: "95vw",
} as const;

// ==========================================
// Normalize Gallery Images
// ==========================================

export function normalizeGalleryImages(
  images: readonly ProductDetailsImage[],

  productName: string,
): ProductDetailsImage[] {
  const result:
    ProductDetailsImage[] = [];

  const seenUrls =
    new Set<string>();

  for (const image of images) {
    const src =
      getSafeProductImage(
        image.src,
      );

    if (
      !src ||
      seenUrls.has(src)
    ) {
      continue;
    }

    seenUrls.add(src);

    result.push({
      id: image.id,

      src,

      alt:
        image.alt?.trim() ||
        productName,
    });

    if (
      result.length >=
      PRODUCT_GALLERY_CONFIG.maxImages
    ) {
      break;
    }
  }

  return result;
}

// ==========================================
// Normalize Image Index
// ==========================================

export function normalizeGalleryIndex(
  index: number,

  imageCount: number,
): number {
  if (
    !Number.isSafeInteger(imageCount) ||
    imageCount <= 0
  ) {
    return 0;
  }

  if (
    !Number.isSafeInteger(index)
  ) {
    return 0;
  }

  return (
    (
      index % imageCount
    ) + imageCount
  ) % imageCount;
}

// ==========================================
// Previous Image Index
// ==========================================

export function getPreviousGalleryIndex(
  currentIndex: number,

  imageCount: number,
): number {
  return normalizeGalleryIndex(
    currentIndex - 1,

    imageCount,
  );
}

// ==========================================
// Next Image Index
// ==========================================

export function getNextGalleryIndex(
  currentIndex: number,

  imageCount: number,
): number {
  return normalizeGalleryIndex(
    currentIndex + 1,

    imageCount,
  );
}

// ==========================================
// Calculate Zoom Position
// ==========================================

export function calculateZoomPosition(
  clientX: number,

  clientY: number,

  bounds: {
    left: number;

    top: number;

    width: number;

    height: number;
  },
): {
  x: number;

  y: number;
} {
  if (
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    return {
      x: 50,

      y: 50,
    };
  }

  const x =
    (
      (
        clientX - bounds.left
      ) / bounds.width
    ) * 100;

  const y =
    (
      (
        clientY - bounds.top
      ) / bounds.height
    ) * 100;

  return {
    x: Math.min(
      Math.max(x, 0),
      100,
    ),

    y: Math.min(
      Math.max(y, 0),
      100,
    ),
  };
}