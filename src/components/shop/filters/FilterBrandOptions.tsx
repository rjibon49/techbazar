"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  Search,
} from "lucide-react";

import FilterGroup from "./FilterGroup";

import type {
  ShopFilterBrand,
} from "@/lib/shop/filters/types";

interface FilterBrandOptionsProps {
  brands: ShopFilterBrand[];
}

export default function FilterBrandOptions({
  brands,
}: FilterBrandOptionsProps) {
  const [search, setSearch] =
    useState("");

  const filteredBrands =
    useMemo(() => {
      const value =
        search.trim().toLowerCase();

      if (!value) {
        return brands;
      }

      return brands.filter(
        (brand) =>
          brand.name
            .toLowerCase()
            .includes(value) ||

          brand.slug
            .toLowerCase()
            .includes(value),
      );
    }, [brands, search]);

  if (!brands.length) {
    return null;
  }

  return (
    <FilterGroup title="Filter by Brand">

      {/* Brand Search */}

      <div className="relative mb-3">

        <Search
          size={15}
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          type="search"
          value={search}
          maxLength={80}
          placeholder="Search brands..."
          aria-label="Search available brands"
          onChange={(event) =>
            setSearch(
              event.target.value,
            )
          }
          className="shop-filter-input pl-9"
        />

      </div>

      {/* Brand Options */}

      <div
        className="shop-filter-scroll"
        aria-label="Available product brands"
      >

        {filteredBrands.map(
          (brand) => (

            <label
              key={brand.id}
              className="shop-filter-option"
            >

              <input
                type="checkbox"
                disabled
                aria-label={brand.name}
                className="h-4 w-4 shrink-0 accent-primary"
              />

              <span className="min-w-0 flex-1 break-words">

                {brand.name}

              </span>

              {brand.count !== null && (
                <span className="shrink-0 text-xs text-muted">

                  {brand.count.toLocaleString(
                    "en-BD",
                  )}

                </span>
              )}

            </label>

          ),
        )}

        {!filteredBrands.length && (

          <p
            role="status"
            className="py-4 text-center text-xs text-muted"
          >

            No matching brands.

          </p>

        )}

      </div>

    </FilterGroup>
  );
}