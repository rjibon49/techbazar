import {
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  Ban,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  ProductInventory,
} from "@/lib/product-details/types";

interface ProductDetailsStockProps {
  inventory: ProductInventory;
}

const STOCK_PRESENTATION = {
  in_stock: {
    icon: CheckCircle2,

    className: "text-green-700",
  },

  low_stock: {
    icon: AlertCircle,

    className: "text-amber-700",
  },

  backorder: {
    icon: Clock,

    className: "text-amber-700",
  },

  out_of_stock: {
    icon: XCircle,

    className: "text-red-600",
  },

  unavailable: {
    icon: Ban,

    className: "text-muted",
  },
} as const;

export default function ProductDetailsStock({
  inventory,
}: ProductDetailsStockProps) {
  const presentation =
    STOCK_PRESENTATION[
      inventory.status
    ];

  const Icon =
    presentation.icon;

  return (
    <div className="space-y-2">

      <div
        role="status"

        className={cn(
          "product-details-stock",

          presentation.className,
        )}
      >

        <Icon
          size={18}

          aria-hidden="true"
        />

        <span>

          {inventory.label}

        </span>

      </div>

      {inventory.status === "backorder" && (

        <p className="text-xs leading-5 text-muted">

          Delivery may require additional time.

        </p>

      )}

    </div>
  );
}