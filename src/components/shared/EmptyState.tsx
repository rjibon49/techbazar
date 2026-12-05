import Link from "next/link";

import {
  PackageOpen,
} from "lucide-react";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;

  description?: string;

  icon?: ReactNode;

  actionText?: string;

  actionUrl?: string;

  className?: string;
}

export default function EmptyState({
  title,

  description,

  icon,

  actionText,

  actionUrl,

  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center",
        "rounded-lg border border-dashed border-border",
        "bg-surface px-6 py-14 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-muted">
        {icon || (
          <PackageOpen
            size={30}
            strokeWidth={1.5}
          />
        )}
      </div>

      <h3 className="text-lg font-semibold text-foreground">
        {title}
      </h3>

      {description && (
        <p className="mt-2 max-w-md text-sm text-muted">
          {description}
        </p>
      )}

      {actionText && actionUrl && (
        <Link
          href={actionUrl}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          {actionText}
        </Link>
      )}
    </div>
  );
}