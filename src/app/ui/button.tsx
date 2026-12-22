import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-md font-medium transition-[color,box-shadow] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-amber-400 text-white shadow-sm transition-transform duration-300 hover:-translate-y-[2px] cursor-pointer active:-translate-y-[1px]",
        destructive:
          "bg-red-600 text-white shadow-sm transition-transform duration-300 hover:-translate-y-[2px] cursor-pointer focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 active:-translate-y-[1px]",
        confirm:
          "bg-green-700 text-white shadow-sm transition-transform duration-300 hover:-translate-y-[2px] cursor-pointer focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 active:-translate-y-[1px]",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent transition-transform duration-300 hover:-translate-y-[2px] active:-translate-y-[1px]",
        secondary:
          "bg-black text-white shadow-sm transition-transform duration-300 hover:-translate-y-[2px] cursor-pointer active:-translate-y-[1px]",
        ghost:
          "transition-transform duration-300 hover:-translate-y-[2px] hover:bg-zinc-200",
        link: "underline underline-offset-4 transition-transform duration-300 hover:-translate-y-[2px] cursor-pointer",
      },
      size: {
        default: "h-11 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = "button";

  return (
    <Comp
      data-slot="button"
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}

export { Button, buttonVariants };
