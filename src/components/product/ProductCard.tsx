import Link from "next/link";

import {
  ArrowRight,
} from "lucide-react";

import { decode } from "he";

import { cn } from "@/lib/utils";

import {
  buildProductPath,
} from "@/lib/product-details/paths";

import {
  getProductInventory,
} from "@/lib/product-details/inventory";

import {
  getProductQuantityLimits,
} from "@/lib/product-details/quantity";

import {
  getProductPricing,
} from "@/lib/product-details/pricing";

import {
  addCartItemSchema,
} from "@/lib/cart/mutation-schemas";

import Button from "@/components/ui/Button";

import ProductImage from "./ProductImage";

import ProductPrice from "./ProductPrice";

import ProductDiscount from "./ProductDiscount";

import ProductStock from "./ProductStock";

import ProductRating from "./ProductRating";

import ProductCardAddToCart from
  "./ProductCardAddToCart";

import WishlistButton from
  "@/components/wishlist/WishlistButton";

import {
  createWishlistProduct,
} from "@/lib/wishlist/product";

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

  openDrawerOnSuccess?: boolean;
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

  openDrawerOnSuccess = true,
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
  // Product Purchase Information
  // ========================================

  const inventory =
    getProductInventory(product);

  const limits =
    getProductQuantityLimits(product);

  const pricing =
    getProductPricing(product);

  const isProtected =
    product.is_password_protected === true;

  const isVariable =
    product.type === "variable";

  const isSimple =
    product.type === "simple";

  const requiresOptions =
    !isSimple ||
    product.has_options === true;

  // ========================================
  // Product Availability
  // ========================================

  const available =
    inventory.isPurchasable &&
    (
      inventory.isInStock ||
      inventory.isOnBackorder
    );

  const hasPrice =
    pricing.currentMinor !== null &&
    Number.isSafeInteger(
      pricing.currentMinor,
    ) &&
    pricing.currentMinor >= 0 &&
    pricing.currency !== null;

  // ========================================
  // Validate Quick Purchase Quantity
  // ========================================

  const quantity =
    limits.minimum;

  const cartOptions =
    product.add_to_cart;

  const rawQuantityValues = [
    cartOptions?.minimum,
    cartOptions?.maximum,
    cartOptions?.multiple_of,
  ];

  const hasInvalidQuantityValues =
    rawQuantityValues.some(
      (value) =>
        value !== undefined &&
        (
          typeof value !== "number" ||
          !Number.isSafeInteger(value) ||
          value <= 0
        ),
    );

  const hasInconsistentQuantityLimits =
    typeof cartOptions?.maximum === "number" &&
    quantity > cartOptions.maximum;

  const validQuantityLimits =
    !hasInvalidQuantityValues &&
    !hasInconsistentQuantityLimits &&
    quantity >= 1 &&
    quantity <= limits.maximum &&
    (
      cartOptions?.minimum === undefined ||
      quantity >= cartOptions.minimum
    ) &&
    (
      cartOptions?.multiple_of === undefined ||
      quantity % cartOptions.multiple_of === 0
    );

  const purchaseInput =
    addCartItemSchema.safeParse({
      id: product.id,
      quantity,
    });

  const canQuickAdd =
    isSimple &&
    !requiresOptions &&
    !isProtected &&
    available &&
    hasPrice &&
    validQuantityLimits &&
    purchaseInput.success;

  // ========================================
  // Product Action Labels
  // ========================================

  const unavailableLabel =
    !inventory.isInStock &&
    !inventory.isOnBackorder
      ? "Out of Stock"
      : "Unavailable";

  const optionsLabel =
    isVariable ||
    product.has_options === true
      ? "View Options"
      : "View Product";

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
            Product Wishlist
        ================================== */}

        {showWishlist && (

          <div className="absolute right-2 top-2 z-10">

            <WishlistButton
              product={
                createWishlistProduct(product)
              }

              variant="icon"
            />

          </div>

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

            {/* Invalid Product URL */}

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

            ) : isProtected ? (

              /* Protected Product */

              <Link
                href={productUrl}

                prefetch={false}

                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-primary px-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
              >

                View Product

                <ArrowRight
                  size={14}

                  aria-hidden="true"
                />

              </Link>

            ) : canQuickAdd ? (

              /* Direct Add to Cart */

              <ProductCardAddToCart
                productId={product.id}

                productName={productName}

                quantity={quantity}

                openDrawerOnSuccess={
                  openDrawerOnSuccess
                }
              />

            ) : requiresOptions ? (

              /* Variable, Grouped or External Product */

              <Link
                href={productUrl}

                prefetch={false}

                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-primary px-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
              >

                {optionsLabel}

                <ArrowRight
                  size={14}

                  aria-hidden="true"
                />

              </Link>

            ) : !available ? (

              /* Unavailable Simple Product */

              <Button
                variant="outline"

                size="sm"

                fullWidth

                disabled
              >

                {unavailableLabel}

              </Button>

            ) : (

              /* Product Requires Additional Review */

              <Link
                href={productUrl}

                prefetch={false}

                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-primary px-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
              >

                View Product

                <ArrowRight
                  size={14}

                  aria-hidden="true"
                />

              </Link>

            )}

          </div>

        )}

      </div>

    </article>
  );
}