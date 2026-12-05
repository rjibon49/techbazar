import type {
  WooProduct,
} from "@/types/woocommerce";

export interface SelectedProductDiagnostics {
  requestedIds: number[];

  returnedIds: number[];

  missingIds: number[];

  requestedCount: number;

  returnedCount: number;
}

// ==========================================
// Normalize Selected Product IDs
// ==========================================

export function normalizeSelectedProductIds(
  ids: readonly number[] | null | undefined,

  limit = 48,
): number[] {
  const safeLimit =
    Number.isFinite(limit)
      ? Math.min(
          Math.max(Math.floor(limit), 1),
          48,
        )
      : 48;

  const seen = new Set<number>();

  const result: number[] = [];

  for (const id of ids ?? []) {
    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      seen.has(id)
    ) {
      continue;
    }

    seen.add(id);

    result.push(id);

    if (result.length >= safeLimit) {
      break;
    }
  }

  return result;
}

// ==========================================
// Preserve Administrator Ordering
// ==========================================

export function sortSelectedProducts(
  products: WooProduct[],

  ids: readonly number[],
): WooProduct[] {
  const productMap = new Map(
    products.map((product) => [
      product.id,
      product,
    ]),
  );

  return ids.flatMap((id) => {
    const product = productMap.get(id);

    return product ? [product] : [];
  });
}

// ==========================================
// Selected Product Diagnostics
// ==========================================

export function getSelectedProductDiagnostics(
  requestedIds: readonly number[],

  products: WooProduct[],
): SelectedProductDiagnostics {
  const returnedIds =
    products.map(
      (product) => product.id,
    );

  const returnedSet =
    new Set(returnedIds);

  const missingIds =
    requestedIds.filter(
      (id) => !returnedSet.has(id),
    );

  return {
    requestedIds: [...requestedIds],

    returnedIds,

    missingIds,

    requestedCount:
      requestedIds.length,

    returnedCount:
      returnedIds.length,
  };
}