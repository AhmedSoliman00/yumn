import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({
  className,
  type = "text",
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "block min-h-[48px] w-full rounded-[var(--r)] border border-line bg-white px-3.5 py-2.5 text-sm leading-[2.1] text-ink transition-colors placeholder:leading-[2.1] placeholder:text-mute/70 hover:border-accent focus-visible:border-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

