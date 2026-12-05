import Link from "next/link";

import { ArrowRight } from "lucide-react";

import BannerImage from "./BannerImage";

import { cn } from "@/lib/utils";

import {
  isInternalNavigationLink,
} from "@/lib/navigation/links";

import type {
  HomepageBanner,
} from "@/lib/homepage/banners";

interface BannerSlideProps {
  banner: HomepageBanner;

  variant?: "hero" | "promo";

  eager?: boolean;
}

export default function BannerSlide({
  banner,
  variant = "hero",
  eager = false,
}: BannerSlideProps) {
  const isHero =
    variant === "hero";

  const hasText =
    Boolean(
      banner.heading ||
      banner.subtitle ||
      (banner.href && banner.buttonText),
    );

  const target =
    banner.target === "_blank"
      ? "_blank"
      : undefined;

  const rel =
    target === "_blank"
      ? "noopener noreferrer"
      : undefined;

  const alt =
    banner.desktopImage.alt ||
    banner.heading ||
    "";

  const content = (
    <>
      <BannerImage
        desktopImage={banner.desktopImage}
        mobileImage={banner.mobileImage}
        alt={alt}
        eager={eager}
        className="absolute inset-0"
      />

      {hasText && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-r from-black/70 via-black/30 to-transparent"
          />

          <div
            className={cn(
              "relative z-10 flex h-full flex-col justify-center text-white",

              isHero
                ? "max-w-2xl p-6 md:p-12"
                : "max-w-full p-4 md:p-6",
            )}
          >

            {banner.heading && (
              <h2
                className={cn(
                  "font-bold leading-tight",

                  isHero
                    ? "text-2xl md:text-4xl xl:text-5xl"
                    : "text-lg md:text-2xl",
                )}
              >
                {banner.heading}
              </h2>
            )}

            {banner.subtitle && (
              <p
                className={cn(
                  "mt-3 leading-relaxed text-white/90",

                  isHero
                    ? "text-sm md:text-base"
                    : "text-xs md:text-sm",
                )}
              >
                {banner.subtitle}
              </p>
            )}

            {banner.href &&
              banner.buttonText && (
                <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">

                  {banner.buttonText}

                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                  />

                </span>
              )}

          </div>
        </>
      )}

    </>
  );

  const className = cn(
    "relative block w-full overflow-hidden rounded-lg bg-slate-100",

    isHero
      ? "homepage-hero-slide"
      : "homepage-promo-slide",
  );

  const accessibleLabel =
    banner.heading ||
    banner.buttonText ||
    alt ||
    "Explore promotion";

  if (!banner.href) {
    return (
      <div className={className}>
        {content}
      </div>
    );
  }

  if (isInternalNavigationLink(banner.href)) {
    return (
      <Link
        href={banner.href}
        target={target}
        rel={rel}
        prefetch={false}
        aria-label={accessibleLabel}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href={banner.href}
      target={target}
      rel={rel}
      aria-label={accessibleLabel}
      className={className}
    >
      {content}
    </a>
  );
}