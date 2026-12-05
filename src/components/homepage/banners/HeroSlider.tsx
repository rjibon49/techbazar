"use client";

import {
  useEffect,
  useState,
  useRef,
  type TouchEvent,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";

import BannerSlide from "./BannerSlide";

import { cn } from "@/lib/utils";

import type {
  HomepageBanner,
} from "@/lib/homepage/banners";

interface HeroSliderProps {
  banners: HomepageBanner[];
  interval?: number;
  autoplay?: boolean;
  priority?: boolean;
}

export default function HeroSlider({
  banners,
  interval = 6000,
  autoplay = true,
  priority = false,
}: HeroSliderProps) {
  const [activeIndex, setActiveIndex] =
    useState(0);

  const [paused, setPaused] =
    useState(false);

  const [hovered, setHovered] =
    useState(false);

  const [focusWithin, setFocusWithin] =
    useState(false);

  const [reducedMotion, setReducedMotion] =
    useState(true);

  const touchStart =
    useRef<number | null>(null);

  const count = banners.length;

  const index =
    count > 0
      ? activeIndex % count
      : 0;

  const nextIndex =
  count > 0
    ? (index + 1) % count
    : 0;

  const safeInterval =
    Number.isFinite(interval)
      ? Math.min(
          Math.max(interval, 3000),
          15000,
        )
      : 6000;

  const isPlaying =
    autoplay &&
    count > 1 &&
    !paused &&
    !hovered &&
    !focusWithin &&
    !reducedMotion;

  // ==========================================
  // Reduced Motion Preference
  // ==========================================

  useEffect(() => {
    const query = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    function syncPreference() {
      setReducedMotion(query.matches);
    }

    const frame = window.requestAnimationFrame(
      syncPreference,
    );

    query.addEventListener(
      "change",
      syncPreference,
    );

    return () => {
      window.cancelAnimationFrame(frame);

      query.removeEventListener(
        "change",
        syncPreference,
      );
    };
  }, []);

  // ==========================================
  // Autoplay
  // ==========================================

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const timer = window.setInterval(
      () => {
        setActiveIndex(
          (previous) =>
            (previous + 1) % count,
        );
      },
      safeInterval,
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [
    isPlaying,
    count,
    safeInterval,
  ]);

  function goToSlide(nextIndex: number) {
    if (!count) {
      return;
    }

    setActiveIndex(
      (nextIndex + count) % count,
    );
  }

  function navigate(direction: number) {
    if (count <= 1) {
      return;
    }

    setPaused(true);

    setActiveIndex(
      (previous) =>
        (previous + direction + count) %
        count,
    );
  }

  function handleTouchStart(
    event: TouchEvent<HTMLDivElement>,
  ) {
    touchStart.current =
      event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(
    event: TouchEvent<HTMLDivElement>,
  ) {
    if (
      touchStart.current === null ||
      count <= 1
    ) {
      return;
    }

    const end =
      event.changedTouches[0]?.clientX;

    if (typeof end !== "number") {
      touchStart.current = null;
      return;
    }

    const distance =
      touchStart.current - end;

    if (Math.abs(distance) >= 50) {
      navigate(
        distance > 0 ? 1 : -1,
      );
    }

    touchStart.current = null;
  }

  if (!count) {
    return null;
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Homepage featured promotions"
      className="homepage-hero-slider"

      onMouseEnter={() =>
        setHovered(true)
      }

      onMouseLeave={() =>
        setHovered(false)
      }

      onFocusCapture={() =>
        setFocusWithin(true)
      }

      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          setFocusWithin(false);
        }
      }}

      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          navigate(1);
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigate(-1);
        }
      }}

      onTouchStart={handleTouchStart}

      onTouchEnd={handleTouchEnd}

      onTouchCancel={() => {
        touchStart.current = null;
      }}
    >

      {/* Slide Track */}

      <div className="homepage-hero-track">

        {banners.map((banner, slideIndex) => {
          const active =
            slideIndex === index;

          const shouldRender =
            active ||
            slideIndex === nextIndex;

          return (
            <div
              key={banner.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={cn(
                "homepage-hero-frame",

                active && "is-active",
              )}
            >

              {shouldRender ? (
                <BannerSlide
                  banner={banner}
                  variant="hero"
                  eager={
                    priority &&
                    slideIndex === 0
                  }
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="homepage-hero-slide"
                />
              )}

            </div>
          );
        })}

      </div>

      {/* Previous and Next Controls */}

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous banner"
            onClick={() => navigate(-1)}
            className="hero-arrow hero-arrow-prev"
          >

            <ChevronLeft
              size={22}
              aria-hidden="true"
            />

          </button>

          <button
            type="button"
            aria-label="Next banner"
            onClick={() => navigate(1)}
            className="hero-arrow hero-arrow-next"
          >

            <ChevronRight
              size={22}
              aria-hidden="true"
            />

          </button>

          {/* Pagination */}

          <div className="hero-pagination">

            {banners.map((banner, slideIndex) => (

              <button
                key={banner.id}
                type="button"
                aria-label={`Go to banner ${slideIndex + 1}`}
                aria-current={
                  slideIndex === index
                    ? "true"
                    : undefined
                }
                onClick={() => {
                  setPaused(true);
                  goToSlide(slideIndex);
                }}
                className={cn(
                  "hero-pagination-dot",

                  slideIndex === index &&
                    "is-active",
                )}
              />

            ))}

          </div>

          {/* Autoplay Control */}

          {autoplay && !reducedMotion && (
            <button
              type="button"
              aria-label={
                paused
                  ? "Resume slideshow"
                  : "Pause slideshow"
              }
              onClick={() =>
                setPaused(
                  (previous) => !previous,
                )
              }
              className="hero-playback-button"
            >

              {paused ? (
                <Play size={15} />
              ) : (
                <Pause size={15} />
              )}

            </button>
          )}

        </>
      )}

      <span
        className="sr-only"
        aria-live={
          isPlaying ? "off" : "polite"
        }
      >

        Banner {index + 1} of {count}

      </span>

    </div>
  );
}