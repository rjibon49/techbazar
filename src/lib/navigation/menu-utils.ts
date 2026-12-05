import type {
  NavigationItem,
} from "@/types/wordpress";

import {
  normalizeNavigationLink,
} from "./links";

export function prepareNavigationItems(
  items: NavigationItem[],
  depth = 1,
  ancestors = new Set<number>(),
): NavigationItem[] {
  if (depth > 5) {
    return [];
  }

  const result: NavigationItem[] = [];

  const seen = new Set<number>();

  for (const item of items) {
    if (
      seen.has(item.id) ||
      ancestors.has(item.id)
    ) {
      continue;
    }

    seen.add(item.id);

    const url = normalizeNavigationLink(
      item.url,
    );

    const label = item.label.trim();

    if (!url || !label) {
      continue;
    }

    const nextAncestors = new Set(
      ancestors,
    );

    nextAncestors.add(item.id);

    result.push({
      ...item,

      label,

      url,

      external: /^https?:\/\//i.test(url),

      children: prepareNavigationItems(
        item.children ?? [],
        depth + 1,
        nextAncestors,
      ),
    });
  }

  return result.sort(
    (a, b) =>
      a.order - b.order ||
      a.id - b.id,
  );
}

export function flattenNavigationItems(
  items: NavigationItem[],
): NavigationItem[] {
  return items.flatMap((item) => [
    item,

    ...flattenNavigationItems(
      item.children,
    ),
  ]);
}