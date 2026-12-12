import type { Cart } from "@/lib/cart/schemas";

// This is an optimistic comparison of the reviewed cart, not a payment token.
// Stable ordering makes equivalent API responses produce the same digest.
const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;

export function canonicalReviewCart(cart: Cart): string {
  const items = cart.items.map(item => ({
    key: item.key, id: item.id, quantity: item.quantity,
    variation: item.variation.map(v => [v.attribute, v.value]).sort((a, b) => compare(JSON.stringify(a), JSON.stringify(b))),
    price: item.prices.price, lineSubtotal: item.totals.line_subtotal,
    lineSubtotalTax: item.totals.line_subtotal_tax, lineTotal: item.totals.line_total,
    lineTotalTax: item.totals.line_total_tax,
  })).sort((a, b) => compare(a.key, b.key));
  const coupons = cart.coupons.map(coupon => ({ code: coupon.code, discount: coupon.totals.total_discount, tax: coupon.totals.total_discount_tax }))
    .sort((a, b) => compare(a.code, b.code));
  const t = cart.totals;
  return JSON.stringify({ version: 1, items, coupons, needsShipping: cart.needs_shipping, needsPayment: cart.needs_payment,
    currency: t.currency_code, minorUnit: t.currency_minor_unit, totalItems: t.total_items, totalItemsTax: t.total_items_tax,
    fees: t.total_fees, feesTax: t.total_fees_tax, discount: t.total_discount, discountTax: t.total_discount_tax,
    shipping: t.total_shipping, shippingTax: t.total_shipping_tax, total: t.total_price, tax: t.total_tax });
}

export async function reviewCartFingerprint(cart: Cart): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("Checkout review requires HTTPS or localhost.");
  const bytes = new TextEncoder().encode(canonicalReviewCart(cart));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
