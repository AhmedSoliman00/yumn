import * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  kicker?: string;
  title: string;
  lead?: string;
  endSlot?: React.ReactNode;
  headingAs?: "h1" | "h2" | "h3";
  inverted?: boolean;
  className?: string;
}

export function SectionHeader({
  kicker,
  title,
  lead,
  endSlot,
  headingAs: Heading = "h2",
  inverted = false,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "mb-9 flex flex-wrap items-end justify-between gap-4",
        className,
      )}
    >
      <div>
        {kicker && (
          <div className={cn("kicker", inverted && "text-hl")}>{kicker}</div>
        )}
        <Heading
          className={cn(
            "mt-2 text-[clamp(26px,3vw,38px)] font-medium leading-[1.25]",
            inverted ? "text-white" : "text-ink",
          )}
        >
          {title}
        </Heading>
        {lead && (
          <p
            className={cn(
              "mt-2 max-w-[62ch] text-base",
              inverted ? "text-stone/85" : "text-ink2",
            )}
          >
            {lead}
          </p>
        )}
      </div>
      {endSlot ? <div className="shrink-0">{endSlot}</div> : null}
    </div>
  );
}

