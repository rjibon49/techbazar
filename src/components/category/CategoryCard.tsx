import Link from "next/link";

import {
  LayoutGrid,
} from "lucide-react";

import ProductImage from
  "@/components/product/ProductImage";

import { cn } from "@/lib/utils";

import type {
  HomepageCategory,
} from "@/lib/homepage/categories";

interface CategoryCardProps {
  category: HomepageCategory;

  showCount?: boolean;

  className?: string;
}

export default function CategoryCard({
  category,

  showCount = true,

  className,
}: CategoryCardProps) {
  return (
    <Link
      href={category.href}
      prefetch={false}
      className={cn(
        "group flex h-full min-w-0 flex-col items-center",

        "rounded-xl border border-border bg-surface",

        "p-3 text-center md:p-4",

        "transition-all duration-200",

        "hover:border-primary/50 hover:shadow-sm",

        className,
      )}
    >

      {/* Category Image */}

      <div className="relative mx-auto w-full max-w-40">

        <div className="aspect-square overflow-hidden rounded-full bg-slate-100">

          {category.image ? (

            <ProductImage
              src={category.image}
              alt={category.imageAlt}
              sizes="160px"
              className="rounded-full bg-slate-100"
              imageClassName="p-3 transition-transform duration-300 group-hover:scale-105"
            />

          ) : (

            <div className="flex h-full w-full items-center justify-center text-slate-400">

              <LayoutGrid
                size={40}
                strokeWidth={1.3}
                aria-hidden="true"
              />

            </div>

          )}

        </div>

      </div>

      {/* Category Name */}

      <h3 className="mt-4 line-clamp-2 text-sm font-semibold leading-5 text-foreground group-hover:text-primary">

        {category.name}

      </h3>

      {/* Product Count */}

      {showCount && (
        <p className="mt-1 text-xs text-muted">

          {category.count.toLocaleString("en-BD")}

          {" "}

          {category.count === 1
            ? "Product"
            : "Products"}

        </p>
      )}

    </Link>
  );
}