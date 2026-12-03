import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[3px] px-3 py-1.5 text-xs font-medium leading-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-ink text-white",
        ok: "bg-okbg text-ok",
        warn: "bg-warnbg text-warn",
        off: "bg-offbg text-off",
        solidOk:
          "h-[31px] rounded-none bg-[#245f4e] px-[14px] text-[13.5px] font-light leading-[20.25px] text-white",
        solidWarn:
          "h-[31px] rounded-none bg-[#c29959] px-[14px] text-[13.5px] font-light leading-[20.25px] text-white",
        solidOff:
          "h-[31px] rounded-none bg-[#c2595b] px-[14px] text-[13.5px] font-light leading-[20.25px] text-white",
        solidNeutral:
          "h-[31px] rounded-none bg-[#4a4a46] px-[14px] text-[13.5px] font-light leading-[20.25px] text-white",
        secondary: "bg-sand text-ink2 border border-line",
        outline: "border border-line bg-white/95 text-ink",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { badgeVariants };
