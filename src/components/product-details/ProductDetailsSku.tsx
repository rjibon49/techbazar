"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Copy,
  Check,
} from "lucide-react";

interface ProductDetailsSkuProps {
  sku: string;
}

export default function ProductDetailsSku({
  sku,
}: ProductDetailsSkuProps) {
  const [status, setStatus] =
    useState<
      "idle" | "copied" | "failed"
    >("idle");

  const timeoutRef =
    useRef<
      ReturnType<typeof setTimeout> | null
    >(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(
          timeoutRef.current,
        );
      }
    };
  }, []);

  async function copySku() {
    try {
      await navigator.clipboard.writeText(
        sku,
      );

      setStatus("copied");
    } catch {
      setStatus("failed");
    }

    if (timeoutRef.current !== null) {
      clearTimeout(
        timeoutRef.current,
      );
    }

    timeoutRef.current = setTimeout(
      () => {
        setStatus("idle");

        timeoutRef.current = null;
      },

      2000,
    );
  }

  if (!sku.trim()) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">

      <dt className="font-semibold">

        SKU:

      </dt>

      <dd className="flex min-w-0 flex-wrap items-center gap-2">

        <span className="break-all text-muted">

          {sku}

        </span>

        <button
          type="button"

          onClick={copySku}

          aria-label="Copy product SKU"

          title="Copy SKU"

          className="product-sku-copy-button"
        >

          {status === "copied" ? (

            <Check
              size={15}

              aria-hidden="true"
            />

          ) : (

            <Copy
              size={15}

              aria-hidden="true"
            />

          )}

        </button>

        <span
          role="status"

          className="text-xs text-muted"
        >

          {status === "copied"
            ? "Copied"
            : status === "failed"
              ? "Unable to copy"
              : ""}

        </span>

      </dd>

    </div>
  );
}