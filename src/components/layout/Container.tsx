import type {
  HTMLAttributes,
  ReactNode,
} from "react";

import { cn } from "@/lib/utils";

interface ContainerProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;

  size?:
    | "default"
    | "wide"
    | "narrow"
    | "fluid";
}

export default function Container({
  children,

  size = "default",

  className,

  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "site-container",

        size === "wide" &&
          "site-container-wide",

        size === "narrow" &&
          "site-container-narrow",

        size === "fluid" &&
          "site-container-fluid",

        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}