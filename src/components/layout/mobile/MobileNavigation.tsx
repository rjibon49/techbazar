"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import {
  Menu,
  LayoutGrid,
  List,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";

import { cn } from "@/lib/utils";

import {
  useUIStore,
} from "@/stores/ui-store";

import MobileMenuTree from "./MobileMenuTree";

import MobileContact from "./MobileContact";

import type {
  NavigationItem,
  SiteContact,
  SiteSocial,
} from "@/types/wordpress";

// ==========================================
// Types
// ==========================================

type NavigationTab =
  | "menu"
  | "categories";

interface MobileNavigationProps {
  menuItems: NavigationItem[];

  categoryItems: NavigationItem[];

  contact: SiteContact;

  social: SiteSocial;
}

// ==========================================
// Mobile Navigation Component
// ==========================================

export default function MobileNavigation({
  menuItems,

  categoryItems,

  contact,

  social,
}: MobileNavigationProps) {
  const tabId = useId();

  // ==========================================
  // Element References
  // ==========================================

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const menuTabRef =
    useRef<HTMLButtonElement>(null);

  const categoryTabRef =
    useRef<HTMLButtonElement>(null);

  // ==========================================
  // Navigation Tab State
  // ==========================================

  const [activeTab, setActiveTab] =
    useState<NavigationTab>(
      categoryItems.length > 0
        ? "categories"
        : "menu",
    );

  // ==========================================
  // Global Zustand Drawer State
  // ==========================================

  const open = useUIStore(
    (state) =>
      state.activeDrawer === "mobile-menu",
  );

  const openGlobalDrawer = useUIStore(
    (state) => state.openDrawer,
  );

  const closeGlobalDrawer = useUIStore(
    (state) => state.closeDrawer,
  );

  // ==========================================
  // Responsive Breakpoint Handling
  // ==========================================

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1024px)",
    );

    function handleBreakpointChange(
      event: MediaQueryListEvent,
    ) {
      if (event.matches) {
        closeGlobalDrawer("mobile-menu");
      }
    }

    mediaQuery.addEventListener(
      "change",
      handleBreakpointChange,
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleBreakpointChange,
      );
    };
  }, [closeGlobalDrawer]);

  // ==========================================
  // Navigation Tabs
  // ==========================================

  const tabs = [
    {
      id: "menu" as const,

      label: "Menu",

      icon: List,

      ref: menuTabRef,
    },

    {
      id: "categories" as const,

      label: "Categories",

      icon: LayoutGrid,

      ref: categoryTabRef,
    },
  ];

  // ==========================================
  // Open Drawer
  // ==========================================

  function openDrawer() {
    if (
      window.matchMedia(
        "(min-width: 1024px)",
      ).matches
    ) {
      return;
    }

    openGlobalDrawer("mobile-menu");
  }

  // ==========================================
  // Close Drawer
  // ==========================================

  function closeDrawer() {
    closeGlobalDrawer("mobile-menu");
  }

  // ==========================================
  // Drawer Open State Handler
  // ==========================================

  function handleOpenChange(
    nextOpen: boolean,
  ) {
    if (nextOpen) {
      openDrawer();
    } else {
      closeDrawer();
    }
  }

  // ==========================================
  // Keyboard Navigation
  // ==========================================

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    let nextTab:
      | NavigationTab
      | null = null;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":

        nextTab =
          activeTab === "menu"
            ? "categories"
            : "menu";

        break;

      case "Home":

        nextTab = "menu";

        break;

      case "End":

        nextTab = "categories";

        break;

      default:

        return;
    }

    event.preventDefault();

    setActiveTab(nextTab);

    if (nextTab === "menu") {
      menuTabRef.current?.focus();
    } else {
      categoryTabRef.current?.focus();
    }
  }

  // ==========================================
  // Render Mobile Navigation
  // ==========================================

  return (
    <>

      {/* Mobile Hamburger Button */}

      <button
        ref={triggerRef}
        type="button"
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openDrawer}
        className={cn(
          "flex h-10 w-10 shrink-0",

          "items-center justify-center",

          "rounded-md text-foreground",

          "transition-colors hover:bg-slate-100",

          open && "text-primary",
        )}
      >

        <Menu
          size={25}
          strokeWidth={1.8}
          aria-hidden="true"
        />

      </button>

      {/* Mobile Navigation Drawer */}

      <Drawer
        open={open}
        onOpenChange={handleOpenChange}
        title="Browse TechBazar"
        description="Browse products and website navigation."
        side="left"
        size="sm"
        className="mobile-navigation-drawer"
      >

        {/* Navigation Tabs */}

        <div
          role="tablist"
          aria-label="Navigation sections"
          className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
        >

          {tabs.map((tab) => {
            const Icon = tab.icon;

            const selected =
              activeTab === tab.id;

            return (
              <button
                key={tab.id}
                ref={tab.ref}
                id={`${tabId}-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${tabId}-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onKeyDown={handleTabKeyDown}
                onClick={() =>
                  setActiveTab(tab.id)
                }
                className={cn(
                  "flex min-h-10 items-center justify-center gap-2",

                  "rounded-md px-2 text-xs font-semibold",

                  "transition-colors",

                  selected
                    ? "bg-surface text-primary shadow-sm"
                    : "text-muted hover:text-foreground",
                )}
              >

                <Icon
                  size={16}
                  aria-hidden="true"
                />

                {tab.label}

              </button>
            );
          })}

        </div>

        {/* Primary Navigation Tab Panel */}

        <div
          id={`${tabId}-panel-menu`}
          role="tabpanel"
          aria-labelledby={`${tabId}-menu`}
          hidden={activeTab !== "menu"}
        >

          {activeTab === "menu" && (
            menuItems.length > 0 ? (

              <nav
                aria-label="Mobile primary navigation"
              >

                <MobileMenuTree
                  items={menuItems}
                  onNavigate={closeDrawer}
                />

              </nav>

            ) : (

              <div className="px-3 py-8 text-center text-sm text-muted">

                No navigation menu available.

              </div>

            )
          )}

        </div>

        {/* Product Categories Tab Panel */}

        <div
          id={`${tabId}-panel-categories`}
          role="tabpanel"
          aria-labelledby={`${tabId}-categories`}
          hidden={activeTab !== "categories"}
        >

          {activeTab === "categories" && (
            categoryItems.length > 0 ? (

              <nav
                aria-label="Mobile product categories"
              >

                <MobileMenuTree
                  items={categoryItems}
                  onNavigate={closeDrawer}
                />

              </nav>

            ) : (

              <div className="px-3 py-8 text-center text-sm text-muted">

                No product categories available.

              </div>

            )
          )}

        </div>

        {/* Customer Support Information */}

        <MobileContact
          contact={contact}
          social={social}
        />

      </Drawer>

    </>
  );
}