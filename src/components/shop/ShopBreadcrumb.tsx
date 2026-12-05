import Link from "next/link";

import {
  ChevronRight,
  House,
} from "lucide-react";

export default function ShopBreadcrumb() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-5"
    >
      <ol className="flex flex-wrap items-center gap-2 text-sm">

        <li>
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-primary"
          >
            <House
              size={15}
              aria-hidden="true"
            />

            Home
          </Link>
        </li>

        <li aria-hidden="true">
          <ChevronRight
            size={15}
            className="text-muted"
          />
        </li>

        <li
          aria-current="page"
          className="font-medium text-foreground"
        >
          Shop
        </li>

      </ol>
    </nav>
  );
}