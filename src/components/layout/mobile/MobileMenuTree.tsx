"use client";

import {
  useId,
  useState,
} from "react";

import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

import NavigationLink from
  "@/components/layout/navigation/NavigationLink";

import type {
  NavigationItem,
} from "@/types/wordpress";

interface MobileMenuTreeProps {
  items: NavigationItem[];

  onNavigate?: () => void;

  depth?: number;
}

interface MobileMenuItemProps {
  item: NavigationItem;

  onNavigate?: () => void;

  depth: number;
}

// ==========================================
// Individual Mobile Menu Item
// ==========================================

function MobileMenuItem({
  item,

  onNavigate,

  depth,
}: MobileMenuItemProps) {
  const panelId = useId();

  const [expanded, setExpanded] =
    useState(false);

  const hasChildren =
    item.children.length > 0 &&
    depth < 5;

  return (
    <li className="min-w-0">

      {/* Menu Label & Toggle */}

      <div
        className={cn(
          "flex min-h-11 items-center",

          depth === 1 &&
            "border-b border-border/60",

          expanded &&
            "bg-primary/5",
        )}
      >

        <NavigationLink
          item={item}
          onClick={onNavigate}
          className={cn(
            "min-w-0 flex-1 break-words px-3 py-3 text-sm transition-colors",

            depth === 1
              ? "font-medium text-foreground"
              : "text-muted",

            "hover:text-primary",
          )}
        />

        {hasChildren && (
          <button
            type="button"
            aria-label={`${
              expanded ? "Collapse" : "Expand"
            } ${item.label}`}
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() =>
              setExpanded((previous) => !previous)
            }
            className="flex h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-primary"
          >

            <ChevronDown
              size={17}
              aria-hidden="true"
              className={cn(
                "transition-transform duration-200",

                expanded && "rotate-180",
              )}
            />

          </button>
        )}

      </div>

      {/* Nested Navigation */}

      {hasChildren && (
        <div
          id={panelId}
          hidden={!expanded}
          className="ml-3 border-l border-border pl-1"
        >

          {expanded && (
            <MobileMenuTree
              items={item.children}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          )}

        </div>
      )}

    </li>
  );
}

// ==========================================
// Recursive Mobile Navigation Tree
// ==========================================

export default function MobileMenuTree({
  items,

  onNavigate,

  depth = 1,
}: MobileMenuTreeProps) {
  if (
    !items.length ||
    depth > 5
  ) {
    return null;
  }

  return (
    <ul className="w-full">

      {items.map((item) => (

        <MobileMenuItem
          key={item.id}
          item={item}
          depth={depth}
          onNavigate={onNavigate}
        />

      ))}

    </ul>
  );
}