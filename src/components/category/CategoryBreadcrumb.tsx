import Link from "next/link";

import {
  ChevronRight,
  House,
} from "lucide-react";

import type {
  CategoryArchive,
} from "@/lib/category/types";

interface CategoryBreadcrumbProps {
  category: CategoryArchive;

  ancestors: CategoryArchive[];
}

export default function CategoryBreadcrumb({
  category,

  ancestors,
}: CategoryBreadcrumbProps) {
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

        {ancestors.map((ancestor) => (
          <li
            key={ancestor.id}
            className="inline-flex items-center gap-2"
          >
            <ChevronRight
              size={15}
              aria-hidden="true"
              className="text-muted"
            />

            <Link
              href={ancestor.href}
              prefetch={false}
              className="text-muted hover:text-primary"
            >

              {ancestor.name}

            </Link>

          </li>
        ))}

        <li className="inline-flex items-center gap-2">

          <ChevronRight
            size={15}
            aria-hidden="true"
            className="text-muted"
          />

          <span
            aria-current="page"
            className="font-medium text-foreground"
          >

            {category.name}

          </span>

        </li>

      </ol>

    </nav>
  );
}