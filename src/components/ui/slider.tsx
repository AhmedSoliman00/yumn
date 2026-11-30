"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface SliderProps
  extends React.ComponentProps<typeof SliderPrimitive.Root> {
  variant?: "default" | "teal";
}

export function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  variant = "default",
  ...props
}: SliderProps) {
  const thumbValues = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min],
    [value, defaultValue, min],
  );

  const isTeal = variant === "teal";

  return (
    <SliderPrimitive.Root
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        isTeal ? "py-1" : "py-2",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        className={cn(
          "relative w-full grow overflow-hidden rounded-full",
          isTeal ? "h-4 bg-[#a2d5c6]/30" : "h-1.5 bg-stone",
        )}
      >
        <SliderPrimitive.Range
          className={cn(
            "absolute h-full",
            isTeal ? "bg-[#1f3b34]" : "bg-ink",
          )}
        />
      </SliderPrimitive.Track>
      {thumbValues.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          className={cn(
            "block rounded-full bg-white transition-[transform,border-color] hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 cursor-grab active:cursor-grabbing",
            isTeal
              ? "size-4 border border-[#1f3b34] shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_rgba(0,0,0,0.1)]"
              : "size-[22px] border-2 border-ink shadow-xs hover:border-accent",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
