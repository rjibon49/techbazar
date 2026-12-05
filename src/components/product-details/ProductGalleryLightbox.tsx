"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";

import * as Dialog from
  "@radix-ui/react-dialog";

import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import ProductGalleryImage from
  "./ProductGalleryImage";

import ProductGalleryThumbnails from
  "./ProductGalleryThumbnails";

import {
  PRODUCT_GALLERY_CONFIG,
} from "@/lib/product-details/gallery";

import type {
  ProductDetailsImage,
} from "@/lib/product-details/types";

// ==========================================
// Component Props
// ==========================================

interface ProductGalleryLightboxProps {
  open: boolean;

  onOpenChange: (
    open: boolean,
  ) => void;

  images: ProductDetailsImage[];

  productName: string;

  activeIndex: number;

  onSelect: (
    index: number,
  ) => void;

  onPrevious: () => void;

  onNext: () => void;
}

// ==========================================
// Product Gallery Lightbox
// ==========================================

export default function ProductGalleryLightbox({
  open,

  onOpenChange,

  images,

  productName,

  activeIndex,

  onSelect,

  onPrevious,

  onNext,
}: ProductGalleryLightboxProps) {
  const [zoomedSrc, setZoomedSrc] =
    useState<string | null>(null);

  const touchStart =
    useRef<{
      x: number;
      y: number;
    } | null>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const previousFocusRef =
    useRef<HTMLElement | null>(null);

  const activeImage =
    images[activeIndex];

  const zoomed =
    Boolean(activeImage) &&
    zoomedSrc === activeImage?.src;

  const multipleImages =
    images.length > 1;

  // ========================================
  // Select Image
  // ========================================

  function selectImage(
    index: number,
  ) {
    setZoomedSrc(null);

    onSelect(index);
  }

  function previousImage() {
    setZoomedSrc(null);

    onPrevious();
  }

  function nextImage() {
    setZoomedSrc(null);

    onNext();
  }

  // ========================================
  // Open and Close
  // ========================================

  function handleOpenChange(
    nextOpen: boolean,
  ) {
    if (!nextOpen) {
      setZoomedSrc(null);

      touchStart.current = null;
    }

    onOpenChange(nextOpen);
  }

  // ========================================
  // Toggle Zoom
  // ========================================

  function toggleZoom() {
    if (!activeImage) {
      return;
    }

    setZoomedSrc(
      zoomed
        ? null
        : activeImage.src,
    );
  }

  // ========================================
  // Keyboard Navigation
  // ========================================

  function handleKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
  ) {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    if (
      event.key === "ArrowLeft" &&
      multipleImages &&
      !zoomed
    ) {
      event.preventDefault();

      previousImage();
    }

    if (
      event.key === "ArrowRight" &&
      multipleImages &&
      !zoomed
    ) {
      event.preventDefault();

      nextImage();
    }
  }

  // ========================================
  // Touch Navigation
  // ========================================

  function handleTouchStart(
    event: TouchEvent<HTMLDivElement>,
  ) {
    if (
      zoomed ||
      event.touches.length !== 1
    ) {
      touchStart.current = null;

      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,

      y: event.touches[0].clientY,
    };
  }

  function handleTouchEnd(
    event: TouchEvent<HTMLDivElement>,
  ) {
    const start =
      touchStart.current;

    touchStart.current = null;

    if (
      !start ||
      zoomed ||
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

    if (deltaX > 0) {
      previousImage();
    } else {
      nextImage();
    }
  }

  if (!images.length) {
    return null;
  }

  return (
    <Dialog.Root
      open={open}

      onOpenChange={
        handleOpenChange
      }

      modal
    >

      <Dialog.Portal>

        <Dialog.Overlay
          className="product-lightbox-overlay"
        />

        <Dialog.Content
          className="product-lightbox"

          onKeyDown={
            handleKeyDown
          }

          onOpenAutoFocus={(event) => {
            previousFocusRef.current =
              document.activeElement instanceof
                HTMLElement
                ? document.activeElement
                : null;

            if (
              closeButtonRef.current
            ) {
              event.preventDefault();

              closeButtonRef.current.focus();
            }
          }}

          onCloseAutoFocus={(event) => {
            const previous =
              previousFocusRef.current;

            if (
              previous?.isConnected
            ) {
              event.preventDefault();

              previous.focus();
            }
          }}
        >

          {/* Lightbox Header */}

          <header className="product-lightbox-header">

            <div className="min-w-0 flex-1">

              <Dialog.Title
                className="truncate text-sm font-semibold md:text-base"
              >

                {productName}

              </Dialog.Title>

              <Dialog.Description
                className="sr-only"
              >

                Browse product images using
                the navigation buttons or
                swipe gestures. Press Escape
                to close.

              </Dialog.Description>

              <p
                aria-live="polite"

                className="mt-1 text-xs text-slate-300"
              >

                Image {activeIndex + 1} of {images.length}

              </p>

            </div>

            <button
              type="button"

              onClick={
                toggleZoom
              }

              aria-label={
                zoomed
                  ? "Zoom out"
                  : "Zoom in"
              }

              aria-pressed={
                zoomed
              }

              className="product-lightbox-button"
            >

              {zoomed ? (

                <ZoomOut
                  size={22}

                  aria-hidden="true"
                />

              ) : (

                <ZoomIn
                  size={22}

                  aria-hidden="true"
                />

              )}

            </button>

            <Dialog.Close asChild>

              <button
                ref={
                  closeButtonRef
                }

                type="button"

                aria-label="Close image gallery"

                className="product-lightbox-button"
              >

                <X
                  size={24}

                  aria-hidden="true"
                />

              </button>

            </Dialog.Close>

          </header>

          {/* Main Lightbox Image */}

          <div className="product-lightbox-stage">

            {multipleImages && (

              <button
                type="button"

                onClick={
                  previousImage
                }

                aria-label="Previous product image"

                className="product-lightbox-arrow product-lightbox-arrow-left"
              >

                <ChevronLeft
                  size={28}

                  aria-hidden="true"
                />

              </button>

            )}

            <div
              className={
                zoomed
                  ? "product-lightbox-image-viewport is-zoomed"
                  : "product-lightbox-image-viewport"
              }

              onTouchStart={
                handleTouchStart
              }

              onTouchEnd={
                handleTouchEnd
              }

              onTouchCancel={() => {
                touchStart.current = null;
              }}
            >

              <div
                className="product-lightbox-image-frame"

                style={{
                  width:
                    zoomed
                      ? `${PRODUCT_GALLERY_CONFIG.zoomScale * 100}%`
                      : "100%",

                  height:
                    zoomed
                      ? `${PRODUCT_GALLERY_CONFIG.zoomScale * 100}%`
                      : "100%",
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
                      .lightboxImageSizes
                  }

                  eager

                  imageClassName="p-2 md:p-4"
                />

              </div>

            </div>

            {multipleImages && (

              <button
                type="button"

                onClick={
                  nextImage
                }

                aria-label="Next product image"

                className="product-lightbox-arrow product-lightbox-arrow-right"
              >

                <ChevronRight
                  size={28}

                  aria-hidden="true"
                />

              </button>

            )}

          </div>

          {/* Thumbnail Navigation */}

          {multipleImages && (

            <footer className="product-lightbox-footer">

              <ProductGalleryThumbnails
                images={images}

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

            </footer>

          )}

        </Dialog.Content>

      </Dialog.Portal>

    </Dialog.Root>
  );
}