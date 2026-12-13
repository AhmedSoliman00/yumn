import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Reusable multiline textarea primitive matching shadcn/ui & Yumn input tokens.
 */
export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "block min-h-[120px] w-full rounded-[var(--r)] border border-line bg-white px-3.5 py-3 text-sm leading-[1.9] text-ink transition-colors placeholder:leading-[1.9] placeholder:text-mute/70 hover:border-accent focus-visible:border-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
