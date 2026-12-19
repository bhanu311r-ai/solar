import * as React from "react";

import { cn } from "@/lib/utils";

function Item({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: string;
  size?: string;
}) {
  return (
    <div
      data-slot="item"
      data-variant={variant}
      data-size={size}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border p-3 text-sm",
        className,
      )}
      {...props}
    />
  );
}

function ItemMedia({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & { variant?: string }) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn("flex shrink-0 items-center justify-center", className)}
      {...props}
    />
  );
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn("min-w-0 flex-1", className)}
      {...props}
    />
  );
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("font-medium", className)}
      {...props}
    />
  );
}

function ItemDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("ml-auto flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  );
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
};
