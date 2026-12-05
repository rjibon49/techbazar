"use client";

import {
  useRef,
  type ReactNode,
} from "react";

import * as Dialog from "@radix-ui/react-dialog";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;

  onOpenChange: (open: boolean) => void;

  title: string;

  description?: string;

  children: ReactNode;

  footer?: ReactNode;

  side?: "left" | "right" | "bottom";

  size?: "sm" | "md" | "lg";

  className?: string;

  restoreFocus?: boolean;
}

const drawerSizes = {
  sm: "max-w-[320px]",
  md: "max-w-[420px]",
  lg: "max-w-[560px]",
};

export default function Drawer({
  open,

  onOpenChange,

  title,

  description,

  children,

  footer,

  side = "right",

  size = "md",

  className,

  restoreFocus = true,
}: DrawerProps) {
  const previousFocusRef =
    useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
    >
      <Dialog.Portal>

        {/* Background Overlay */}

        <Dialog.Overlay
          className="ui-overlay fixed inset-0 z-[100] bg-black/50"
        />

        {/* Drawer Content */}

        <Dialog.Content
          {...(!description
            ? { "aria-describedby": undefined }
            : {})}

          onOpenAutoFocus={() => {
            const element =
              document.activeElement;

            previousFocusRef.current =
              element instanceof HTMLElement
                ? element
                : null;
          }}

          onCloseAutoFocus={(event) => {
            event.preventDefault();

            if (!restoreFocus) {
              return;
            }

            const element =
              previousFocusRef.current;

            if (
              element?.isConnected &&
              element.getClientRects().length > 0 &&
              !document.querySelector(
                '[role="dialog"][data-state="open"]',
              )
            ) {
              element.focus({
                preventScroll: true,
              });
            }

            previousFocusRef.current = null;
          }}

          className={cn(
            "fixed z-[101] flex flex-col",

            "bg-surface text-foreground shadow-2xl",

            side === "right" &&
              "ui-drawer-right inset-y-0 right-0 h-dvh w-full",

            side === "left" &&
              "ui-drawer-left inset-y-0 left-0 h-dvh w-full",

            side === "bottom" &&
              "ui-drawer-bottom inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-xl",

            side !== "bottom" &&
              drawerSizes[size],

            className,
          )}
        >

          {/* Drawer Header */}

          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border p-4">

            <div className="min-w-0 flex-1">

              <Dialog.Title className="text-lg font-semibold">

                {title}

              </Dialog.Title>

              {description && (
                <Dialog.Description
                  className="mt-1 text-xs text-muted"
                >

                  {description}

                </Dialog.Description>
              )}

            </div>

            <Dialog.Close
              type="button"
              aria-label="Close drawer"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
            >

              <X
                size={21}
                aria-hidden="true"
              />

            </Dialog.Close>

          </div>

          {/* Scrollable Drawer Content */}

          <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">

            {children}

          </div>

          {/* Sticky Drawer Footer */}

          {footer && (
            <div className="shrink-0 border-t border-border bg-surface p-4 pb-[max(16px,env(safe-area-inset-bottom))]">

              {footer}

            </div>
          )}

        </Dialog.Content>

      </Dialog.Portal>

    </Dialog.Root>
  );
}