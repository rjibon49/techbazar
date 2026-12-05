"use client";

import {
  Minus,
  Plus,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;

  onChange: (value: number) => void;

  min?: number;

  max?: number;

  disabled?: boolean;

  className?: string;
}

export default function QuantitySelector({
  value,

  onChange,

  min = 1,

  max = 999,

  disabled = false,

  className,
}: QuantitySelectorProps) {
  const lower = Math.max(
    1,
    Math.floor(min),
  );

  const upper = Math.max(
    lower,
    Math.floor(max),
  );

  function update(next: number) {
    if (
      disabled ||
      !Number.isFinite(next)
    ) {
      return;
    }

    onChange(
      Math.min(
        Math.max(Math.floor(next), lower),
        upper,
      ),
    );
  }

  return (
    <div
      role="group"
      aria-label="Product quantity"
      className={cn(
        "inline-flex h-11 items-center overflow-hidden rounded-md border border-border bg-surface",
        className,
      )}
    >
      <button
        type="button"
        disabled={
          disabled || value <= lower
        }
        aria-label="Decrease quantity"
        onClick={() => update(value - 1)}
        className="flex h-full w-10 items-center justify-center hover:bg-slate-100 disabled:opacity-40"
      >
        <Minus size={16} />
      </button>

      <output
        aria-live="polite"
        aria-label="Quantity"
        className="flex h-full w-12 items-center justify-center border-x border-border text-sm font-medium"
      >
        {value}
      </output>

      <button
        type="button"
        disabled={
          disabled || value >= upper
        }
        aria-label="Increase quantity"
        onClick={() => update(value + 1)}
        className="flex h-full w-10 items-center justify-center hover:bg-slate-100 disabled:opacity-40"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}