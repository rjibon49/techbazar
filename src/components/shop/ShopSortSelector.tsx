"use client";

import {
  useTransition,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  SHOP_SORT_OPTIONS,
  normalizeShopSort,
} from "@/lib/shop/sorting";

import {
  buildShopUrl,
} from "@/lib/shop/query";

import {
  SHOP_CONFIG,
} from "@/lib/shop/config";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface ShopSortSelectorProps {
  query: ShopQuery;

  basePath?: string;
}

export default function ShopSortSelector({
  query,

  basePath = SHOP_CONFIG.path,
}: ShopSortSelectorProps) {
  const router = useRouter();

  const [
    isPending,
    startTransition,
  ] = useTransition();

  const currentSort =
    normalizeShopSort(
      query.sort,
    );

  function changeSort(
    value: string,
  ) {
    const sort =
      normalizeShopSort(value);

    if (sort === currentSort) {
      return;
    }

    const href =
      buildShopUrl(
        {
          ...query,

          page: 1,

          sort,
        },

        basePath,
      );

    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <label className="inline-flex min-w-0 items-center gap-2">

      <span className="shrink-0 text-xs font-medium text-muted">

        Sort:

      </span>

      <select
        value={currentSort}
        disabled={isPending}
        aria-label="Sort products"
        aria-busy={isPending}
        onChange={(event) =>
          changeSort(
            event.target.value,
          )
        }
        className="shop-sort-select"

      >

        {SHOP_SORT_OPTIONS.map(
          (option) => (

            <option
              key={option.value}
              value={option.value}
            >

              {option.label}

            </option>

          ),
        )}

      </select>

    </label>
  );
}