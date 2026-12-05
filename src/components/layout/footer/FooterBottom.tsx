"use client";

import { useState } from "react";

import Image from "next/image";

import Container from
  "@/components/layout/Container";

import {
  getSafeProductImage,
  isWordPressCdnImage,
} from "@/lib/product/images";

interface FooterBottomProps {
  copyright: string;

  paymentEnabled?: boolean;

  paymentImage?: string | null;
}

export default function FooterBottom({
  copyright,

  paymentEnabled = false,

  paymentImage,
}: FooterBottomProps) {
  const [failedImage, setFailedImage] =
    useState<string | null>(null);

  const image = getSafeProductImage(
    paymentImage,
  );

  const showPayment =
    paymentEnabled &&
    image &&
    failedImage !== image;

  if (!copyright && !showPayment) {
    return null;
  }

  return (
    <div className="footer-bottom">

      <Container>

        <div className="flex flex-col items-center justify-between gap-4 py-5 text-center md:flex-row md:text-left">

          {copyright && (
            <p className="footer-text text-xs leading-6 md:text-sm">

              {copyright}

            </p>
          )}

          {showPayment && (
            <div className="flex shrink-0 items-center">

              <Image
                src={image}
                alt="Accepted payment methods"
                width={320}
                height={50}
                sizes="320px"
                unoptimized={
                  isWordPressCdnImage(image)
                }
                onError={() =>
                  setFailedImage(image)
                }
                className="h-auto max-h-12 w-auto max-w-[280px] object-contain md:max-w-[320px]"
              />

            </div>
          )}

        </div>

      </Container>

    </div>
  );
}