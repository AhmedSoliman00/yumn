"use client";

import * as React from "react";
import { cn, formatNumber } from "@/lib/utils";

export function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  duration = 1400,
  className,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = React.useState<string>(
    () => `${prefix}${formatNumber(target)}${suffix}`,
  );
  const startedRef = React.useRef(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || startedRef.current) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const runAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;

      if (prefersReduced || typeof requestAnimationFrame === "undefined") {
        setDisplay(`${prefix}${formatNumber(target)}${suffix}`);
        return;
      }

      setDisplay("0");
      let startTime: number | null = null;

      const step = (timestamp: number) => {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min(1, (timestamp - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        setDisplay(
          `${progress === 1 ? prefix : ""}${formatNumber(current)}${progress === 1 ? suffix : ""}`,
        );
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === "undefined") {
      runAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            runAnimation();
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, prefix, suffix, duration]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
    </span>
  );
}
