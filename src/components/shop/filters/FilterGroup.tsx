import type {
  ReactNode,
} from "react";

import {
  ChevronDown,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface FilterGroupProps {
  title: string;

  children: ReactNode;

  defaultOpen?: boolean;

  className?: string;
}

export default function FilterGroup({
  title,

  children,

  defaultOpen = true,

  className,
}: FilterGroupProps) {
  return (
    <details
      open={defaultOpen}
      className={cn(
        "shop-filter-group group",

        className,
      )}
    >
      <summary className="shop-filter-summary">

        <span className="text-sm font-semibold text-foreground">

          {title}

        </span>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className="shrink-0 text-muted transition-transform group-open:rotate-180"
        />

      </summary>

      <div className="shop-filter-content">

        {children}

      </div>

    </details>
  );
}