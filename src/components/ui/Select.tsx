"use client";

import { useId } from "react";

import * as SelectPrimitive from "@radix-ui/react-select";

import {
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  options: SelectOption[];

  value?: string;

  defaultValue?: string;

  onValueChange?: (value: string) => void;

  placeholder?: string;

  label?: string;

  name?: string;

  disabled?: boolean;

  required?: boolean;

  className?: string;
}

export default function Select({
  options,

  value,
  defaultValue,

  onValueChange,

  placeholder = "Select an option",

  label,

  name,

  disabled = false,

  required = false,

  className,
}: SelectProps) {
  const id = useId();

  return (
    <div className="w-full space-y-1.5">

      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium"
        >
          {label}
        </label>
      )}

      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
        required={required}
      >

        <SelectPrimitive.Trigger
          id={id}
          aria-label={label || placeholder}
          className={cn(
            "flex h-11 w-full items-center justify-between gap-3",
            "rounded-md border border-border bg-surface",
            "px-3 text-sm text-foreground",
            "focus-visible:outline-primary",
            "data-[placeholder]:text-muted",
            "disabled:cursor-not-allowed disabled:opacity-50",

            className,
          )}
        >

          <SelectPrimitive.Value
            placeholder={placeholder}
          />

          <SelectPrimitive.Icon asChild>

            <ChevronDown
              size={16}
              className="shrink-0 text-muted"
            />

          </SelectPrimitive.Icon>

        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>

          <SelectPrimitive.Content
            position="popper"
            sideOffset={5}
            className="z-[120] max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-surface text-foreground shadow-lg"
          >

            <SelectPrimitive.ScrollUpButton
              className="flex h-6 items-center justify-center"
            >
              <ChevronUp size={16} />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport className="p-1">

              {options
                .filter((option) => option.value !== "")
                .map((option) => (

                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="relative flex cursor-pointer select-none items-center rounded px-8 py-2.5 text-sm outline-none data-[highlighted]:bg-primary/10 data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
                  >

                    <SelectPrimitive.ItemIndicator
                      className="absolute left-2.5 flex items-center"
                    >
                      <Check size={15} />
                    </SelectPrimitive.ItemIndicator>

                    <SelectPrimitive.ItemText>
                      {option.label}
                    </SelectPrimitive.ItemText>

                  </SelectPrimitive.Item>

                ))}

            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton
              className="flex h-6 items-center justify-center"
            >
              <ChevronDown size={16} />
            </SelectPrimitive.ScrollDownButton>

          </SelectPrimitive.Content>

        </SelectPrimitive.Portal>

      </SelectPrimitive.Root>

    </div>
  );
}