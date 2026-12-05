import Link from "next/link";

import Image from "next/image";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

import type {
  SiteBranding,
} from "@/types/wordpress";

interface HeaderLogoProps {
  branding: SiteBranding;
}

export default function HeaderLogo({
  branding,
}: HeaderLogoProps) {
  const logo = getSafeProductImage(
    branding.logo,
  );

  return (
    <Link
      href="/"
      aria-label={`${branding.site_name} homepage`}
      className="inline-flex shrink-0 items-center"
    >

      {logo ? (
        <Image
          src={logo}
          alt={branding.site_name}
          width={200}
          height={65}
          loading="eager"
          unoptimized={
            isWordPressCdnImage(logo)
          }
          className="h-auto max-h-14 w-auto max-w-[170px] object-contain md:max-h-16 md:max-w-[210px]"
        />
      ) : (
        <div>

          <span className="block text-2xl font-bold tracking-tight text-primary md:text-3xl">
            {branding.site_name || "TechBazar"}
          </span>

          {branding.tagline && (
            <span className="mt-0.5 block text-[11px] text-muted">
              {branding.tagline}
            </span>
          )}

        </div>
      )}

    </Link>
  );
}