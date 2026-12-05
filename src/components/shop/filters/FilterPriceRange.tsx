import FilterGroup from
  "./FilterGroup";

import {
  formatFilterPrice,
  minorToMajor,
} from "@/lib/shop/filters/currency";

import type {
  ShopFilterPriceRange,
} from "@/lib/shop/filters/types";

interface FilterPriceRangeProps {
  priceRange:
    ShopFilterPriceRange;
}

export default function FilterPriceRange({
  priceRange,
}: FilterPriceRangeProps) {
  const {
    minMinor,
    maxMinor,
    currency,
  } = priceRange;

  const minimum =
    minorToMajor(
      minMinor,
      currency.minorUnit,
    );

  const maximum =
    minorToMajor(
      maxMinor,
      currency.minorUnit,
    );

  return (
    <FilterGroup title="Filter by Price">

      <div className="space-y-4">

        {/* Available Price Range */}

        <div className="flex items-center justify-between gap-2 text-xs font-medium">

          <span>
            {formatFilterPrice(
              minMinor,
              currency,
            )}
          </span>

          <span>
            {formatFilterPrice(
              maxMinor,
              currency,
            )}
          </span>

        </div>

        {/* Price Range Preview */}

        <div
          aria-hidden="true"
          className="relative mx-2 h-1.5 rounded-full bg-primary/70"
        >

          <span className="absolute -left-1 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-primary bg-white" />

          <span className="absolute -right-1 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-primary bg-white" />

        </div>

        {/* Price Inputs */}

        <div className="grid grid-cols-2 gap-2">

          <label className="min-w-0">

            <span className="mb-1 block text-xs text-muted">

              Min ({currency.symbol})

            </span>

            <input
              type="number"
              value={minimum}
              disabled
              className="shop-filter-input"
            />

          </label>

          <label className="min-w-0">

            <span className="mb-1 block text-xs text-muted">

              Max ({currency.symbol})

            </span>

            <input
              type="number"
              value={maximum}
              disabled
              className="shop-filter-input"
            />

          </label>

        </div>

        <p className="text-xs leading-5 text-muted">

          Available catalog price range.

        </p>

      </div>

    </FilterGroup>
  );
}