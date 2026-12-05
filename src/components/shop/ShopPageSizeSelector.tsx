"use client";

import {
  useTransition,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  SHOP_CONFIG,
  SHOP_PAGE_SIZES,
} from "@/lib/shop/config";

import {
  buildShopUrl,
  normalizeShopPageSize,
} from "@/lib/shop/query";

import type {
  ShopQuery,
} from "@/lib/shop/types";

interface ShopPageSizeSelectorProps {
  query: ShopQuery;

  basePath?: string;
}

export default function ShopPageSizeSelector({
  query,

  basePath = SHOP_CONFIG.path,
}: ShopPageSizeSelectorProps) {
  const router = useRouter();

  const [isPending, startTransition] =
    useTransition();

  function changePageSize(
    value: string,
  ) {
    const perPage =
      normalizeShopPageSize(value);

    if (perPage === query.perPage) {
      return;
    }

    const href = buildShopUrl(
      {
        ...query,

        page: 1,

        perPage,
      },

      basePath,
    );

    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <label className="inline-flex items-center gap-2">

      <span className="text-xs font-medium text-muted">
        Show:
      </span>

      <select
        value={query.perPage}
        disabled={isPending}
        aria-label="Products per page"
        aria-busy={isPending}
        onChange={(event) =>
          changePageSize(
            event.target.value,
          )
        }
        className="h-9 min-w-16 cursor-pointer rounded-md border border-border bg-surface px-2 text-sm font-medium text-foreground outline-none focus:border-primary disabled:cursor-wait disabled:opacity-60"
      >

        {SHOP_PAGE_SIZES.map((size) => (

          <option
            key={size}
            value={size}
          >
            {size}
          </option>

        ))}

      </select>

    </label>
  );
}