"use client";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import Button from "@/components/ui/Button";

import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;

  description?: string;

  onRetry?: () => void;

  className?: string;
}

export default function ErrorState({
  title = "Something went wrong",

  description =
    "We could not load this content. Please try again.",

  onRetry,

  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center",
        "rounded-lg border border-border",
        "bg-surface px-6 py-12 text-center",

        className,
      )}
    >

      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-danger">

        <AlertCircle
          size={30}
          strokeWidth={1.5}
        />

      </div>

      <h2 className="text-lg font-semibold text-foreground">

        {title}

      </h2>

      <p className="mt-2 max-w-md text-sm text-muted">

        {description}

      </p>

      {onRetry && (

        <Button
          variant="outline"
          onClick={onRetry}
          className="mt-5"
        >

          <RefreshCw size={16} />

          Try Again

        </Button>

      )}

    </div>
  );
}