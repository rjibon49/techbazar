"use client";

import {
  useState,
  type FormEvent,
} from "react";

import {
  TicketPercent,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";

import {
  cartCouponInputSchema,
} from "@/lib/cart/mutation-schemas";

import {
  formatCartAmount,
} from "@/lib/cart/format";

import {
  useCartStore,
  selectCartIsBusy,
} from "@/stores/cart-store";

// ==========================================
// Coupon Feedback
// ==========================================

interface CouponFeedback {
  type: "success" | "error";
  message: string;
}

// ==========================================
// Cart Coupon Form
// ==========================================

export default function CartCouponForm() {
  const [code, setCode] =
    useState("");

  const [feedback, setFeedback] =
    useState<CouponFeedback | null>(
      null,
    );

  const [
    pendingCode,
    setPendingCode,
  ] = useState<string | null>(null);

  // ========================================
  // Cart State
  // ========================================

  const cart =
    useCartStore(
      (state) => state.cart,
    );

  const busy =
    useCartStore(
      selectCartIsBusy,
    );

  const activeMutation =
    useCartStore(
      (state) => state.activeMutation,
    );

  const applyCoupon =
    useCartStore(
      (state) => state.applyCoupon,
    );

  const removeCoupon =
    useCartStore(
      (state) => state.removeCoupon,
    );

  const coupons =
    cart?.coupons ?? [];

  const applying =
    activeMutation === "apply-coupon";

  const removing =
    activeMutation === "remove-coupon";

  // ========================================
  // Apply Coupon
  // ========================================

  async function handleApply(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy) {
      return;
    }

    setFeedback(null);

    const parsed =
      cartCouponInputSchema.safeParse({
        code,
      });

    if (!parsed.success) {
      setFeedback({
        type: "error",
        message:
          "Please enter a valid coupon code.",
      });

      return;
    }

    const alreadyApplied =
      coupons.some(
        (coupon) =>
          coupon.code.toLowerCase() ===
          parsed.data.code.toLowerCase(),
      );

    if (alreadyApplied) {
      setFeedback({
        type: "error",
        message:
          "This coupon is already applied.",
      });

      return;
    }

    const result =
      await applyCoupon(
        parsed.data.code,
      );

    if (!result.success) {
      setFeedback({
        type: "error",
        message: result.message,
      });

      return;
    }

    setCode("");

    setFeedback({
      type: "success",
      message:
        "Coupon applied successfully.",
    });
  }

  // ========================================
  // Remove Coupon
  // ========================================

  async function handleRemove(
    couponCode: string,
  ) {
    if (busy) {
      return;
    }

    setFeedback(null);
    setPendingCode(couponCode);

    try {
      const result =
        await removeCoupon(couponCode);

      if (!result.success) {
        setFeedback({
          type: "error",
          message: result.message,
        });

        return;
      }

      setFeedback({
        type: "success",
        message:
          "Coupon removed successfully.",
      });
    } finally {
      setPendingCode(null);
    }
  }

  // ========================================
  // Render Coupon Interface
  // ========================================

  return (
    <section
      aria-labelledby="cart-coupon-heading"
      className="border-t border-border pt-5"
    >
      <h3
        id="cart-coupon-heading"
        className="flex items-center gap-2 text-sm font-semibold"
      >
        <TicketPercent
          size={18}
          aria-hidden="true"
        />

        Have a coupon code?
      </h3>

      <form
        onSubmit={handleApply}
        className="mt-3 flex gap-2"
      >
        <label
          htmlFor="cart-coupon-code"
          className="sr-only"
        >
          Coupon code
        </label>

        <input
          id="cart-coupon-code"
          type="text"
          value={code}
          maxLength={200}
          autoComplete="off"
          spellCheck={false}
          disabled={busy}
          placeholder="Enter coupon code"
          onChange={(event) => {
            setCode(event.target.value);
            setFeedback(null);
          }}
          className="h-10 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
        />

        <Button
          type="submit"
          size="sm"
          loading={applying}
          disabled={
            busy ||
            !code.trim()
          }
          className="h-10 shrink-0"
        >
          Apply
        </Button>
      </form>

      {/* Applied Coupons */}

      {coupons.length > 0 && (
        <ul
          aria-label="Applied coupons"
          className="mt-4 space-y-2"
        >
          {coupons.map((coupon) => (
            <li
              key={coupon.code}
              className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3"
            >
              <TicketPercent
                size={17}
                className="shrink-0 text-green-700"
                aria-hidden="true"
              />

              <div className="min-w-0 flex-1">
                <p className="break-all text-xs font-semibold text-green-800">
                  {coupon.code}
                </p>

                <p className="mt-1 text-xs text-green-700">
                  Saved{" "}
                  {formatCartAmount(
                    coupon.totals.total_discount,
                    coupon.totals,
                  )}
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  handleRemove(coupon.code)
                }
                aria-label={`Remove coupon ${coupon.code}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-green-800 hover:bg-green-100 disabled:opacity-50"
              >
                {removing &&
                pendingCode === coupon.code ? (
                  <Loader2
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <X
                    size={16}
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Coupon Success Feedback */}

      {feedback?.type === "success" && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 text-xs text-green-700"
        >
          <CheckCircle2
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          <span>
            {feedback.message}
          </span>
        </div>
      )}

      {/* Coupon Error Feedback */}

      {feedback?.type === "error" && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 text-xs text-red-700"
        >
          <AlertCircle
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          <span>
            {feedback.message}
          </span>
        </div>
      )}
    </section>
  );
}