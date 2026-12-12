import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[var(--r)] border text-sm font-medium transition-all duration-300 ease-[var(--ease)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45 cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-ink bg-ink text-white hover:border-accent hover:bg-accent hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)]",
        ghost:
          "border-ink bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-white hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)]",
        light:
          "border-white bg-white text-ink hover:border-accent hover:bg-accent hover:text-white hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.18)]",
        outline:
          "border-line bg-white text-ink hover:border-ink hover:bg-ink hover:text-white hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)]",
        link: "border-transparent bg-transparent text-ink2 underline underline-offset-4 hover:text-accent-d px-0 active:scale-100",
      },
      size: {
        default: "min-h-[48px] px-6 py-2",
        sm: "min-h-[44px] px-4 py-1.5 text-[13px]",
        lg: "min-h-[52px] px-7 py-2.5 text-base",
        icon: "min-h-[44px] min-w-[44px] p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };

