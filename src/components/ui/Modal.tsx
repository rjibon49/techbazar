"use client";

import type { ReactNode } from "react";

import * as Dialog from "@radix-ui/react-dialog";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  title: string;
  description?: string;

  children: ReactNode;

  size?: "sm" | "md" | "lg" | "xl";

  className?: string;

  closeOnOutsideClick?: boolean;
}

const modalSizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

export default function Modal({
  open,
  onOpenChange,

  title,
  description,

  children,

  size = "md",

  className,

  closeOnOutsideClick = true,
}: ModalProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
    >
      <Dialog.Portal>

        <Dialog.Overlay
          className="ui-overlay fixed inset-0 z-[100] bg-black/50"
        />

        <Dialog.Content
          {...(!description
            ? { "aria-describedby": undefined }
            : {})}

          onPointerDownOutside={(event) => {
            if (!closeOnOutsideClick) {
              event.preventDefault();
            }
          }}

          className={cn(
            "ui-modal fixed left-1/2 top-1/2 z-[101]",
            "w-[calc(100%-24px)]",
            "-translate-x-1/2 -translate-y-1/2",
            "max-h-[90dvh] overflow-auto",
            "rounded-xl border border-border",
            "bg-surface text-foreground shadow-xl",

            modalSizes[size],

            className,
          )}
        >

          <div className="flex items-start justify-between gap-4 border-b border-border p-5">

            <div>

              <Dialog.Title
                className="text-lg font-semibold"
              >
                {title}
              </Dialog.Title>

              {description && (
                <Dialog.Description
                  className="mt-1 text-sm text-muted"
                >
                  {description}
                </Dialog.Description>
              )}

            </div>

            <Dialog.Close
              aria-label="Close dialog"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted hover:bg-slate-100 hover:text-foreground"
            >
              <X size={20} />
            </Dialog.Close>

          </div>

          <div className="p-5">

            {children}

          </div>

        </Dialog.Content>

      </Dialog.Portal>

    </Dialog.Root>
  );
}