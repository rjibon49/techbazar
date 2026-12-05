"use client";

import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;

  error?: string;

  hint?: string;

  startIcon?: ReactNode;

  endIcon?: ReactNode;

  wrapperClassName?: string;
}

const Input = forwardRef<
  HTMLInputElement,
  InputProps
>(
  (
    {
      label,

      error,

      hint,

      startIcon,

      endIcon,

      wrapperClassName,

      className,

      id,

      required,

      ...props
    },
    ref,
  ) => {
    const generatedId = useId();

    const inputId = id ?? generatedId;

    const descriptionId =
      `${inputId}-description`;

    return (
      <div
        className={cn(
          "w-full space-y-1.5",
          wrapperClassName,
        )}
      >
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground"
          >
            {label}

            {required && (
              <span
                className="ml-1 text-danger"
                aria-hidden="true"
              >
                *
              </span>
            )}
          </label>
        )}

        <div className="relative">
          {startIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
              {startIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error || hint
                ? descriptionId
                : undefined
            }
            className={cn(
              "h-11 w-full rounded-md border",
              "bg-surface px-3 text-sm",
              "text-foreground",
              "placeholder:text-muted/70",
              "transition-colors",
              "focus:border-primary",
              "focus:outline-none",
              "focus:ring-2 focus:ring-primary/15",
              "disabled:cursor-not-allowed",
              "disabled:bg-slate-100",
              "disabled:opacity-60",

              error
                ? "border-danger"
                : "border-border",

              startIcon && "pl-10",

              endIcon && "pr-10",

              className,
            )}
            {...props}
          />

          {endIcon && (
            <div className="absolute inset-y-0 right-3 flex items-center text-muted">
              {endIcon}
            </div>
          )}
        </div>

        {error ? (
          <p
            id={descriptionId}
            className="text-xs text-danger"
          >
            {error}
          </p>
        ) : hint ? (
          <p
            id={descriptionId}
            className="text-xs text-muted"
          >
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;