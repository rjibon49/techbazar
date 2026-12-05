import Link from "next/link";

import {
  House,
  ChevronRight,
} from "lucide-react";

interface ProductDetailsBreadcrumbProps {
  productName: string;
}

export default function ProductDetailsBreadcrumb({
  productName,
}: ProductDetailsBreadcrumbProps) {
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
            className="inline-flex items-center gap-1.5 text-muted hover:text-primary"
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

        <li>
          <Link
            href="/shop"
            prefetch={false}
            className="text-muted hover:text-primary"
          >
            Shop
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
          className="min-w-0 break-words font-medium text-foreground"
        >
          {productName}
        </li>

      </ol>
    </nav>
  );
}