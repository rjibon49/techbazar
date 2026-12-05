"use client";

import {
  useMemo,
  useState,
} from "react";

import ProductRating from
  "@/components/product/ProductRating";

import ProductGallery from
  "./ProductGallery";

import ProductDetailsPrice from
  "./ProductDetailsPrice";

import ProductDetailsStock from
  "./ProductDetailsStock";

import ProductDetailsSku from
  "./ProductDetailsSku";

import ProductPurchasePanel from
  "./ProductPurchasePanel";

import ProductVariationSelector from
  "./ProductVariationSelector";

import {
  createInitialVariationSelection,
  resolveSelectedVariation,
} from "@/lib/product-details/variation-selection";

import type {
  AddCartItemInput,
} from "@/lib/cart/mutation-schemas";

import type {
  ProductDetailsImage,
  ProductPricing,
  ProductInventory,
  ProductQuantityLimits,
} from "@/lib/product-details/types";

import type {
  VariableProductData,
  VariationSelection,
} from "@/lib/product-details/variation-types";

import type {
  WishlistProductInput,
} from "@/lib/wishlist/schemas";

// ==========================================
// Component Props
// ==========================================

interface VariableProductDetailsProps {
  productId: number;
  productName: string;
  parentSku: string;
  shortDescription: string;
  parentImages: ProductDetailsImage[];
  parentPricing: ProductPricing;
  parentInventory: ProductInventory;
  parentQuantityLimits:
    ProductQuantityLimits;
  averageRating?: string;
  reviewCount: number;
  data: VariableProductData;
  wishlistProduct?:
  WishlistProductInput | null;
}

// ==========================================
// Cart Variation Attributes
// ==========================================

function buildCartVariationAttributes(
  data: VariableProductData,
  selection: VariationSelection,
): AddCartItemInput["variation"] {
  const attributes: NonNullable<
    AddCartItemInput["variation"]
  > = [];

  for (const group of data.groups) {
    const selectedValue =
      selection[group.key];

    const option =
      group.options.find(
        (item) =>
          item.value === selectedValue,
      );

    if (!option) {
      return undefined;
    }

    const isGlobalAttribute =
      group.key.startsWith("pa_");

    const attribute =
      isGlobalAttribute
        ? group.key
        : group.name;

    const value =
      isGlobalAttribute
        ? option.value
        : option.label;

    if (
      !attribute.trim() ||
      !value.trim()
    ) {
      return undefined;
    }

    attributes.push({
      attribute,
      value,
    });
  }

  return attributes.length > 0
    ? attributes
    : undefined;
}

// ==========================================
// Variable Product Details
// ==========================================

export default function VariableProductDetails({
  productId,
  productName,
  parentSku,
  shortDescription,
  parentImages,
  parentPricing,
  parentInventory,
  parentQuantityLimits,
  averageRating,
  reviewCount,
  data,
  wishlistProduct = null,
}: VariableProductDetailsProps) {
  // ========================================
  // Selected Product Attributes
  // ========================================

  const [
    selection,
    setSelection,
  ] = useState<VariationSelection>(
    () =>
      createInitialVariationSelection(
        data.groups,
      ),
  );

  // ========================================
  // Resolve Matching Variation
  // ========================================

  const match =
    useMemo(
      () =>
        resolveSelectedVariation(
          data.groups,
          data.variations,
          selection,
        ),
      [
        data.groups,
        data.variations,
        selection,
      ],
    );

  const selectedVariation =
    match.status === "matched"
      ? match.variation
      : null;

  // ========================================
  // Effective Product Information
  // ========================================

  const pricing =
    selectedVariation?.pricing ??
    parentPricing;

  const inventory =
    selectedVariation?.inventory ??
    parentInventory;

  const quantityLimits =
    selectedVariation?.quantityLimits ??
    parentQuantityLimits;

  const sku =
    selectedVariation?.sku ??
    parentSku;

  const hasVariation =
    selectedVariation !== null;

  // ========================================
  // Selected Cart Variation
  // ========================================

  const cartVariation =
    useMemo(
      () =>
        selectedVariation
          ? buildCartVariationAttributes(
              data,
              selection,
            )
          : undefined,
      [
        selectedVariation,
        data,
        selection,
      ],
    );

  const purchaseProductId =
    selectedVariation &&
    selectedVariation.parentId === productId &&
    Number.isSafeInteger(
      selectedVariation.id,
    ) &&
    selectedVariation.id > 0 &&
    cartVariation?.length === data.groups.length
      ? selectedVariation.id
      : null;

  // ========================================
  // Synchronize Product Gallery
  // ========================================

  const galleryImages =
    useMemo(() => {
      if (
        !selectedVariation?.images.length
      ) {
        return parentImages;
      }

      const seen =
        new Set<string>();

      return [
        ...selectedVariation.images,
        ...parentImages,
      ].filter((image) => {
        if (seen.has(image.src)) {
          return false;
        }

        seen.add(image.src);

        return true;
      }).slice(0, 50);
    }, [
      selectedVariation,
      parentImages,
    ]);

  // Changing the key resets the gallery
  // to the selected variation image.

  const galleryKey = [
    productId,

    selectedVariation?.id ??
      "parent",
  ].join(":");

  // ========================================
  // Update Attribute Selection
  // ========================================

  function selectAttribute(
    key: string,
    value: string,
  ) {
    const group =
      data.groups.find(
        (item) =>
          item.key === key,
      );

    if (!group) {
      return;
    }

    if (
      value !== "" &&
      !group.options.some(
        (option) =>
          option.value === value,
      )
    ) {
      return;
    }

    setSelection(
      (previous) => ({
        ...previous,
        [key]: value,
      }),
    );
  }

  // ========================================
  // Reset Selection
  // ========================================

  function resetSelection() {
    setSelection(
      createInitialVariationSelection(
        data.groups,
      ),
    );
  }

  // ========================================
  // Rating Validation
  // ========================================

  const rating =
    Number(
      averageRating ?? "",
    );

  const showRating =
    reviewCount > 0 &&
    typeof averageRating === "string" &&
    averageRating.trim() !== "" &&
    Number.isFinite(rating) &&
    rating >= 0 &&
    rating <= 5;

  // ========================================
  // Variable Product Rendering
  // ========================================

  return (
    <div className="product-details-grid">

      {/* Product Gallery */}

      <div className="min-w-0">

        <ProductGallery
          key={galleryKey}
          images={galleryImages}
          productName={productName}
        />

      </div>

      {/* Variable Product Summary */}

      <section
        aria-labelledby="product-details-title"
        className="product-details-summary"
      >

        {/* Sale Badge */}

        {pricing.isOnSale && (

          <div>
            <span className="product-details-sale-badge">

              {pricing.discountPercentage !== null
                ? `${pricing.discountPercentage}% OFF`
                : "On Sale"}

            </span>
          </div>

        )}

        {/* Product Title */}

        <h1
          id="product-details-title"
          className="product-details-title"
        >

          {productName}

        </h1>

        {/* Parent Product Rating */}

        {showRating && (

          <a
            href="#product-reviews"

            className="inline-flex w-fit items-center rounded-sm hover:opacity-80"

            aria-label={`Read ${reviewCount} customer reviews`}

            onClick={(event) => {
              if (
                !document.getElementById(
                  "product-reviews",
                )
              ) {
                event.preventDefault();

                return;
              }

              if (
                window.location.hash ===
                "#product-reviews"
              ) {
                event.preventDefault();

                window.dispatchEvent(
                  new Event(
                    "techbazar:open-reviews",
                  ),
                );
              }
            }}
          >

            <ProductRating
              rating={averageRating}
              reviewCount={reviewCount}
            />

          </a>

        )}

        {/* Dynamic Variation Price */}

        <div aria-live="polite">

          <ProductDetailsPrice
            pricing={pricing}
          />

        </div>

        {/* Selected Variation Stock */}

        {hasVariation ? (

          <ProductDetailsStock
            inventory={inventory}
          />

        ) : (

          <p className="text-sm text-muted">

            Select product options to see
            exact availability.

          </p>

        )}

        {/* Short Description */}

        {shortDescription && (

          <p className="break-words text-sm leading-7 text-muted md:text-base">

            {shortDescription}

          </p>

        )}

        {/* Attribute Selector */}

        <ProductVariationSelector
          groups={data.groups}

          variations={data.variations}

          selection={selection}

          onSelect={selectAttribute}

          onReset={resetSelection}
        />

        {/* Selection Status */}

        <div
          aria-live="polite"
          className="text-sm"
        >

          {match.status === "incomplete" && (

            <p className="text-muted">

              Please select all required
              product options.

            </p>

          )}

          {match.status === "no_match" && (

            <p className="text-red-600">

              This product combination
              is unavailable.

            </p>

          )}

          {match.status === "ambiguous" && (

            <p className="text-amber-700">

              Multiple variations match
              this selection. Please contact
              us for assistance.

            </p>

          )}

          {match.status === "matched" && (

            <p className="text-green-700">

              Product options selected.

            </p>

          )}

        </div>

        {/* Dynamic Product Metadata */}

        <dl className="space-y-3 border-y border-border py-4 text-sm">

          {sku && (

            <ProductDetailsSku
              key={`${productId}:${selectedVariation?.id ?? 0}:${sku}`}
              sku={sku}
            />

          )}

          <div className="flex flex-wrap items-center gap-2">

            <dt className="font-semibold">

              Product Type:

            </dt>

            <dd className="text-muted">

              Variable Product

            </dd>

          </div>

          {selectedVariation &&
            data.groups.map((group) => {
              const value =
                selection[group.key];

              const option =
                group.options.find(
                  (item) =>
                    item.value === value,
                );

              return (
                <div
                  key={group.key}
                  className="flex flex-wrap items-center gap-2"
                >

                  <dt className="font-semibold">

                    {group.name}:

                  </dt>

                  <dd className="text-muted">

                    {option?.label ||
                      value}

                  </dd>

                </div>
              );
            })}

        </dl>

        {/* Dynamic Purchase Panel */}

        <ProductPurchasePanel
          key={[
            productId,

            selectedVariation?.id ??
              "parent",

            quantityLimits.minimum,

            quantityLimits.maximum,

            quantityLimits.step,

            JSON.stringify(cartVariation ?? []),
          ].join(":")}

          productId={purchaseProductId}

          variation={cartVariation}

          pricing={pricing}

          inventory={inventory}

          limits={quantityLimits}

          productType={
            hasVariation
              ? "variation"
              : "variable"
          }

          requiresOptions={
            !hasVariation
          }
          wishlistProduct={wishlistProduct}
        />

      </section>

    </div>
  );
}