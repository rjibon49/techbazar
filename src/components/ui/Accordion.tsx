"use client";

import type { ReactNode } from "react";

import * as AccordionPrimitive
  from "@radix-ui/react-accordion";

import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;

  title: ReactNode;

  content: ReactNode;

  disabled?: boolean;
}

interface AccordionProps {
  items: AccordionItem[];

  defaultOpen?: string[];

  className?: string;
}

export default function Accordion({
  items,

  defaultOpen = [],

  className,
}: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      type="multiple"
      defaultValue={defaultOpen}
      className={cn(
        "divide-y divide-border",
        className,
      )}
    >

      {items.map((item) => (

        <AccordionPrimitive.Item
          key={item.id}
          value={item.id}
          disabled={item.disabled}
        >

          <AccordionPrimitive.Header>

            <AccordionPrimitive.Trigger
              className="group flex w-full items-center justify-between gap-3 py-4 text-left text-sm font-medium text-foreground disabled:opacity-50"
            >

              {item.title}

              <ChevronDown
                size={17}
                className="shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
                aria-hidden="true"
              />

            </AccordionPrimitive.Trigger>

          </AccordionPrimitive.Header>

          <AccordionPrimitive.Content
            className="ui-accordion-content overflow-hidden"
          >

            <div className="pb-4 text-sm text-muted">

              {item.content}

            </div>

          </AccordionPrimitive.Content>

        </AccordionPrimitive.Item>

      ))}

    </AccordionPrimitive.Root>
  );
}