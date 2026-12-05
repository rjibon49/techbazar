import Link from "next/link";

import {
  Heart,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";

import { decode } from "he";

import { cn } from "@/lib/utils";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

import Button from "@/components/ui/Button";

import ProductImage from "./ProductImage";

import ProductPrice from "./ProductPrice";

import ProductDiscount from "./ProductDiscount";

import ProductStock from "./ProductStock";

import ProductRating from "./ProductRating";

import type {
  WooProduct,
} from "@/types/woocommerce";

// ==========================================
// Product Card Props
// ==========================================

interface ProductCardProps {
  product: WooProduct;

  className?: string;

  eagerImage?: boolean;

  showCategory?: boolean;

  showRating?: boolean;

  showWishlist?: boolean;

  showStock?: boolean;

  showActions?: boolean;
}

// ==========================================
// Product Card
// ==========================================

export default function ProductCard({
  product,

  className,

  eagerImage = false,

  showCategory = true,

  showRating = true,

  showWishlist = true,

  showStock = true,

  showActions = true,
}: ProductCardProps) {
  // ========================================
  // Normalize Product Information
  // ========================================

  const productName =
    decode(product.name).trim() ||
    "Product";

  const productUrl =
    buildProductPath(
      product.slug,
    );

  const image =
    product.images?.[0];

  const category =
    product.categories?.[0];

  const categoryName =
    category
      ? decode(category.name).trim()
      : "";

  const imageAlt =
    decode(
      image?.alt || productName,
    ).trim() || productName;

  // ========================================
  // Product Purchase Eligibility
  // ========================================

  const requiresOptions =
    product.type !== "simple" ||
    product.has_options === true;

  const canPurchase =
    product.is_in_stock === true &&
    product.is_purchasable !== false;

  // ========================================
  // Shared Product Image
  // ========================================

  const productImage = (
    <ProductImage
      src={image?.src}
      alt={imageAlt}
      eager={eagerImage}
      className="p-3"
      imageClassName="p-3 transition-transform duration-300 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
    />
  );

  // ========================================
  // Render Product Card
  // ========================================

  return (
    <article
      className={cn(
        "group relative flex h-full min-w-0 flex-col",
        "overflow-hidden rounded-lg",
        "border border-border bg-surface",
        "transition-shadow duration-200",
        "hover:shadow-md",
        "motion-reduce:transition-none",
        className,
      )}
    >

      {/* ==================================
          Product Image
      ================================== */}

      <div className="relative">

        {productUrl ? (

          <Link
            href={productUrl}
            prefetch={false}
            className="block overflow-hidden"
            aria-label={productName}
          >

            {productImage}

          </Link>

        ) : (

          <div className="block overflow-hidden">

            {productImage}

          </div>

        )}

        {/* ==================================
            Discount Badge
        ================================== */}

        <ProductDiscount
          product={product}
          className="absolute left-2 top-2 z-10"
        />

        {/* ==================================
            Wishlist Foundation
        ================================== */}

        {showWishlist && (

          <Button
            variant="outline"
            size="icon"
            disabled
            className="absolute right-2 top-2 z-10 h-9 w-9 rounded-full bg-white"
            aria-label="Wishlist is not available yet"
            title="Wishlist coming soon"
          >

            <Heart
              size={17}
              aria-hidden="true"
            />

          </Button>

        )}

      </div>

      {/* ==================================
          Product Information
      ================================== */}

      <div className="flex flex-1 flex-col border-t border-border/50 p-3 md:p-4">

        {/* ==================================
            Product Category
        ================================== */}

        {showCategory && categoryName && (

          <p
            title={categoryName}
            className="mb-1 truncate text-[11px] text-muted"
          >

            {categoryName}

          </p>

        )}

        {/* ==================================
            Product Name
        ================================== */}

        <h3 className="mb-2 min-h-10 text-sm font-medium leading-5 text-foreground">

          {productUrl ? (

            <Link
              href={productUrl}
              prefetch={false}
              title={productName}
              className="line-clamp-2 break-words transition-colors hover:text-primary"
            >

              {productName}

            </Link>

          ) : (

            <span
              title={productName}
              className="line-clamp-2 break-words"
            >

              {productName}

            </span>

          )}

        </h3>

        {/* ==================================
            Product Rating
        ================================== */}

        {showRating && (

          <ProductRating
            rating={product.average_rating}
            reviewCount={product.review_count}
            className="mb-2"
          />

        )}

        {/* ==================================
            Product Price
        ================================== */}

        <ProductPrice
          product={product}
          className="mb-2"
        />

        {/* ==================================
            Product Stock Status
        ================================== */}

        {showStock && (

          <ProductStock
            inStock={product.is_in_stock}
            className="mb-3"
          />

        )}

        {/* ==================================
            Product Actions
        ================================== */}

        {showActions && (

          <div className="mt-auto pt-2">

            {!productUrl ? (

              <Button
                variant="outline"
                size="sm"
                fullWidth
                disabled
                title="Product details unavailable"
              >

                Unavailable

              </Button>

            ) : !canPurchase ? (

              <Button
                variant="outline"
                size="sm"
                fullWidth
                disabled
              >

                {product.is_in_stock
                  ? "Unavailable"
                  : "Out of Stock"}

              </Button>

            ) : requiresOptions ? (

              <Link
                href={productUrl}
                prefetch={false}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-primary px-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
              >

                View Options

                <ArrowRight
                  size={14}
                  aria-hidden="true"
                />

              </Link>

            ) : (

              <Button
                size="sm"
                fullWidth
                disabled
                title="Cart integration pending"
              >

                <ShoppingCart
                  size={15}
                  aria-hidden="true"
                />

                Add to Cart

              </Button>

            )}

          </div>

        )}

      </div>

    </article>
  );
}