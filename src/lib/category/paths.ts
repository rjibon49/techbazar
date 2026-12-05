import type {
  WooCategory,
} from "@/types/woocommerce";

const MAX_CATEGORY_DEPTH = 10;

// ==========================================
// Validate Category Route Segments
// ==========================================

export function normalizeCategorySegments(
  segments: readonly string[],
): string[] | null {
  if (
    segments.length === 0 ||
    segments.length > MAX_CATEGORY_DEPTH
  ) {
    return null;
  }

  const normalized: string[] = [];

  for (const segment of segments) {
    const value = segment.trim();

    if (
      !value ||
      value.length > 600 ||
      value === "." ||
      value === ".." ||
      /[/\\?#\u0000-\u001F\u007F]/.test(value)
    ) {
      return null;
    }

    normalized.push(value);
  }

  return normalized;
}

// ==========================================
// Retrieve Category Ancestors
// ==========================================

export function getCategoryAncestors(
  category: WooCategory,

  categories: readonly WooCategory[],
): WooCategory[] {
  const categoryMap = new Map(
    categories.map((item) => [
      item.id,
      item,
    ]),
  );

  const ancestors: WooCategory[] = [];

  const visited = new Set<number>([
    category.id,
  ]);

  let parentId = category.parent ?? 0;

  while (
    parentId > 0 &&
    ancestors.length < MAX_CATEGORY_DEPTH - 1
  ) {
    if (visited.has(parentId)) {
      break;
    }

    const parent =
      categoryMap.get(parentId);

    if (!parent) {
      break;
    }

    visited.add(parent.id);

    ancestors.unshift(parent);

    parentId = parent.parent ?? 0;
  }

  return ancestors;
}

// ==========================================
// Build Hierarchical Category URL
// ==========================================

export function buildCategoryPath(
  category: WooCategory,

  categories: readonly WooCategory[],
): string {
  const ancestors =
    getCategoryAncestors(
      category,
      categories,
    );

  const segments = [
    ...ancestors.map(
      (item) => item.slug,
    ),

    category.slug,
  ];

  return `/product-category/${segments
    .map((slug) => encodeURIComponent(slug))
    .join("/")}`;
}