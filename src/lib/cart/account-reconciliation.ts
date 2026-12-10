import "server-only";

import { AuthError } from "@/lib/auth/errors";

import {
  ACCOUNT_CART_CONFIG,
  accountCartItemSchema,
  accountCartSnapshotSchema,
  type AccountCartItem,
  type AccountCartSnapshot,
} from "./account-schemas";

import {
  MAX_CART_QUANTITY,
} from "./mutation-schemas";

import type {
  Cart,
} from "./schemas";

// ==========================================
// Cart Reconciliation Types
// ==========================================

export type CartReconciliationConflict = {
  productId: number;

  requestedQuantity: number;

  maximumQuantity: number;

  reason:
    | "QUANTITY_LIMIT"
    | "SOLD_INDIVIDUALLY"
    | "VARIATION_REVIEW_REQUIRED";
};

export interface CartMergePlan {
  snapshot: AccountCartSnapshot;

  conflicts: CartReconciliationConflict[];
}

interface QuantityRestriction {
  maximum: number;

  soldIndividually: boolean;
}

// ==========================================
// Validate Account Cart Snapshot
// ==========================================

function validateSnapshot(
  snapshot: unknown,
): AccountCartSnapshot {
  const parsed =
    accountCartSnapshotSchema.safeParse(
      snapshot,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  return parsed.data;
}

// ==========================================
// Normalize Variation Attributes
// ==========================================

function normalizeItem(
  item: AccountCartItem,
): AccountCartItem {
  const parsed =
    accountCartItemSchema.safeParse(
      item,
    );

  if (!parsed.success) {
    throw new AuthError(
      "INVALID_INPUT",
    );
  }

  const attributes =
    new Set<string>();

  const variation =
    [...parsed.data.variation]
      .sort((first, second) => {
        if (
          first.attribute <
          second.attribute
        ) {
          return -1;
        }

        if (
          first.attribute >
          second.attribute
        ) {
          return 1;
        }

        return 0;
      });

  for (const attribute of variation) {
    if (
      attributes.has(
        attribute.attribute,
      )
    ) {
      throw new AuthError(
        "ACCOUNT_CART_RECONCILIATION_REQUIRED",
      );
    }

    attributes.add(
      attribute.attribute,
    );
  }

  return {
    id: parsed.data.id,

    quantity: parsed.data.quantity,

    variation,
  };
}

// ==========================================
// Stable Cart Line Identity
// ==========================================

export function accountCartItemKey(
  item: AccountCartItem,
): string {
  const normalized =
    normalizeItem(item);

  return JSON.stringify([
    normalized.id,

    normalized.variation.map(
      (attribute) => [
        attribute.attribute,
        attribute.value,
      ],
    ),
  ]);
}

// ==========================================
// Validate Unique Cart Lines
// ==========================================

function uniqueItems(
  items: AccountCartItem[],
): Map<string, AccountCartItem> {
  const result =
    new Map<string, AccountCartItem>();

  for (const item of items) {
    const normalized =
      normalizeItem(item);

    const key =
      accountCartItemKey(
        normalized,
      );

    if (result.has(key)) {
      throw new AuthError(
        "ACCOUNT_CART_RECONCILIATION_REQUIRED",
      );
    }

    result.set(
      key,

      normalized,
    );
  }

  return result;
}

// ==========================================
// Normalize Coupon Codes
// ==========================================

function mergeCoupons(
  customerCoupons: string[],

  guestCoupons: string[],
): string[] {
  const coupons =
    new Map<string, string>();

  for (
    const code of [
      ...customerCoupons,
      ...guestCoupons,
    ]
  ) {
    const key =
      code.toLowerCase();

    if (!coupons.has(key)) {
      coupons.set(
        key,
        code,
      );
    }
  }

  if (
    coupons.size >
    ACCOUNT_CART_CONFIG.maximumCoupons
  ) {
    throw new AuthError(
      "ACCOUNT_CART_LIMIT_EXCEEDED",
    );
  }

  return [...coupons.values()];
}

// ==========================================
// Extract WooCommerce Cart Snapshot
// ==========================================

export function createAccountCartSnapshot(
  cart: Cart,
): AccountCartSnapshot {
  if (
    cart.items.length >
    ACCOUNT_CART_CONFIG.maximumItems
  ) {
    throw new AuthError(
      "ACCOUNT_CART_LIMIT_EXCEEDED",
    );
  }

  const items =
    cart.items.map((item) =>
      normalizeItem({
        id: item.id,

        quantity: item.quantity,

        variation:
          item.variation.map(
            (attribute) => ({
              attribute:
                attribute.attribute,

              value:
                attribute.value,
            }),
          ),
      }),
    );

  uniqueItems(items);

  return validateSnapshot({
    items,

    coupons: mergeCoupons(
      [],

      cart.coupons.map(
        (coupon) => coupon.code,
      ),
    ),
  });
}

// ==========================================
// Extract Known Quantity Restrictions
// ==========================================

function getQuantityRestrictions(
  carts: readonly Cart[],
): Map<string, QuantityRestriction> {
  const restrictions =
    new Map<
      string,
      QuantityRestriction
    >();

  for (const cart of carts) {
    for (const item of cart.items) {
      const key =
        accountCartItemKey({
          id: item.id,

          quantity: item.quantity,

          variation: item.variation,
        });

      const maximum =
        Math.min(
          MAX_CART_QUANTITY,

          item.sold_individually
            ? 1
            : item.quantity_limits.maximum,
        );

      const previous =
        restrictions.get(key);

      restrictions.set(
        key,

        {
          maximum: previous
            ? Math.min(
                previous.maximum,
                maximum,
              )
            : maximum,

          soldIndividually:
            item.sold_individually ||
            previous?.soldIndividually ===
              true,
        },
      );
    }
  }

  return restrictions;
}

// ==========================================
// Build Customer Cart Merge Plan
// ==========================================

export function buildAccountCartMergePlan(
  customerSnapshot: AccountCartSnapshot,

  guestSnapshot: AccountCartSnapshot,

  validatedCarts: readonly Cart[] = [],
): CartMergePlan {
  const customer =
    validateSnapshot(
      customerSnapshot,
    );

  const guest =
    validateSnapshot(
      guestSnapshot,
    );

  const combined =
    uniqueItems(
      customer.items,
    );

  const guestItems =
    uniqueItems(
      guest.items,
    );

  const restrictions =
    getQuantityRestrictions(
      validatedCarts,
    );

  const conflicts:
    CartReconciliationConflict[] = [];

  // ========================================
  // Combine Matching Cart Lines
  // ========================================

  for (
    const [key, item] of guestItems
  ) {
    const existing =
      combined.get(key);

    combined.set(
      key,

      {
        ...item,

        quantity:
          (existing?.quantity ?? 0) +
          item.quantity,
      },
    );
  }

  if (
    combined.size >
    ACCOUNT_CART_CONFIG.maximumItems
  ) {
    throw new AuthError(
      "ACCOUNT_CART_LIMIT_EXCEEDED",
    );
  }

  // ========================================
  // Detect Quantity and Variation Conflicts
  // ========================================

  const items: AccountCartItem[] = [];

  for (
    const [key, item] of combined
  ) {
    const restriction =
      restrictions.get(key);

    const maximum =
      restriction?.maximum ??
      MAX_CART_QUANTITY;

    if (item.quantity > maximum) {
      conflicts.push({
        productId: item.id,

        requestedQuantity:
          item.quantity,

        maximumQuantity:
          maximum,

        reason:
          restriction?.soldIndividually
            ? "SOLD_INDIVIDUALLY"
            : "QUANTITY_LIMIT",
      });
    }

    // WooCommerce response attributes may
    // be display labels rather than valid
    // add-item request attribute identifiers.
    // Require explicit review before replay.

    if (item.variation.length > 0) {
      conflicts.push({
        productId: item.id,

        requestedQuantity:
          item.quantity,

        maximumQuantity:
          maximum,

        reason:
          "VARIATION_REVIEW_REQUIRED",
      });
    }

    if (
      item.quantity >
      MAX_CART_QUANTITY
    ) {
      throw new AuthError(
        "ACCOUNT_CART_LIMIT_EXCEEDED",
      );
    }

    items.push(item);
  }

  // No quantities are silently reduced.
  // The executor must reject or explicitly
  // resolve conflicts before committing.

  const snapshot =
    validateSnapshot({
      items,

      coupons: mergeCoupons(
        customer.coupons,

        guest.coupons,
      ),
    });

  return {
    snapshot,

    conflicts,
  };
}

// ==========================================
// Require a Conflict-Free Merge Plan
// ==========================================

export function requireValidMergePlan(
  plan: CartMergePlan,
): AccountCartSnapshot {
  if (plan.conflicts.length > 0) {
    throw new AuthError(
      "ACCOUNT_CART_RECONCILIATION_REQUIRED",
    );
  }

  return validateSnapshot(
    plan.snapshot,
  );
}