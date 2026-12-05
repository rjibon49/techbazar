"use client";

import {
  useId,
  useState,
  useRef,
  useEffect,
} from "react";

import {
  usePathname,
} from "next/navigation";

import {
  ChevronDown,
} from "lucide-react";

import { cn } from "@/lib/utils";

import NavigationLink from
  "./NavigationLink";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface PrimaryNavigationProps {
  items: NavigationItem[];
}

function DropdownLinks({
  items,

  onNavigate,

  depth = 1,
}: {
  items: NavigationItem[];

  onNavigate: () => void;

  depth?: number;
}) {
  if (depth > 5) {
    return null;
  }

  return (
    <ul className="space-y-1">

      {items.map((item) => (
        <li key={item.id}>

          <NavigationLink
            item={item}
            onClick={onNavigate}
            className="block rounded-md px-3 py-2 text-sm text-foreground hover:bg-primary/5 hover:text-primary"
          />

          {item.children.length > 0 && (
            <div className="ml-3 border-l border-border pl-2">

              <DropdownLinks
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

export default function PrimaryNavigation({
  items,
}: PrimaryNavigationProps) {
  const pathname = usePathname();

  const baseId = useId();

  const navRef =
    useRef<HTMLElement>(null);

  const triggerRefs =
    useRef<Map<number, HTMLButtonElement>>(
      new Map(),
    );

  const [openId, setOpenId] =
    useState<number | null>(null);

  function closeDropdown() {
    setOpenId(null);
  }

  useEffect(() => {
    if (openId === null) {
      return;
    }

    function handleOutsideClick(
      event: PointerEvent,
    ) {
      if (
        event.target instanceof Node &&
        navRef.current &&
        !navRef.current.contains(
          event.target,
        )
      ) {
        setOpenId(null);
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
  }, [openId]);

  if (!items.length) {
    return null;
  }

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className="min-w-0 flex-1"

      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget,
          )
        ) {
          closeDropdown();
        }
      }}

      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          openId !== null
        ) {
          event.preventDefault();

          triggerRefs.current
            .get(openId)
            ?.focus();

          closeDropdown();
        }
      }}
    >

      <ul className="flex items-center gap-1">

        {items.map((item) => {
          const hasChildren =
            item.children.length > 0;

          const open =
            openId === item.id;

          const active =
            item.url.replace(/\/+$/, "") ===
            pathname.replace(/\/+$/, "");

          const dropdownId =
            `${baseId}-${item.id}`;

          return (
            <li
              key={item.id}
              className="relative flex items-center"

              onMouseEnter={() => {
                setOpenId(
                  hasChildren
                    ? item.id
                    : null,
                );
              }}

              onMouseLeave={(event) => {
                if (
                  !event.currentTarget.contains(
                    document.activeElement,
                  )
                ) {
                  closeDropdown();
                }
              }}
            >

              <NavigationLink
                item={item}
                onClick={closeDropdown}
                className={cn(
                  "flex h-12 items-center whitespace-nowrap px-3 text-sm font-semibold transition-opacity hover:opacity-80",

                  active && "underline underline-offset-8",
                )}
              />

              {hasChildren && (
                <button
                  ref={(element) => {
                    if (element) {
                      triggerRefs.current.set(
                        item.id,
                        element,
                      );
                    } else {
                      triggerRefs.current.delete(
                        item.id,
                      );
                    }
                  }}
                  type="button"
                  aria-label={`Toggle ${item.label} submenu`}
                  aria-expanded={open}
                  aria-controls={dropdownId}
                  onClick={() =>
                    setOpenId(
                      open
                        ? null
                        : item.id,
                    )
                  }
                  className="flex h-12 w-7 items-center justify-center"
                >

                  <ChevronDown
                    size={15}
                    className={cn(
                      "transition-transform",

                      open && "rotate-180",
                    )}
                  />

                </button>
              )}

              {hasChildren && open && (
                <div
                  id={dropdownId}
                  className="primary-nav-dropdown custom-scrollbar"
                >

                  <DropdownLinks
                    items={item.children}
                    onNavigate={closeDropdown}
                  />

                </div>
              )}

            </li>
          );
        })}

      </ul>

    </nav>
  );
}