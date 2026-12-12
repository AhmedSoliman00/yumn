"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export interface MobileHorizontalCarouselProps {
  children: React.ReactNode[];
  desktopGridClass?: string;
  itemClassName?: string;
  className?: string;
}

/**
 * Horizontal snap-scrolling carousel on mobile/tablet with scroll-synced dot indicators
 * that transitions into a responsive CSS Grid on desktop (`lg:`).
 */
export function MobileHorizontalCarousel({
  children,
  desktopGridClass = "lg:grid lg:grid-cols-3",
  itemClassName = "flex w-[85%] shrink-0 snap-start sm:w-[60%] lg:w-auto lg:shrink",
  className,
}: MobileHorizontalCarouselProps) {
  const tCommon = useTranslations("Common");
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const slideRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const count = children.length;

  const updateActiveFromScroll = React.useCallback(() => {
    const container = trackRef.current;
    if (!container || count <= 1) return;

    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;

    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    for (let i = 0; i < count; i += 1) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.left + rect.width / 2;
      const distance = Math.abs(slideCenter - containerCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = i;
      }
    }

    setActiveIndex(closestIdx);
  }, [count]);

  React.useEffect(() => {
    const container = trackRef.current;
    if (!container) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveFromScroll);
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [updateActiveFromScroll]);

  const scrollToSlide = (idx: number) => {
    const slide = slideRefs.current[idx];
    if (!slide) return;
    setActiveIndex(idx);
    slide.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  return (
    <div className={className}>
      <div
        ref={trackRef}
        className={cn(
          "mt-9 flex items-stretch snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:pb-0",
          desktopGridClass,
        )}
      >
        {React.Children.map(children, (child, idx) => (
          <div
            key={idx}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            className={itemClassName}
          >
            {child}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div
          role="tablist"
          aria-label={tCommon("aria.lightbox")}
          className="mt-5 flex items-center justify-center gap-2 lg:hidden"
        >
          {Array.from({ length: count }).map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${idx + 1} / ${count}`}
                onClick={() => scrollToSlide(idx)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 cursor-pointer",
                  isActive
                    ? "w-6 bg-black"
                    : "w-2 bg-black/25 hover:bg-black/50",
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
