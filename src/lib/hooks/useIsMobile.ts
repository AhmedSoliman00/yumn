"use client";

import * as React from "react";

/**
 * Returns `true` when the viewport width is below the Tailwind `md` breakpoint (`768px`).
 * Defaults to `false` during SSR and initial hydration to avoid mismatch.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}
