import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";

  label?: string;

  className?: string;
}

export default function Spinner({
  size = "md",

  label = "Loading",

  className,
}: SpinnerProps) {
  const sizes = {
    sm: 16,
    md: 24,
    lg: 36,
  };

  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-flex items-center justify-center text-primary",
        className,
      )}
    >

      <LoaderCircle
        size={sizes[size]}
        className="motion-safe:animate-spin"
        aria-hidden="true"
      />

      <span className="sr-only">
        {label}
      </span>

    </span>
  );
}