import Link from "next/link";

import {
  Home,
  ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;

  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];

  showHome?: boolean;

  className?: string;
}

export default function Breadcrumb({
  items,

  showHome = true,

  className,
}: BreadcrumbProps) {
  const links = showHome
    ? [
        {
          label: "Home",
          href: "/",
        },
        ...items,
      ]
    : items;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "py-3 text-xs md:text-sm",
        className,
      )}
    >

      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">

        {links.map((item, index) => {
          const isLast =
            index === links.length - 1;

          return (
            <li
              key={`${index}-${item.label}`}
              className="flex min-w-0 items-center gap-2"
            >

              {index > 0 && (
                <ChevronRight
                  size={13}
                  className="shrink-0 text-muted"
                  aria-hidden="true"
                />
              )}

              {isLast || !item.href ? (

                <span
                  aria-current={
                    isLast ? "page" : undefined
                  }
                  className="break-words font-medium text-foreground"
                >
                  {item.label}
                </span>

              ) : (

                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-muted hover:text-primary"
                >

                  {index === 0 &&
                    showHome && (
                      <Home
                        size={14}
                        aria-hidden="true"
                      />
                    )}

                  {item.label}

                </Link>

              )}

            </li>
          );
        })}

      </ol>

    </nav>
  );
}