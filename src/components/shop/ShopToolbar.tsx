import ShopPageSizeSelector from
  "./ShopPageSizeSelector";

import ShopSortSelector from
  "./ShopSortSelector";

import type {
  ShopQuery,
  ShopProductResult,
} from "@/lib/shop/types";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

interface ShopToolbarProps {
  query: ShopQuery;

  result: ShopProductResult;

  basePath?: string;
}

export default function ShopToolbar({
  query,

  result,

  basePath = SHOP_CONFIG.path,
}: ShopToolbarProps) {
  const count =
    result.products.length;

  const canShowRange =
    result.total !== null &&
    result.startIndex > 0 &&
    result.endIndex >= result.startIndex &&
    result.endIndex <= result.total;

  return (
    <div className="shop-toolbar">

      {/* Product Count */}

      <p
        aria-live="polite"
        className="text-sm text-muted"
      >

        {canShowRange ? (
          <>

            Showing{" "}

            <span className="font-semibold text-foreground">

              {result.startIndex.toLocaleString(
                "en-BD",
              )}

              {"–"}

              {result.endIndex.toLocaleString(
                "en-BD",
              )}

            </span>

            {" "}of{" "}

            <span className="font-semibold text-foreground">

              {result.total?.toLocaleString(
                "en-BD",
              )}

            </span>

            {" "}products

          </>
        ) : (
          <>

            Showing{" "}

            <span className="font-semibold text-foreground">

              {count}

            </span>

            {" "}

            {count === 1
              ? "product"
              : "products"}

          </>
        )}

      </p>

      {/* Toolbar Controls */}

      <div className="shop-toolbar-controls">

        <ShopPageSizeSelector
          query={query}
          basePath={basePath}
        />

        <ShopSortSelector
          query={query}
          basePath={basePath}
        />

      </div>

    </div>
  );
}