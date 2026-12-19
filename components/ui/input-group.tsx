import * as React from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-md border bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupAddon({
  className,
  align = "inline-end",
  ...props
}: React.ComponentProps<"div"> & {
  align?: "inline-start" | "inline-end" | "block-start" | "block-end";
}) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "flex items-center gap-2 p-2",
        align === "block-start" && "border-b",
        align === "block-end" && "border-t",
        align === "inline-start" && "border-r",
        align === "inline-end" && "border-l",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupButton({
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <Button
      data-slot="input-group-button"
      type={type}
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}

const InputGroupTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<typeof Textarea>
>(({ className, ...props }, ref) => (
  <Textarea
    ref={ref}
    data-slot="input-group-textarea"
    className={cn(
      "min-h-20 resize-none rounded-none border-0 shadow-none focus-visible:ring-0",
      className,
    )}
    {...props}
  />
));
InputGroupTextarea.displayName = "InputGroupTextarea";

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
};
