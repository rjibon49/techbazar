import Container from
  "@/components/layout/Container";

import HeaderLogo from
  "@/components/layout/header/HeaderLogo";

import HeaderSearch from
  "@/components/layout/header/HeaderSearch";

import HeaderActions from
  "@/components/layout/header/HeaderActions";

import MobileNavigation from
  "./MobileNavigation";

import {
  prepareNavigationItems,
} from "@/lib/navigation/menu-utils";

import type {
  SiteBranding,
  SiteContact,
  SiteSocial,
  NavigationItem,
} from "@/types/wordpress";

interface MobileHeaderProps {
  branding: SiteBranding;

  contact: SiteContact;

  social: SiteSocial;

  menuItems: NavigationItem[];

  categoryItems: NavigationItem[];
}

export default function MobileHeader({
  branding,
  contact,
  social,
  menuItems,
  categoryItems,
}: MobileHeaderProps) {
  const navigation =
    prepareNavigationItems(menuItems);

  const categories =
    prepareNavigationItems(categoryItems);

  return (
    <div className="mobile-header border-b border-border bg-surface lg:hidden">

      <Container className="px-3">

        <div className="flex min-h-16 items-center justify-between gap-2 py-2">

          <div className="flex min-w-0 flex-1 items-center gap-2">

            <MobileNavigation
              menuItems={navigation}
              categoryItems={categories}
              contact={contact}
              social={social}
            />

            <div className="mobile-header-logo min-w-0">

              <HeaderLogo
                branding={branding}
              />

            </div>

          </div>

          <HeaderActions
            variant="mobile"
          />

        </div>

        <div className="pb-3">

          <HeaderSearch
            enabled
            className="w-full"
          />

        </div>

      </Container>

    </div>
  );
}