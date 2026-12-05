"use client";

import {
  useState,
  useTransition,
  useId,
  type FormEvent,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import FilterGroup from "./FilterGroup";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import {
  createEmptyShopFilters,
  countShopFilters,
  parseShopFilters,
} from "@/lib/shop/filters/query";

import {
  majorToMinor,
  minorToMajor,
  formatFilterPrice,
} from "@/lib/shop/filters/currency";

import type {
  ShopQuery,
  ShopSearchParams,
} from "@/lib/shop/types";

import type {
  ShopFilterData,
  ShopAttributeGroup,
  ShopStockStatus,
  ShopSelectedAttribute,
  ShopActiveFilters,
} from "@/lib/shop/filters/types";

import {
  useFilterDrawer,
} from "./FilterDrawerContext";

// ==========================================
// Component Props
// ==========================================

interface ShopFilterFormProps {
  data: ShopFilterData;
  attributeGroups: ShopAttributeGroup[];
  query: ShopQuery;
  basePath: string;
  dynamicCountsAvailable?: boolean;
  hideBrandFilter?: boolean;
}

const STOCK_OPTIONS: {
  value: ShopStockStatus;

  label: string;
}[] = [
  {
    value: "instock",
    label: "In Stock",
  },
  {
    value: "outofstock",
    label: "Out of Stock",
  },
  {
    value: "onbackorder",
    label: "Available on Backorder",
  },
];

// ==========================================
// Shop Filter Form
// ==========================================

export default function ShopFilterForm({
  data,
  attributeGroups,
  query,
  basePath,
  dynamicCountsAvailable = false,
  hideBrandFilter = false,
}: ShopFilterFormProps) {
  const router = useRouter();

  const filterDrawer =
  useFilterDrawer();

  const panelId = useId();

  const [isPending, startTransition] =
    useTransition();

  const initial =
    query.filters ??
    createEmptyShopFilters();

  const priceRange = data.priceRange;

  const minorUnit =
    priceRange?.currency.minorUnit;

  function getInitialPrice(
    value?: number,
  ): string {
    if (
      value === undefined ||
      minorUnit === undefined
    ) {
      return "";
    }

    return String(
      minorToMajor(
        value,
        minorUnit,
      ),
    );
  }

  // ========================================
  // Form State
  // ========================================

  const [minPrice, setMinPrice] =
    useState(
      getInitialPrice(initial.minPrice),
    );

  const [maxPrice, setMaxPrice] =
    useState(
      getInitialPrice(initial.maxPrice),
    );

  const [brandIds, setBrandIds] =
    useState<number[]>(
      initial.brandIds,
    );

  const [stockStatuses, setStockStatuses] =
    useState<ShopStockStatus[]>(
      initial.stockStatuses,
    );

  const [onSale, setOnSale] =
    useState(initial.onSale);

  const [attributes, setAttributes] =
    useState<ShopSelectedAttribute[]>(
      initial.attributes,
    );

  const [brandSearch, setBrandSearch] =
    useState("");

  const [error, setError] =
    useState("");

  // ========================================
  // Brand Search
  // ========================================

  const availableBrands = data.brands.map(
    (brand) => brand,
  );

  // Preserve selections if a brand is
  // temporarily missing from available data.

  for (const id of brandIds) {
    if (
      !availableBrands.some(
        (brand) => brand.id === id,
      )
    ) {
      availableBrands.push({
        id,

        name: `Selected brand #${id}`,

        slug: "",

        count: null,
      });
    }
  }

  const filteredBrands =
    availableBrands.filter((brand) =>
      brand.name
        .toLowerCase()
        .includes(
          brandSearch.trim().toLowerCase(),
        ),
    );

  // ========================================
  // Toggle Brand
  // ========================================

  function toggleBrand(
    id: number,

    checked: boolean,
  ) {
    setBrandIds((previous) => {
      if (!checked) {
        return previous.filter(
          (value) => value !== id,
        );
      }

      if (previous.length >= 20) {
        return previous;
      }

      return [
        ...new Set([
          ...previous,
          id,
        ]),
      ];
    });
  }

  // ========================================
  // Toggle Stock Status
  // ========================================

  function toggleStock(
    status: ShopStockStatus,

    checked: boolean,
  ) {
    setStockStatuses((previous) =>
      checked
        ? [
            ...new Set([
              ...previous,
              status,
            ]),
          ]
        : previous.filter(
            (value) => value !== status,
          ),
    );
  }

  // ========================================
  // Select Attribute
  // ========================================

  function changeAttribute(
    taxonomy: string,

    value: string,
  ) {
    const termId = Number(value);

    setAttributes((previous) => {
      const remaining = previous.filter(
        (attribute) =>
          attribute.taxonomy !== taxonomy,
      );

      if (
        !Number.isSafeInteger(termId) ||
        termId <= 0
      ) {
        return remaining;
      }

      return [
        ...remaining,

        {
          taxonomy,
          termId,
        },
      ].slice(0, 12);
    });
  }

  // ========================================
  // Navigate with Validated Filters
  // ========================================

  function navigate(
  filters: ShopActiveFilters,
) {
  const href =
    buildShopUrl(
      {
        ...query,

        page: 1,

        filters,
      },

      basePath,
    );

  startTransition(() => {
    router.push(href);
  });

  filterDrawer?.closeDrawer();
}

  // ========================================
  // Apply Filters
  // ========================================

  function applyFilters(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    let minMinor: number | undefined =
      initial.minPrice;

    let maxMinor: number | undefined =
      initial.maxPrice;

    // Convert display currency amounts
    // into WooCommerce minor units.

    if (minorUnit !== undefined) {
      const parsedMin =
        minPrice.trim() === ""
          ? undefined
          : majorToMinor(
              minPrice,
              minorUnit,
            );

      const parsedMax =
        maxPrice.trim() === ""
          ? undefined
          : majorToMinor(
              maxPrice,
              minorUnit,
            );

      if (
        parsedMin === null ||
        parsedMax === null
      ) {
        setError(
          "Enter valid minimum and maximum prices.",
        );

        return;
      }

      minMinor = parsedMin;

      maxMinor = parsedMax;
    }

    if (
      minMinor !== undefined &&
      maxMinor !== undefined &&
      minMinor > maxMinor
    ) {
      setError(
        "Minimum price cannot exceed maximum price.",
      );

      return;
    }

    if (
      (minMinor ?? 0) > 1_000_000_000_000 ||
      (maxMinor ?? 0) > 1_000_000_000_000
    ) {
      setError(
        "The entered price exceeds the allowed limit.",
      );

      return;
    }

    // Reuse server-compatible validation.

    const raw: ShopSearchParams = {
      min_price:
        minMinor !== undefined
          ? String(minMinor)
          : undefined,

      max_price:
        maxMinor !== undefined
          ? String(maxMinor)
          : undefined,

      brand: hideBrandFilter
      ? undefined
      : brandIds.join(","),

      stock: stockStatuses.join(","),

      on_sale:
        onSale ? "1" : undefined,
    };

    for (const attribute of attributes) {
      raw[
        `attr_${attribute.taxonomy}`
      ] = String(attribute.termId);
    }

    navigate(
      parseShopFilters(raw),
    );
  }

  // ========================================
  // Reset Filters
  // ========================================

  function resetFilters() {
    setMinPrice("");

    setMaxPrice("");

    setBrandIds([]);

    setStockStatuses([]);

    setOnSale(false);

    setAttributes([]);

    setBrandSearch("");

    setError("");

    navigate(
      createEmptyShopFilters(),
    );
  }

  // ========================================
  // Render Filter Form
  // ========================================

  return (
    <form
      onSubmit={applyFilters}
      aria-labelledby={panelId}
      aria-busy={isPending}
      className="shop-filter-panel"
    >

      {/* Panel Header */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4">

        <div className="flex items-center gap-2">

          <SlidersHorizontal
            size={17}
            className="text-primary"
            aria-hidden="true"
          />

          <h2
            id={panelId}
            className="text-sm font-semibold"
          >
            Product Filters
          </h2>

        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
        >
          <RotateCcw
            size={13}
            aria-hidden="true"
          />

          Reset All
        </button>

      </div>

      <p className="border-b border-border px-4 py-2 text-xs leading-5 text-muted">

        {dynamicCountsAvailable
            ? "Filter counts reflect the current product collection where available."
            : "Showing available catalog filter information."}

        </p>

      {countShopFilters(initial) > 0 && (
        <p className="border-b border-border px-4 py-3 text-xs font-medium text-primary">
          {countShopFilters(initial)} active filters
        </p>
      )}

      <fieldset
        disabled={isPending}
        className="min-w-0"
      >

        {/* Price Filter */}

        {priceRange && (
          <FilterGroup title="Filter by Price">

            <div className="space-y-3">

              <p className="text-xs leading-5 text-muted">

                Available range:

                {" "}

                {formatFilterPrice(
                  priceRange.minMinor,
                  priceRange.currency,
                )}

                {" – "}

                {formatFilterPrice(
                  priceRange.maxMinor,
                  priceRange.currency,
                )}

              </p>

              <div className="grid grid-cols-2 gap-2">

                <label className="min-w-0">

                  <span className="mb-1 block text-xs text-muted">
                    Min ({priceRange.currency.symbol})
                  </span>

                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={20}
                    value={minPrice}
                    onChange={(event) =>
                      setMinPrice(
                        event.target.value,
                      )
                    }
                    placeholder={String(
                      minorToMajor(
                        priceRange.minMinor,

                        priceRange.currency.minorUnit,
                      ),
                    )}
                    className="shop-filter-input"
                  />

                </label>

                <label className="min-w-0">

                  <span className="mb-1 block text-xs text-muted">
                    Max ({priceRange.currency.symbol})
                  </span>

                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={20}
                    value={maxPrice}
                    onChange={(event) =>
                      setMaxPrice(
                        event.target.value,
                      )
                    }
                    placeholder={String(
                      minorToMajor(
                        priceRange.maxMinor,

                        priceRange.currency.minorUnit,
                      ),
                    )}
                    className="shop-filter-input"
                  />

                </label>

              </div>

            </div>

          </FilterGroup>
        )}

        {!priceRange &&
          (
            initial.minPrice !== undefined ||
            initial.maxPrice !== undefined
          ) && (
            <p className="px-4 py-3 text-xs text-muted">
              Price information is unavailable.
              Existing price filters will be retained
              until you reset them.
            </p>
          )}

        {/* Brand Filter */}

        {!hideBrandFilter &&
          availableBrands.length > 0 && (
          <FilterGroup title="Filter by Brand">

            <div className="relative mb-3">

              <Search
                size={15}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type="search"
                value={brandSearch}
                maxLength={80}
                aria-label="Search brands"
                placeholder="Search brands..."
                onChange={(event) =>
                  setBrandSearch(
                    event.target.value,
                  )
                }
                className="shop-filter-input pl-9"
              />

            </div>

            <div className="shop-filter-scroll">

              {filteredBrands.map((brand) => (

                <label
                  key={brand.id}
                  className="shop-filter-option cursor-pointer"
                >

                  <input
                    type="checkbox"
                    checked={
                      brandIds.includes(
                        brand.id,
                      )
                    }
                    disabled={
                      brandIds.length >= 20 &&
                      !brandIds.includes(
                        brand.id,
                      )
                    }
                    onChange={(event) =>
                      toggleBrand(
                        brand.id,

                        event.target.checked,
                      )
                    }
                    className="h-4 w-4 accent-primary"
                  />

                  <span className="min-w-0 flex-1 break-words">
                    {brand.name}
                  </span>

                  {brand.count !== null && (
                    <span className="text-xs text-muted">
                      {brand.count}
                    </span>
                  )}

                </label>

              ))}

              {!filteredBrands.length && (
                <p className="py-3 text-center text-xs text-muted">
                  No matching brands.
                </p>
              )}

            </div>

          </FilterGroup>
        )}

        {/* Availability Filter */}

        <FilterGroup title="Availability">

          {STOCK_OPTIONS.map((option) => {
            const count =
              data.stockOptions.find(
                (item) =>
                  item.value === option.value,
              )?.count;

            return (
              <label
                key={option.value}
                className="shop-filter-option cursor-pointer"
              >

                <input
                  type="checkbox"
                  checked={
                    stockStatuses.includes(
                      option.value,
                    )
                  }
                  onChange={(event) =>
                    toggleStock(
                      option.value,

                      event.target.checked,
                    )
                  }
                  className="h-4 w-4 accent-primary"
                />

                <span className="flex-1">
                  {option.label}
                </span>

                {typeof count === "number" && (
                  <span className="text-xs text-muted">
                    {count}
                  </span>
                )}

              </label>
            );
          })}

          <div className="mt-3 border-t border-border pt-3">

            <label className="shop-filter-option cursor-pointer">

              <input
                type="checkbox"
                checked={onSale}
                onChange={(event) =>
                  setOnSale(
                    event.target.checked,
                  )
                }
                className="h-4 w-4 accent-primary"
              />

              <span>
                On Sale
              </span>

            </label>

          </div>

        </FilterGroup>

        {/* Global Product Attributes */}

        {attributeGroups.map((group) => {
          const selected =
            attributes.find(
              (attribute) =>
                attribute.taxonomy ===
                group.taxonomy,
            );

          return (
            <FilterGroup
              key={group.id}
              title={group.name}
              defaultOpen={Boolean(selected)}
            >

              <select
                aria-label={`Filter by ${group.name}`}
                value={selected?.termId ?? ""}
                onChange={(event) =>
                  changeAttribute(
                    group.taxonomy,

                    event.target.value,
                  )
                }
                className="shop-filter-input"
              >

                <option value="">
                  All {group.name}
                </option>

                {selected &&
                  !group.terms.some(
                    (term) =>
                      term.id === selected.termId,
                  ) && (
                    <option
                      value={selected.termId}
                    >
                      Selected term #{selected.termId}
                    </option>
                  )}

                {group.terms.map((term) => (

                    <option
                        key={term.id}
                        value={term.id}
                    >

                        {term.name}

                        {typeof term.count === "number"
                        ? ` (${term.count})`
                        : ""}

                    </option>

                ))}

              </select>

            </FilterGroup>
          );
        })}

        {/* Selected attributes missing from
            available metadata remain removable. */}

        {attributes
          .filter(
            (attribute) =>
              !attributeGroups.some(
                (group) =>
                  group.taxonomy ===
                  attribute.taxonomy,
              ),
          )
          .map((attribute) => (
            <div
              key={attribute.taxonomy}
              className="flex items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs"
            >
              <span className="min-w-0 break-words">
                {attribute.taxonomy}: {attribute.termId}
              </span>

              <button
                type="button"
                onClick={() =>
                  changeAttribute(
                    attribute.taxonomy,
                    "",
                  )
                }
                className="shrink-0 text-primary"
              >
                Remove
              </button>
            </div>
          ))}

        {/* Apply Filters */}

        <div className="border-t border-border p-4">

          {error && (
            <p
              role="alert"
              className="mb-3 rounded-md bg-red-50 p-3 text-xs leading-5 text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex h-10 w-full items-center justify-center rounded-md bg-primary px-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {isPending
              ? "Applying Filters..."
              : "Apply Filters"}
          </button>

          {data.status !== "ready" && (
            <p className="mt-3 text-xs leading-5 text-muted">
              Some filter information is temporarily unavailable.
            </p>
          )}

        </div>

      </fieldset>

    </form>
  );
}