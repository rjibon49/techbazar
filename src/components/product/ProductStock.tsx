import {
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface ProductStockProps {
  inStock: boolean;

  className?: string;
}

export default function ProductStock({
  inStock,

  className,
}: ProductStockProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",

        inStock
          ? "text-green-700"
          : "text-red-600",

        className,
      )}
    >
      {inStock ? (
        <CheckCircle2
          size={14}
          aria-hidden="true"
        />
      ) : (
        <XCircle
          size={14}
          aria-hidden="true"
        />
      )}

      {inStock
        ? "In Stock"
        : "Out of Stock"}
    </span>
  );
}