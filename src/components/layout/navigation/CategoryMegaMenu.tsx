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
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";

import NavigationLink from
  "./NavigationLink";

import MegaMenuPanel from
  "./MegaMenuPanel";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface CategoryMegaMenuProps {
  items: NavigationItem[];
}

export default function CategoryMegaMenu({
  items,
}: CategoryMegaMenuProps) {
  const menuId = useId();

  const wrapperRef =
    useRef<HTMLDivElement>(null);

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const categoryRefs =
    useRef<Array<HTMLButtonElement | null>>([]);

  const [open, setOpen] = useState(false);

  const [activeId, setActiveId] =
    useState<number | null>(null);

  const activeCategory =
    items.find(
      (item) => item.id === activeId,
    ) ?? items[0];

  function closeMenu(
    restoreFocus = false,
  ) {
    setOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function toggleMenu() {
    setOpen((previous) => !previous);
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(
      event: PointerEvent,
    ) {
      if (
        event.target instanceof Node &&
        wrapperRef.current &&
        !wrapperRef.current.contains(
          event.target,
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );
    };
  }, [open]);

  function handleTriggerKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();

      closeMenu(true);

      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setOpen(true);

      requestAnimationFrame(() => {
        categoryRefs.current[0]?.focus();
      });
    }
  }

  function handleCategoryKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,

    index: number,
  ) {
    let nextIndex: number | null = null;

    switch (event.key) {
      case "ArrowDown":

        nextIndex =
          (index + 1) % items.length;

        break;

      case "ArrowUp":

        nextIndex =
          (index - 1 + items.length) %
          items.length;

        break;

      case "Home":

        nextIndex = 0;

        break;

      case "End":

        nextIndex = items.length - 1;

        break;

      case "Escape":

        event.preventDefault();

        closeMenu(true);

        return;

      case "ArrowRight": {
        event.preventDefault();

        const panel =
          wrapperRef.current?.querySelector(
            "[data-mega-panel]",
          );

        panel
          ?.querySelector<HTMLElement>("a")
          ?.focus();

        return;
      }

      default:

        return;
    }

    if (nextIndex !== null) {
      event.preventDefault();

      setActiveId(
        items[nextIndex].id,
      );

      categoryRefs.current[
        nextIndex
      ]?.focus();
    }
  }

  if (!items.length) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className="category-menu-wrapper"

      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          closeMenu();
        }
      }}

      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();

          closeMenu(true);
        }
      }}
    >

      {/* All Categories Trigger */}

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className="category-menu-trigger"
      >

        <Menu
          size={21}
          aria-hidden="true"
        />

        <span className="flex-1 text-left">
          All Categories
        </span>

        <ChevronDown
          size={17}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-200",

            open && "rotate-180",
          )}
        />

      </button>

      {/* Dropdown */}

      {open && activeCategory && (
        <div
          id={menuId}
          className="category-mega-menu"
        >

          {/* Parent Category Sidebar */}

          <div className="category-mega-sidebar custom-scrollbar">

            <ul className="py-1">

              {items.map((item, index) => {
                const active =
                  activeCategory.id === item.id;

                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center border-b border-border/50 last:border-b-0",

                      active && "bg-primary/5",
                    )}
                    onMouseEnter={() =>
                      setActiveId(item.id)
                    }
                  >

                    <NavigationLink
                      item={item}
                      onClick={() => closeMenu()}
                      className={cn(
                        "min-w-0 flex-1 px-4 py-3 text-sm font-medium",

                        active
                          ? "text-primary"
                          : "text-foreground hover:text-primary",
                      )}
                    />

                    <button
                      ref={(element) => {
                        categoryRefs.current[index] =
                          element;
                      }}
                      type="button"
                      aria-label={`Explore ${item.label} subcategories`}
                      aria-pressed={active}
                      onFocus={() =>
                        setActiveId(item.id)
                      }
                      onClick={() =>
                        setActiveId(item.id)
                      }
                      onKeyDown={(event) =>
                        handleCategoryKeyDown(
                          event,
                          index,
                        )
                      }
                      className={cn(
                        "flex h-11 w-10 shrink-0 items-center justify-center",

                        active
                          ? "text-primary"
                          : "text-muted",
                      )}
                    >

                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                      />

                    </button>

                  </li>
                );
              })}

            </ul>

          </div>

          {/* Active Category Panel */}

          <div
            data-mega-panel
            className="custom-scrollbar min-w-0 flex-1 overflow-y-auto"
          >

            <MegaMenuPanel
              item={activeCategory}
              onNavigate={() => closeMenu()}
            />

          </div>

        </div>
      )}

    </div>
  );
}