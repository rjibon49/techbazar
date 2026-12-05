import Link from "next/link";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;

  totalPages: number;

  basePath: string;

  searchParams?: Record<
    string,
    string | string[] | undefined
  >;

  className?: string;
}

type PageItem = number | "ellipsis";

function getPageItems(
  current: number,
  total: number,
): PageItem[] {
  if (total <= 7) {
    return Array.from(
      { length: total },
      (_, index) => index + 1,
    );
  }

  const selected = new Set<number>([
    1,
    total,

    current - 1,
    current,
    current + 1,
  ]);

  if (current <= 3) {
    selected.add(2);
    selected.add(3);
    selected.add(4);
  }

  if (current >= total - 2) {
    selected.add(total - 1);
    selected.add(total - 2);
    selected.add(total - 3);
  }

  const pages = [...selected]
    .filter(
      (page) =>
        page >= 1 &&
        page <= total,
    )
    .sort((a, b) => a - b);

  const result: PageItem[] = [];

  pages.forEach((page, index) => {
    if (
      index > 0 &&
      page - pages[index - 1] > 1
    ) {
      result.push("ellipsis");
    }

    result.push(page);
  });

  return result;
}

export default function Pagination({
  currentPage,

  totalPages,

  basePath,

  searchParams = {},

  className,
}: PaginationProps) {
  if (
    !Number.isSafeInteger(totalPages) ||
    totalPages <= 1
  ) {
    return null;
  }

  const page = Number.isSafeInteger(currentPage)
    ? Math.min(
        Math.max(currentPage, 1),
        totalPages,
      )
    : 1;

  function buildUrl(targetPage: number) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(
      searchParams,
    )) {
      if (key === "page" || value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        value.forEach((item) =>
          params.append(key, item),
        );
      } else {
        params.set(key, value);
      }
    }

    if (targetPage > 1) {
      params.set(
        "page",
        String(targetPage),
      );
    }

    const query = params.toString();

    return query
      ? `${basePath}?${query}`
      : basePath;
  }

  const items = getPageItems(
    page,
    totalPages,
  );

  const itemClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-md border border-border bg-surface px-2 text-sm font-medium hover:border-primary hover:text-primary md:h-10 md:min-w-10";

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-wrap items-center justify-center gap-1.5 py-6",
        className,
      )}
    >

      {page > 1 ? (
        <Link
          href={buildUrl(page - 1)}
          aria-label="Previous page"
          className={itemClass}
        >
          <ChevronLeft size={17} />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            itemClass,
            "pointer-events-none opacity-40",
          )}
        >
          <ChevronLeft size={17} />
        </span>
      )}

      {items.map((item, index) =>
        item === "ellipsis" ? (

          <span
            key={`ellipsis-${index}`}
            className="px-1 text-muted"
          >
            ...
          </span>

        ) : item === page ? (

          <span
            key={item}
            aria-current="page"
            className="inline-flex h-9 min-w-9 items-center justify-center rounded-md bg-primary px-2 text-sm font-semibold text-primary-foreground md:h-10 md:min-w-10"
          >
            {item}
          </span>

        ) : (

          <Link
            key={item}
            href={buildUrl(item)}
            aria-label={`Page ${item}`}
            className={itemClass}
          >
            {item}
          </Link>

        ),
      )}

      {page < totalPages ? (
        <Link
          href={buildUrl(page + 1)}
          aria-label="Next page"
          className={itemClass}
        >
          <ChevronRight size={17} />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            itemClass,
            "pointer-events-none opacity-40",
          )}
        >
          <ChevronRight size={17} />
        </span>
      )}

    </nav>
  );
}