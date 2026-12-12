import * as React from "react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/shared/Breadcrumbs";
import { cn } from "@/lib/utils";

export interface SplitPageHeroProps {
  breadcrumbItems?: BreadcrumbItem[];
  breadcrumbAria?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  layout?: "split" | "stacked" | "centered";
  titleClassName?: string;
  subtitleClassName?: string;
  containerClassName?: string;
  banner?: React.ReactNode;
  className?: string;
}

/**
 * Reusable page intro hero with optional slash breadcrumbs, split, stacked, or centered title/subtitle row, and optional banner.
 */
export function SplitPageHero({
  breadcrumbItems,
  breadcrumbAria,
  title,
  subtitle,
  layout = "split",
  titleClassName,
  subtitleClassName,
  containerClassName,
  banner,
  className,
}: SplitPageHeroProps) {
  const isStacked = layout === "stacked";
  const isCentered = layout === "centered";

  return (
    <section className={cn("bg-white", className)}>
      <div
        className={cn(
          "mx-auto w-full max-w-[1252px] px-6 pt-10 pb-11",
          containerClassName,
        )}
      >
        {breadcrumbItems && breadcrumbItems.length > 0 && (
          <Breadcrumbs
            ariaLabel={breadcrumbAria}
            separator="slash"
            className="py-0 leading-[19.5px]"
            items={breadcrumbItems}
          />
        )}

        <div
          className={cn(
            "flex flex-col",
            breadcrumbItems && breadcrumbItems.length > 0 ? "pt-4" : "pt-0",
            isCentered
              ? "items-center justify-center gap-4 text-center"
              : isStacked
                ? "items-start gap-4"
                : "gap-3 md:flex-row md:items-center md:justify-between md:gap-8",
          )}
        >
          <h1
            className={cn(
              "max-w-[680px] text-[34px] font-normal leading-[1.4] text-black sm:text-[44px] lg:text-[54px] lg:leading-[89.1px]",
              isCentered && "mx-auto text-center",
              titleClassName,
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className={cn(
                "max-w-[520px] text-[15px] font-normal leading-[30.75px] text-[#777777]",
                isCentered && "mx-auto text-center",
                !isStacked && !isCentered && "md:text-end",
                subtitleClassName,
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {banner}
    </section>
  );
}
