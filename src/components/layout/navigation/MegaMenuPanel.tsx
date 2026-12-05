import {
  ArrowRight,
} from "lucide-react";

import NavigationLink from
  "./NavigationLink";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface MegaMenuPanelProps {
  item: NavigationItem;

  onNavigate?: () => void;
}

function NestedCategoryLinks({
  items,

  onNavigate,

  depth = 1,
}: {
  items: NavigationItem[];

  onNavigate?: () => void;

  depth?: number;
}) {
  if (
    !items.length ||
    depth > 5
  ) {
    return null;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id}>

          <NavigationLink
            item={item}
            onClick={onNavigate}
            className="block text-sm leading-relaxed text-muted hover:text-primary"
          />

          {item.children.length > 0 && (
            <div className="mt-2 border-l border-border pl-3">

              <NestedCategoryLinks
                items={item.children}
                onNavigate={onNavigate}
                depth={depth + 1}
              />

            </div>
          )}

        </li>
      ))}
    </ul>
  );
}

export default function MegaMenuPanel({
  item,

  onNavigate,
}: MegaMenuPanelProps) {
  return (
    <div className="min-w-0 flex-1 bg-surface p-6">

      {/* Parent Category Heading */}

      <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-4">

        <h2 className="text-xl font-bold text-foreground">
          {item.label}
        </h2>

        <NavigationLink
          item={item}
          onClick={onNavigate}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          View All

          <ArrowRight size={15} />

        </NavigationLink>

      </div>

      {/* Category Groups */}

      {item.children.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-8 gap-y-7 xl:grid-cols-3">

          {item.children.map((child) => (
            <div
              key={child.id}
              className="min-w-0"
            >

              <NavigationLink
                item={child}
                onClick={onNavigate}
                className="mb-3 block text-sm font-semibold text-foreground hover:text-primary"
              />

              <NestedCategoryLinks
                items={child.children}
                onNavigate={onNavigate}
              />

            </div>
          ))}

        </div>
      ) : (
        <div className="py-10 text-center">

          <p className="mb-4 text-sm text-muted">
            Explore products in this category.
          </p>

          <NavigationLink
            item={item}
            onClick={onNavigate}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >

            Browse {item.label}

            <ArrowRight size={16} />

          </NavigationLink>

        </div>
      )}

    </div>
  );
}