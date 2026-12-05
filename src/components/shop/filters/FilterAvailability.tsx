import FilterGroup from
  "./FilterGroup";

import type {
  ShopFilterStockOption,
} from "@/lib/shop/filters/types";

interface FilterAvailabilityProps {
  stockOptions:
    ShopFilterStockOption[];
}

export default function FilterAvailability({
  stockOptions,
}: FilterAvailabilityProps) {
  if (!stockOptions.length) {
    return null;
  }

  return (
    <FilterGroup title="Availability">

      <div className="space-y-1">

        {stockOptions.map((option) => (

          <label
            key={option.value}
            className="shop-filter-option"
          >

            <input
              type="checkbox"
              disabled
              className="h-4 w-4 shrink-0 accent-primary"
            />

            <span className="min-w-0 flex-1">

              {option.label}

            </span>

            {option.count !== null && (
              <span className="text-xs text-muted">

                {option.count.toLocaleString(
                  "en-BD",
                )}

              </span>
            )}

          </label>

        ))}

      </div>

      <div className="mt-4 border-t border-border pt-3">

        <label className="shop-filter-option">

          <input
            type="checkbox"
            disabled
            className="h-4 w-4 shrink-0 accent-primary"
          />

          <span className="flex-1">

            On Sale

          </span>

        </label>

      </div>

    </FilterGroup>
  );
}