"use client";

import {
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type TouchEvent,
  type KeyboardEvent,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
} from "lucide-react";

import ProductGalleryImage from
  "./ProductGalleryImage";

import ProductGalleryThumbnails from
  "./ProductGalleryThumbnails";

import ProductGalleryLightbox from
  "./ProductGalleryLightbox";

import {
  PRODUCT_GALLERY_CONFIG,

  normalizeGalleryImages,

  normalizeGalleryIndex,

  getPreviousGalleryIndex,

  getNextGalleryIndex,

  calculateZoomPosition,
} from "@/lib/product-details/gallery";

import type {
  ProductDetailsImage,
} from "@/lib/product-details/types";

// ==========================================
// Component Props
// ==========================================

interface ProductGalleryProps {
  images: ProductDetailsImage[];

  productName: string;
}

// ==========================================
// Product Gallery
// ==========================================

export default function ProductGallery({
  images,

  productName,
}: ProductGalleryProps) {
  // ========================================
  // Normalize Images
  // ========================================

  const galleryImages =
    useMemo(
      () =>
        normalizeGalleryImages(
          images,

          productName,
        ),

      [images, productName],
    );

  const imageCount =
    galleryImages.length;

  // ========================================
  // Gallery State
  // ========================================

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [lightboxOpen, setLightboxOpen] =
    useState(false);

  const [hoverZoom, setHoverZoom] =
    useState(false);

  const [zoomPosition, setZoomPosition] =
    useState({
      x: 50,

      y: 50,
    });

  const activeIndex =
    normalizeGalleryIndex(
      selectedIndex,

      imageCount,
    );

  const activeImage =
    galleryImages[activeIndex];

  const multipleImages =
    imageCount > 1;

  // ========================================
  // Touch State
  // ========================================

  const touchStart =
    useRef<{
      x: number;

      y: number;
    } | null>(null);

  const suppressClick =
    useRef(false);

  // ========================================
  // Reset Zoom
  // ========================================

  function resetZoom() {
    setHoverZoom(false);

    setZoomPosition({
      x: 50,

      y: 50,
    });
  }

  // ========================================
  // Select Image
  // ========================================

  function selectImage(
    index: number,
  ) {
    resetZoom();

    setSelectedIndex(
      normalizeGalleryIndex(
        index,

        imageCount,
      ),
    );
  }

  // ========================================
  // Previous Image
  // ========================================

  function previousImage() {
    resetZoom();

    setSelectedIndex(
      (previous) =>
        getPreviousGalleryIndex(
          previous,

          imageCount,
        ),
    );
  }

  // ========================================
  // Next Image
  // ========================================

  function nextImage() {
    resetZoom();

    setSelectedIndex(
      (previous) =>
        getNextGalleryIndex(
          previous,

          imageCount,
        ),
    );
  }

  // ========================================
  // Desktop Hover Zoom
  // ========================================

  function handleMouseEnter() {
    if (!activeImage) {
      return;
    }

    const supportsHover =
      window.matchMedia(
        "(hover: hover) and (pointer: fine)",
      ).matches;

    const prefersReducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

    if (
      supportsHover &&
      !prefersReducedMotion
    ) {
      setHoverZoom(true);
    }
  }

  function handleMouseMove(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    if (!hoverZoom) {
      return;
    }

    const bounds =
      event.currentTarget
        .getBoundingClientRect();

    setZoomPosition(
      calculateZoomPosition(
        event.clientX,

        event.clientY,

        bounds,
      ),
    );
  }

  // ========================================
  // Open Fullscreen Lightbox
  // ========================================

  function openLightbox() {
    if (!activeImage) {
      return;
    }

    resetZoom();

    setLightboxOpen(true);
  }

  function handleImageClick(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    if (
      suppressClick.current &&
      event.detail !== 0
    ) {
      suppressClick.current =
        false;

      return;
    }

    suppressClick.current =
      false;

    openLightbox();
  }

  // ========================================
  // Keyboard Navigation
  // ========================================

  function handleKeyDown(
    event: KeyboardEvent<HTMLElement>,
  ) {
    if (
      lightboxOpen ||
      !multipleImages ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    if (
      event.key === "ArrowLeft"
    ) {
      event.preventDefault();

      previousImage();
    }

    if (
      event.key === "ArrowRight"
    ) {
      event.preventDefault();

      nextImage();
    }
  }

  // ========================================
  // Touch Swipe Navigation
  // ========================================

  function handleTouchStart(
    event: TouchEvent<HTMLButtonElement>,
  ) {
    suppressClick.current =
      false;

    if (
      event.touches.length !== 1
    ) {
      touchStart.current =
        null;

      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,

      y: event.touches[0].clientY,
    };
  }

  function handleTouchEnd(
    event: TouchEvent<HTMLButtonElement>,
  ) {
    const start =
      touchStart.current;

    touchStart.current = null;

    if (
      !start ||
      !multipleImages
    ) {
      return;
    }

    const touch =
      event.changedTouches[0];

    if (!touch) {
      return;
    }

    const deltaX =
      touch.clientX - start.x;

    const deltaY =
      touch.clientY - start.y;

    if (
      Math.abs(deltaX) <
        PRODUCT_GALLERY_CONFIG
          .swipeThreshold ||

      Math.abs(deltaX) <=
        Math.abs(deltaY)
    ) {
      return;
    }

    suppressClick.current =
      true;

    if (deltaX > 0) {
      previousImage();
    } else {
      nextImage();
    }
  }

  // ========================================
  // Empty Gallery Fallback
  // ========================================

  if (!imageCount) {
    return (
      <div className="product-details-primary-image">

        <ProductGalleryImage
          productName={
            productName
          }

          sizes={
            PRODUCT_GALLERY_CONFIG
              .mainImageSizes
          }
        />

      </div>
    );
  }

  // ========================================
  // Gallery Rendering
  // ========================================

  return (
    <section
      aria-label={`${productName} image gallery`}

      className="product-gallery"

      onKeyDown={
        handleKeyDown
      }
    >

      {/* Main Gallery Stage */}

      <div className="product-gallery-stage">

        {/* Main Image and Hover Zoom */}

        <button
          type="button"

          aria-label={`Open full-size image ${activeIndex + 1} of ${imageCount}`}

          className="product-gallery-main-button"

          onClick={
            handleImageClick
          }

          onMouseEnter={
            handleMouseEnter
          }

          onMouseMove={
            handleMouseMove
          }

          onMouseLeave={
            resetZoom
          }

          onTouchStart={
            handleTouchStart
          }

          onTouchEnd={
            handleTouchEnd
          }

          onTouchCancel={() => {
            touchStart.current =
              null;

            suppressClick.current =
              false;
          }}
        >

          <div
            className="product-gallery-image-transform"

            style={{
              transform:
                hoverZoom
                  ? `scale(${PRODUCT_GALLERY_CONFIG.zoomScale})`
                  : "scale(1)",

              transformOrigin:
                `${zoomPosition.x}% ${zoomPosition.y}%`,
            }}
          >

            <ProductGalleryImage
              key={
                activeImage?.src
              }

              image={
                activeImage
              }

              productName={
                productName
              }

              sizes={
                PRODUCT_GALLERY_CONFIG
                  .mainImageSizes
              }

              eager

              highPriority={
                activeIndex === 0
              }

              imageClassName="p-4 md:p-6"
            />

          </div>

        </button>

        {/* Fullscreen Button */}

        <button
          type="button"

          onClick={
            openLightbox
          }

          aria-label="Expand product image"

          title="View full-size image"

          className="product-gallery-expand"
        >

          <Maximize2
            size={19}

            aria-hidden="true"
          />

        </button>

        {/* Previous Image Button */}

        {multipleImages && (

          <button
            type="button"

            onClick={
              previousImage
            }

            aria-label="Previous product image"

            className="product-gallery-arrow product-gallery-arrow-left"
          >

            <ChevronLeft
              size={24}

              aria-hidden="true"
            />

          </button>

        )}

        {/* Next Image Button */}

        {multipleImages && (

          <button
            type="button"

            onClick={
              nextImage
            }

            aria-label="Next product image"

            className="product-gallery-arrow product-gallery-arrow-right"
          >

            <ChevronRight
              size={24}

              aria-hidden="true"
            />

          </button>

        )}

        {/* Image Counter */}

        {multipleImages && (

          <span
            aria-live="polite"

            className="product-gallery-counter"
          >

            {activeIndex + 1} / {imageCount}

          </span>

        )}

      </div>

      {/* Gallery Hint */}

      <div className="product-gallery-hint">

        <ZoomIn
          size={15}

          aria-hidden="true"
        />

        <span className="product-gallery-desktop-hint">

          Hover to zoom. Click to enlarge.

        </span>

        <span className="product-gallery-mobile-hint">

          Tap to enlarge. Swipe to browse images.

        </span>

      </div>

      {/* Thumbnail Navigation */}

      <ProductGalleryThumbnails
        images={
          galleryImages
        }

        productName={
          productName
        }

        activeIndex={
          activeIndex
        }

        onSelect={
          selectImage
        }
      />

      {/* Fullscreen Image Viewer */}

      <ProductGalleryLightbox
        open={
          lightboxOpen
        }

        onOpenChange={
          setLightboxOpen
        }

        images={
          galleryImages
        }

        productName={
          productName
        }

        activeIndex={
          activeIndex
        }

        onSelect={
          selectImage
        }

        onPrevious={
          previousImage
        }

        onNext={
          nextImage
        }
      />

    </section>
  );
}