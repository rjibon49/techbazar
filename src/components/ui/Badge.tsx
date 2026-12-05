import type {
  HTMLAttributes,
} from "react";

import {
  cva,
  type VariantProps,
} from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex items-center",
    "gap-1 whitespace-nowrap",
    "rounded px-2 py-1",
    "text-[11px] font-semibold",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-slate-100 text-slate-700",

        primary:
          "bg-primary/10 text-primary",

        success:
          "bg-green-100 text-green-700",

        danger:
          "bg-red-100 text-red-700",

        warning:
          "bg-amber-100 text-amber-800",

        sale:
          "bg-red-600 text-white",

        outline:
          "border border-border text-foreground",
      },
    },

    defaultVariants: {
      variant: "default",
    },
  },
);

interface BadgeProps
  extends
    HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export default function Badge({
  children,

  className,

  variant,

  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        badgeVariants({ variant }),
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}