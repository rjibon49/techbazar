import {
  forwardRef,
  type ButtonHTMLAttributes,
} from "react";

import {
  cva,
  type VariantProps,
} from "class-variance-authority";

import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center",
    "gap-2 whitespace-nowrap rounded-md",
    "font-semibold transition-colors",
    "focus-visible:outline-2",
    "focus-visible:outline-offset-2",
    "focus-visible:outline-primary",
    "disabled:pointer-events-none",
    "disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:brightness-95",

        secondary:
          "bg-secondary text-secondary-foreground hover:brightness-110",

        outline:
          "border border-border bg-surface text-foreground hover:bg-slate-50",

        ghost:
          "text-foreground hover:bg-slate-100",

        danger:
          "bg-danger text-white hover:bg-red-700",

        success:
          "bg-success text-white hover:bg-green-700",

        link:
          "text-primary underline-offset-4 hover:underline",
      },

      size: {
        sm:
          "h-9 px-3 text-xs",

        md:
          "h-11 px-5 text-sm",

        lg:
          "h-12 px-6 text-base",

        icon:
          "h-11 w-11",
      },

      fullWidth: {
        true: "w-full",

        false: "",
      },
    },

    defaultVariants: {
      variant: "primary",

      size: "md",

      fullWidth: false,
    },
  },
);

export interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

const Button = forwardRef<
  HTMLButtonElement,
  ButtonProps
>(
  (
    {
      children,

      className,

      variant,

      size,

      fullWidth,

      loading = false,

      disabled,

      type = "button",

      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading}
        className={cn(
          buttonVariants({
            variant,
            size,
            fullWidth,
          }),
          className,
        )}
        {...props}
      >
        {loading && (
          <LoaderCircle
            size={17}
            className="animate-spin"
            aria-hidden="true"
          />
        )}

        {children}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;