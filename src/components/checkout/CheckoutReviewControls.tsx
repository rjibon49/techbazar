"use client";

import {
  ShieldCheck,
} from "lucide-react";

import Button from "@/components/ui/Button";

interface Props {
  disabled: boolean;

  reviewing: boolean;

  validated: boolean;

  error: string | null;

  onReview: () => void;
}

export default function CheckoutReviewControls({
  disabled,

  reviewing,

  validated,

  error,

  onReview,
}: Props) {
  return (
    <div className="space-y-3">

      <Button
        type="button"
        fullWidth
        loading={reviewing}
        disabled={
          disabled ||
          reviewing
        }
        onClick={onReview}
      >
        Review Checkout
      </Button>

      {validated && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          <ShieldCheck
            size={18}
            className="shrink-0"
          />

          <span>
            Checkout review completed.
            Final payment authorization is not
            enabled yet.
          </span>

        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <Button
        type="button"
        fullWidth
        disabled
      >
        Continue to Payment
      </Button>

      <p className="text-center text-xs leading-5 text-muted">
        Payment and order submission are not
        enabled yet.
      </p>

    </div>
  );
}