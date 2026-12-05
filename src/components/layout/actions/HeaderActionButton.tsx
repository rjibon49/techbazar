"use client";

import type {
  LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
  useUIStore,
  type StorefrontDrawer,
} from "@/stores/ui-store";

interface HeaderActionButtonProps {
  drawer: StorefrontDrawer;

  label: string;

  icon: LucideIcon;

  count?: number;

  showLabel?: boolean;

  className?: string;
}

export default function HeaderActionButton({
  drawer,
  label,
  icon: Icon,
  count,
  showLabel = true,
  className,
}: HeaderActionButtonProps) {
  const activeDrawer = useUIStore(
    (state) => state.activeDrawer,
  );

  const openDrawer = useUIStore(
    (state) => state.openDrawer,
  );

  const expanded =
    activeDrawer === drawer;

  const validCount =
    typeof count === "number" &&
    Number.isSafeInteger(count) &&
    count > 0;

  return (
    <button
      type="button"
      aria-label={
        validCount
          ? `${label}, ${count} items`
          : label
      }
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={() => openDrawer(drawer)}
      className={cn(
        "header-action-button",
        "group relative flex min-h-11 min-w-10",
        "flex-col items-center justify-center gap-1",
        "rounded-md text-foreground",
        "transition-colors hover:text-primary",

        expanded && "text-primary",

        className,
      )}
    >
      <span className="relative inline-flex">

        <Icon
          size={24}
          strokeWidth={1.7}
          aria-hidden="true"
        />

        {validCount && (
          <span
            aria-hidden="true"
            className="absolute -right-2.5 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}

      </span>

      {showLabel && (
        <span className="text-[11px] text-muted group-hover:text-primary">
          {label}
        </span>
      )}
    </button>
  );
}