import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-[transform,background-color,border-color,box-shadow,color] duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "!border !border-primary !bg-primary !text-primary-foreground !shadow-none hover:-translate-y-px hover:!bg-primary hover:!shadow-[0_6px_18px_var(--primary-shadow)]",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "!border !border-border !bg-transparent !text-foreground !shadow-none hover:!border-primary hover:!bg-card-raised",
        secondary:
          "!border !border-border !bg-transparent !text-foreground !shadow-none hover:!border-primary hover:!bg-card-raised",
        ghost:
          "!border-0 !bg-transparent !text-muted !shadow-none hover:!bg-transparent hover:!text-foreground",
        success:
          "!border !border-success/40 !bg-success/12 !text-success !shadow-none hover:!bg-success/16 disabled:opacity-100",
        peer:
          "!border !border-peer !bg-peer !text-primary-foreground !shadow-none hover:-translate-y-px hover:!bg-peer hover:!shadow-[0_6px_18px_var(--peer-shadow)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const Button = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
      asChild?: boolean;
    }
>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});

Button.displayName = "Button";

export { Button, buttonVariants };
