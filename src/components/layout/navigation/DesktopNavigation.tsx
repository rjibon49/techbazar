import Container from
  "@/components/layout/Container";

import CategoryMegaMenu from
  "./CategoryMegaMenu";

import PrimaryNavigation from
  "./PrimaryNavigation";

import {
  prepareNavigationItems,
} from "@/lib/navigation/menu-utils";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface DesktopNavigationProps {
  primaryItems: NavigationItem[];

  categoryItems: NavigationItem[];
}

export default function DesktopNavigation({
  primaryItems,

  categoryItems,
}: DesktopNavigationProps) {
  const primary =
    prepareNavigationItems(
      primaryItems,
    );

  const categories =
    prepareNavigationItems(
      categoryItems,
    );

  if (
    !primary.length &&
    !categories.length
  ) {
    return null;
  }

  return (
    <div className="desktop-navigation hidden lg:block">

      <Container>

        <div className="relative flex items-center gap-5">

          <CategoryMegaMenu
            items={categories}
          />

          <PrimaryNavigation
            items={primary}
          />

        </div>

      </Container>

    </div>
  );
}