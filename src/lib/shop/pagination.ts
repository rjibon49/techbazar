export type PaginationItem =
  | number
  | "left-ellipsis"
  | "right-ellipsis";

// ==========================================
// Generate Pagination Items
// ==========================================

export function getPaginationItems(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PaginationItem[] {
  if (
    !Number.isSafeInteger(totalPages) ||
    totalPages <= 0
  ) {
    return [];
  }

  const current = Math.min(
    Math.max(
      Number.isSafeInteger(currentPage)
        ? currentPage
        : 1,
      1,
    ),
    totalPages,
  );

  const siblings = Math.min(
    Math.max(
      Number.isSafeInteger(siblingCount)
        ? siblingCount
        : 1,
      0,
    ),
    3,
  );

  if (totalPages <= 7) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1,
    );
  }

  const visiblePages =
    new Set<number>([
      1,
      totalPages,
    ]);

  for (
    let page = current - siblings;
    page <= current + siblings;
    page++
  ) {
    if (
      page >= 1 &&
      page <= totalPages
    ) {
      visiblePages.add(page);
    }
  }

  const pages =
    [...visiblePages].sort(
      (a, b) => a - b,
    );

  const items: PaginationItem[] = [];

  for (
    let index = 0;
    index < pages.length;
    index++
  ) {
    const page = pages[index];

    if (index > 0) {
      const previous = pages[index - 1];

      const gap =
        page - previous;

      if (gap === 2) {
        items.push(previous + 1);
      } else if (gap > 2) {
        items.push(
          page <= current
            ? "left-ellipsis"
            : "right-ellipsis",
        );
      }
    }

    items.push(page);
  }

  return items;
}