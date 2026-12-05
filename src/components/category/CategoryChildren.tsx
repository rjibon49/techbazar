import CategoryGrid from
  "./CategoryGrid";

import type {
  HomepageCategory,
} from "@/lib/homepage/categories";

interface CategoryChildrenProps {
  categories: HomepageCategory[];
}

export default function CategoryChildren({
  categories,
}: CategoryChildrenProps) {
  if (!categories.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="subcategory-title"
      className="category-children"
    >

      <h2
        id="subcategory-title"
        className="mb-4 text-lg font-bold text-foreground md:text-xl"
      >

        Shop by Subcategory

      </h2>

      <CategoryGrid
        categories={categories}
        desktopColumns={6}
        tabletColumns={3}
        mobileColumns={2}
        showCount
      />

    </section>
  );
}