import "server-only";

import {
  getSiteSettingsSafe,
  getNavigationMenusSafe,
} from "@/lib/wordpress";

import {
  getCategoryNavigationSafe,
} from "@/lib/navigation/categories";

import AnnouncementBar from
  "./AnnouncementBar";

import TopBar from "./TopBar";

import MainHeader from "./MainHeader";

import DesktopNavigation from
  "@/components/layout/navigation/DesktopNavigation";

import MobileHeader from
  "@/components/layout/mobile/MobileHeader";

import StorefrontDrawers from
  "@/components/layout/actions/StorefrontDrawers";

export default async function Header() {
  const [settings, menus] =
    await Promise.all([
      getSiteSettingsSafe(),

      getNavigationMenusSafe(),
    ]);

  const categoryItems =
    menus.categories.length > 0
      ? menus.categories
      : await getCategoryNavigationSafe();

  const mobileItems =
    menus.mobile.length > 0
      ? menus.mobile
      : menus.primary;

  return (
    <>
      <header className="site-header">

        <AnnouncementBar
          announcement={
            settings.announcement
          }
        />

        <TopBar
          contact={settings.contact}
          items={menus.topbar}
        />

        <MainHeader
          branding={settings.branding}
        />

        <DesktopNavigation
          primaryItems={menus.primary}
          categoryItems={categoryItems}
        />

        <MobileHeader
          branding={settings.branding}
          contact={settings.contact}
          social={settings.social}
          menuItems={mobileItems}
          categoryItems={categoryItems}
        />

      </header>

      <StorefrontDrawers />

    </>
  );
}