"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";

import * as Dialog from
  "@radix-ui/react-dialog";

import {
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  FilterDrawerProvider,
} from "./filters/FilterDrawerContext";

// ==========================================
// Component Props
// ==========================================

interface ShopFilterDrawerProps {
  children: ReactNode;

  activeCount?: number;
}

const DESKTOP_BREAKPOINT =
  "(min-width: 1024px)";

// ==========================================
// Mobile Shop Filter Drawer
// ==========================================

export default function ShopFilterDrawer({
  children,

  activeCount = 0,
}: ShopFilterDrawerProps) {
  const [open, setOpen] =
    useState(false);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const safeActiveCount =
    Number.isSafeInteger(activeCount) &&
    activeCount > 0
      ? activeCount
      : 0;

  // ========================================
  // Close Drawer
  // ========================================

  const closeDrawer = useCallback(() => {
    setOpen(false);
  }, []);

  // ========================================
  // Close When Entering Desktop Breakpoint
  // ========================================

  useEffect(() => {
    const mediaQuery =
      window.matchMedia(
        DESKTOP_BREAKPOINT,
      );

    function handleBreakpointChange(
      event: MediaQueryListEvent,
    ) {
      if (event.matches) {
        closeDrawer();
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
  }, [closeDrawer]);

  // ========================================
  // Drawer Open State
  // ========================================

  function handleOpenChange(
    nextOpen: boolean,
  ) {
    if (
      nextOpen &&
      window.matchMedia(
        DESKTOP_BREAKPOINT,
      ).matches
    ) {
      return;
    }

    setOpen(nextOpen);
  }

  // ========================================
  // Drawer Rendering
  // ========================================

  return (
    <Dialog.Root
      open={open}
      onOpenChange={handleOpenChange}
      modal={true}
    >

      {/* Mobile Filter Trigger */}

      <Dialog.Trigger asChild>

        <button
          ref={triggerRef}
          type="button"
          className="mobile-shop-filter-trigger"
          aria-label={
            safeActiveCount > 0
              ? `Open product filters, ${safeActiveCount} active`
              : "Open product filters"
          }
        >

          <SlidersHorizontal
            size={18}
            aria-hidden="true"
          />

          <span>

            Filters

          </span>

          {safeActiveCount > 0 && (

            <span
              aria-hidden="true"
              className="mobile-shop-filter-count"
            >

              {safeActiveCount}

            </span>

          )}

        </button>

      </Dialog.Trigger>

      {/* Drawer Portal */}

      <Dialog.Portal>

        <Dialog.Overlay
          className="mobile-shop-filter-overlay"
        />

        <Dialog.Content
          className="mobile-shop-filter-drawer"

          onOpenAutoFocus={(event) => {
            if (
              closeButtonRef.current
            ) {
              event.preventDefault();

              closeButtonRef.current.focus();
            }
          }}

          onCloseAutoFocus={(event) => {
            // Do not restore focus to a
            // hidden mobile trigger on desktop.

            if (
              window.matchMedia(
                DESKTOP_BREAKPOINT,
              ).matches
            ) {
              event.preventDefault();

              return;
            }

            const trigger =
              triggerRef.current;

            if (trigger?.isConnected) {
              event.preventDefault();

              trigger.focus();
            }
          }}
        >

          {/* Drawer Header */}

          <div className="mobile-shop-filter-header">

            <div className="min-w-0">

              <Dialog.Title
                className="text-lg font-bold text-foreground"
              >

                Filter Products

              </Dialog.Title>

              <Dialog.Description
                className="mt-1 text-xs leading-5 text-muted"
              >

                Refine your product selection
                using the available filters.

              </Dialog.Description>

            </div>

            <Dialog.Close asChild>

              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close product filters"
                className="mobile-shop-filter-close"
              >

                <X
                  size={22}
                  aria-hidden="true"
                />

              </button>

            </Dialog.Close>

          </div>

          {/* Drawer Scrollable Content */}

          <div className="mobile-shop-filter-body">

            <FilterDrawerProvider
              closeDrawer={closeDrawer}
            >

              {children}

            </FilterDrawerProvider>

          </div>

          {/* Drawer Footer */}

          <div className="mobile-shop-filter-footer">

            <Dialog.Close asChild>

              <button
                type="button"
                className="flex h-10 w-full items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:border-primary"
              >

                Close Filters

              </button>

            </Dialog.Close>

          </div>

        </Dialog.Content>

      </Dialog.Portal>

    </Dialog.Root>
  );
}