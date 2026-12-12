"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  ListingScope,
  ListingViewMode,
  SortOption,
} from "@/lib/data/types";
import { cn } from "@/lib/utils";

const VIEW_MODES: readonly {
  mode: ListingViewMode;
  labelKey: "viewGrid" | "viewList" | "viewMap";
  iconSrc: string;
  invertWhenActive: boolean;
}[] = [
  {
    mode: "grid",
    labelKey: "viewGrid",
    iconSrc: "/icons/view-grid.svg",
    invertWhenActive: false,
  },
  {
    mode: "list",
    labelKey: "viewList",
    iconSrc: "/icons/view-list.svg",
    invertWhenActive: true,
  },
  {
    mode: "map",
    labelKey: "viewMap",
    iconSrc: "/icons/view-map.svg",
    invertWhenActive: true,
  },
];

export interface ListingToolbarProps {
  scope: ListingScope;
  resultCount: number;
  sort: SortOption;
  sortOptions: readonly SortOption[];
  view: ListingViewMode;
  onSortChange: (sort: SortOption) => void;
  onViewChange: (view: ListingViewMode) => void;
  variant?: "default" | "classic";
  className?: string;
}

/**
 * Reusable listings toolbar with result count, sort dropdown, and Grid/List/Map view switcher.
 */
export function ListingToolbar({
  scope,
  resultCount,
  sort,
  sortOptions,
  view,
  onSortChange,
  onViewChange,
  variant = "default",
  className,
}: ListingToolbarProps) {
  const t = useTranslations("Listings");
  const isUnits = scope === "units";
  const isClassic = variant === "classic";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-x-4 gap-y-3 text-center sm:flex-row sm:text-start",
        isClassic ? "min-h-[78px] py-2" : "mb-1.5 border-b border-line py-[18px]",
        className,
      )}
    >
      {isClassic && isUnits ? (
        <h2
          aria-live="polite"
          className="text-[24px] font-normal text-black sm:text-[28px]"
        >
          <span>{t("results.unitsHeading")} </span>
          <span className="text-[#777777]">
            {resultCount === 1
              ? t("results.unitCountSingleParens")
              : t("results.unitsCountParens", { count: resultCount })}
          </span>
        </h2>
      ) : (
        <h2 aria-live="polite" className="text-[22px] font-medium text-ink">
          {resultCount}{" "}
          {isUnits
            ? resultCount === 1
              ? t("results.unitSingular")
              : t("results.unitPlural")
            : resultCount === 1
              ? t("results.projectSingular")
              : t("results.projectPlural")}
        </h2>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-end sm:gap-[25px]">
        <div className="flex items-center gap-2.5">
          <Label
            htmlFor="f-sort"
            className={cn(
              isClassic
                ? "text-[11px] font-normal text-[#555555]"
                : "text-[13px] text-ink2",
            )}
          >
            {t("results.sortLabel")}
          </Label>
          <Select
            value={sort}
            onValueChange={(value) => onSortChange(value as SortOption)}
          >
            <SelectTrigger
              id="f-sort"
              className={cn(
                isClassic
                  ? "h-[48px] min-h-[48px] w-auto min-w-[180px] sm:min-w-[212px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] focus-visible:border-black focus-visible:ring-0"
                  : "w-auto min-w-[170px]",
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {t(`results.sortOptions.${opt}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Mobile: Single Map / Grid Toggle (Grid & List hidden on mobile) */}
        <button
          type="button"
          onClick={() => onViewChange(view === "map" ? "grid" : "map")}
          aria-pressed={view === "map"}
          className={cn(
            "inline-flex min-h-[48px] items-center justify-center gap-2 border-[0.8px] px-4 text-[13px] font-normal transition-colors md:hidden cursor-pointer",
            view === "map"
              ? "border-black bg-black text-white"
              : "border-[#e0e2df] bg-white text-black hover:border-black",
          )}
        >
          <Image
            src={view === "map" ? "/icons/view-grid.svg" : "/icons/view-map.svg"}
            alt=""
            width={17}
            height={17}
            aria-hidden="true"
            className={cn("shrink-0", view === "map" ? "invert" : "")}
          />
          <span>
            {view === "map" ? t("results.viewGrid") : t("results.viewMap")}
          </span>
        </button>

        {/* Desktop: Grid / List / Map Switcher */}
        <div
          role="group"
          aria-label={t("results.viewAria")}
          className="hidden md:inline-flex gap-[7px]"
        >
          {VIEW_MODES.map((item) => {
            const active = view === item.mode;
            const shouldInvert = item.invertWhenActive ? active : !active;
            return (
              <button
                key={item.mode}
                type="button"
                aria-pressed={active}
                onClick={() => onViewChange(item.mode)}
                className={cn(
                  "inline-flex min-h-[50px] items-center justify-center gap-[9px] border-[0.8px] px-[19px] text-[13px] font-normal leading-[22.1px] transition-colors cursor-pointer",
                  active
                    ? "border-black bg-black text-white"
                    : "border-[#e0e2df] bg-white text-black hover:border-black",
                )}
              >
                <Image
                  src={item.iconSrc}
                  alt=""
                  width={17}
                  height={17}
                  aria-hidden="true"
                  className={cn("shrink-0", shouldInvert && "invert")}
                />
                <span>{t(`results.${item.labelKey}`)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
