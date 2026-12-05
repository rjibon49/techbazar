import { cn } from "@/lib/utils";

import {
  formatWooPrice,
} from "@/lib/woocommerce/price";

import {
  getProductPriceRange,
  hasProductDiscount,
} from "@/lib/product/pricing";

import type {
  WooProduct,
} from "@/types/woocommerce";

interface ProductPriceProps {
  product: WooProduct;

  className?: string;

  size?: "sm" | "md" | "lg";
}

export default function ProductPrice({
  product,

  className,

  size = "md",
}: ProductPriceProps) {
  const range =
    getProductPriceRange(product);

  const currentPrice =
    formatWooPrice(
      product.prices,
      "price",
    );

  const regularPrice =
    formatWooPrice(
      product.prices,
      "regular_price",
    );

  const discounted =
    hasProductDiscount(product);

  const sizeClass =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
        ? "text-sm"
        : "text-base md:text-lg";

  if (!range && !currentPrice) {
    return (
      <span className="text-sm font-medium text-muted">
        Price unavailable
      </span>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-baseline gap-x-2 gap-y-1",
        className,
      )}
    >
      <span
        className={cn(
          "font-bold text-primary",
          sizeClass,
        )}
      >
        {range || currentPrice}
      </span>

      {!range &&
        discounted &&
        regularPrice && (
          <del className="text-xs font-normal text-muted">
            {regularPrice}
          </del>
        )}
    </div>
  );
}