"use client";

import {
  Save,
  RotateCcw,
} from "lucide-react";

import Button from "@/components/ui/Button";

interface Props {
  customer: boolean;

  loading: boolean;

  saving: boolean;

  disabled: boolean;

  hasDraft: boolean;

  canSave: boolean;

  updatedAt: string | null;

  error: string | null;

  notice: string | null;

  onSave: () => void;

  onRestore: () => void;
}

export default function CheckoutDraftControls({
  customer,

  loading,

  saving,

  disabled,

  hasDraft,

  canSave,

  updatedAt,

  error,

  notice,

  onSave,

  onRestore,
}: Props) {
  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5">

      <h2 className="text-lg font-semibold">
        Save Checkout Information
      </h2>

      <p className="text-sm leading-6 text-muted">
        {customer
          ? "Save your checkout information and continue from another device."
          : "Save your checkout information in this browser for up to 24 hours."}
      </p>

      {loading && (
        <p
          role="status"
          className="text-sm text-muted"
        >
          Checking saved checkout information...
        </p>
      )}

      {updatedAt && (
        <p className="text-xs text-muted">
          Last saved:{" "}
          {new Date(
            updatedAt,
          ).toLocaleString()}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}

      <Button
        type="button"
        fullWidth
        variant="outline"
        loading={saving}
        disabled={
          disabled ||
          !canSave ||
          loading ||
          saving
        }
        onClick={onSave}
      >
        <Save size={16} />

        Save Checkout Information
      </Button>

      {(hasDraft || error) && (
        <Button
          type="button"
          fullWidth
          variant="outline"
          disabled={
            disabled ||
            loading ||
            saving
          }
          onClick={onRestore}
        >
          <RotateCcw size={16} />

          Reload Saved Checkout
        </Button>
      )}

      <p className="text-xs leading-5 text-muted">
        Saving a checkout draft does not place an
        order, reserve inventory or authorize
        payment.
      </p>

    </section>
  );
}