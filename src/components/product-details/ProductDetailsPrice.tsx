import type {
  ProductPricing,
} from "@/lib/product-details/types";

interface ProductDetailsPriceProps {
  pricing: ProductPricing;
}

export default function ProductDetailsPrice({
  pricing,
}: ProductDetailsPriceProps) {
  const displayPrice =
    pricing.priceRangeLabel ??
    pricing.currentLabel;

  const showSavings =
    pricing.savingsLabel !== null;

  return (
    <div className="product-pricing">

      {/* Current and Regular Price */}

      <div className="product-pricing-row">

        <span className="product-details-price">

          {displayPrice ??
            "Price unavailable"}

        </span>

        {pricing.regularLabel && (

          <del className="product-pricing-regular">

            {pricing.regularLabel}

          </del>

        )}

      </div>

      {/* Customer Savings */}

      {showSavings && (

        <div className="product-pricing-savings">

          <span>

            You save{" "}

            {pricing.savingsLabel}

          </span>

          {pricing.discountPercentage !== null && (

            <span>

              {" "}({pricing.discountPercentage}%)

            </span>

          )}

        </div>

      )}

    </div>
  );
}