"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Button from "@/components/ui/Button";

import { cn } from "@/lib/utils";

import {
  normalizeNavigationLink,
  isInternalNavigationLink,
} from "@/lib/navigation/links";

interface ProductCarouselProps {
  children: ReactNode;

  className?: string;

  desktopColumns?: number;

  tabletColumns?: number;

  mobileColumns?: number;

  title?: string;

  subtitle?: string;

  viewAllUrl?: string;

  viewAllText?: string;

  ariaLabel?: string;
}

interface CarouselState {
  canScrollPrevious: boolean;

  canScrollNext: boolean;

  hasOverflow: boolean;
}

const INITIAL_STATE: CarouselState = {
  canScrollPrevious: false,

  canScrollNext: false,

  hasOverflow: false,
};

function safeColumns(
  value: number,

  fallback: number,

  maximum: number,
): number {
  return Number.isFinite(value)
    ? Math.min(
        Math.max(
          Math.floor(value),
          1,
        ),
        maximum,
      )
    : fallback;
}

export default function ProductCarousel({
  children,

  className,

  desktopColumns = 6,

  tabletColumns = 3,

  mobileColumns = 2,

  title,

  subtitle,

  viewAllUrl,

  viewAllText = "View All",

  ariaLabel = "Product carousel",
}: ProductCarouselProps) {
  const trackId = useId();

  const trackRef =
    useRef<HTMLDivElement>(null);

  const [state, setState] =
    useState<CarouselState>(
      INITIAL_STATE,
    );

  // ========================================
  // Calculate Scroll Boundaries
  // ========================================

  const updateScrollState =
    useCallback(() => {
      const track = trackRef.current;

      if (!track) {
        return;
      }

      const maximumScroll = Math.max(
        0,

        track.scrollWidth -
          track.clientWidth,
      );

      const currentScroll =
        track.scrollLeft;

      const tolerance = 3;

      const nextState = {
        hasOverflow:
          maximumScroll > tolerance,

        canScrollPrevious:
          currentScroll > tolerance,

        canScrollNext:
          currentScroll <
          maximumScroll - tolerance,
      };

      setState((previous) => {
        if (
          previous.hasOverflow ===
            nextState.hasOverflow &&
          previous.canScrollPrevious ===
            nextState.canScrollPrevious &&
          previous.canScrollNext ===
            nextState.canScrollNext
        ) {
          return previous;
        }

        return nextState;
      });
    }, []);

  // ========================================
  // Observe Scroll and Layout Changes
  // ========================================

  useEffect(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    let frame = 0;

    function scheduleUpdate() {
      window.cancelAnimationFrame(frame);

      frame =
        window.requestAnimationFrame(
          updateScrollState,
        );
    }

    const resizeObserver =
      new ResizeObserver(
        scheduleUpdate,
      );

    function observeChildren() {
      resizeObserver.disconnect();

      resizeObserver.observe(track!);

      Array.from(
        track!.children,
      ).forEach((element) => {
        resizeObserver.observe(element);
      });
    }

    const mutationObserver =
      new MutationObserver(() => {
        observeChildren();

        scheduleUpdate();
      });

    observeChildren();

    mutationObserver.observe(track, {
      childList: true,
    });

    track.addEventListener(
      "scroll",
      scheduleUpdate,
      { passive: true },
    );

    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(frame);

      resizeObserver.disconnect();

      mutationObserver.disconnect();

      track.removeEventListener(
        "scroll",
        scheduleUpdate,
      );
    };
  }, [updateScrollState]);

  // ========================================
  // Navigate Carousel
  // ========================================

  function scroll(
    direction: "left" | "right",
  ) {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const reducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

    const firstItem =
      track.firstElementChild;

    const styles =
      window.getComputedStyle(track);

    const gap =
      Number.parseFloat(
        styles.columnGap,
      ) || 0;

    const itemWidth =
      firstItem?.getBoundingClientRect()
        .width ?? track.clientWidth;

    const itemStep =
      itemWidth + gap;

    const visibleItems =
      itemStep > 0
        ? Math.max(
            1,
            Math.floor(
              (track.clientWidth + gap) /
                itemStep +
                0.01,
            ),
          )
        : 1;

    const distance =
      itemStep * visibleItems;

    track.scrollBy({
      left:
        direction === "left"
          ? -distance
          : distance,

      behavior:
        reducedMotion
          ? "auto"
          : "smooth",
    });
  }

  // ========================================
  // Responsive Columns
  // ========================================

  const styles = {
    "--carousel-cols-mobile":
      safeColumns(
        mobileColumns,
        2,
        4,
      ),

    "--carousel-cols-tablet":
      safeColumns(
        tabletColumns,
        3,
        6,
      ),

    "--carousel-cols-desktop":
      safeColumns(
        desktopColumns,
        6,
        8,
      ),
  } as CSSProperties;

  const href =
    normalizeNavigationLink(
      viewAllUrl,
    );

  const viewAllClassName =
    "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold text-primary hover:underline md:text-sm";

  const viewAllContent = (
    <>
      {viewAllText}

      <ArrowRight
        size={15}
        aria-hidden="true"
      />
    </>
  );

  const hasHeader =
    Boolean(
      title ||
      subtitle ||
      href ||
      state.hasOverflow,
    );

  return (
    <div
      className={cn(
        "relative min-w-0",
        className,
      )}
    >
      {/* Integrated Carousel Header */}

      {hasHeader && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 md:mb-5">

          <div className="min-w-0 flex-1">

            {title && (
              <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
                {title}
              </h2>
            )}

            {subtitle && (
              <p className="mt-1 text-sm text-muted">
                {subtitle}
              </p>
            )}

          </div>

          <div className="flex shrink-0 items-center gap-2">

            {/* View All Link */}

            {href && (
              isInternalNavigationLink(href) ? (
                <Link
                  href={href}
                  prefetch={false}
                  className={viewAllClassName}
                >
                  {viewAllContent}
                </Link>
              ) : (
                <a
                  href={href}
                  className={viewAllClassName}
                >
                  {viewAllContent}
                </a>
              )
            )}

            {/* Scroll Navigation */}

            {state.hasOverflow && (
              <div className="flex items-center gap-1.5">

                <Button
                  variant="outline"
                  size="icon"
                  disabled={
                    !state.canScrollPrevious
                  }
                  aria-label="Previous items"
                  aria-controls={trackId}
                  onClick={() => scroll("left")}
                  className="h-9 w-9"
                >
                  <ChevronLeft
                    size={18}
                    aria-hidden="true"
                  />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  disabled={
                    !state.canScrollNext
                  }
                  aria-label="Next items"
                  aria-controls={trackId}
                  onClick={() => scroll("right")}
                  className="h-9 w-9"
                >
                  <ChevronRight
                    size={18}
                    aria-hidden="true"
                  />
                </Button>

              </div>
            )}

          </div>

        </div>
      )}

      {/* Scrollable Carousel Track */}

      <div
        id={trackId}
        ref={trackRef}
        style={styles}
        className="product-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            event.target !==
            event.currentTarget
          ) {
            return;
          }

          if (event.key === "ArrowRight") {
            event.preventDefault();

            scroll("right");
          }

          if (event.key === "ArrowLeft") {
            event.preventDefault();

            scroll("left");
          }
        }}
      >

        {children}

      </div>

    </div>
  );
}