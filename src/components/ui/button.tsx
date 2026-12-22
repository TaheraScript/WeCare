import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-settle outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-brand-800",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60",
        outline:
          "border border-input bg-card text-foreground hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-brand-200/70",
        ghost:
          "text-foreground hover:bg-brand-50 hover:text-brand-900",
        link: "text-brand-800 underline-offset-4 hover:text-clay-700 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2",
        xs: "h-8 gap-1.5 rounded-control px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-11 gap-1.5 rounded-control px-4",
        lg: "h-12 rounded-control px-6",
        icon: "size-11",
        "icon-xs": "size-8 rounded-control [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-11 rounded-control",
        "icon-lg": "size-12 rounded-control",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
