"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type {
  ProjectComputed,
  ProjectType,
  UnitStatus,
  UnitType,
} from "@/lib/data/types";
import {
  AREA_BOUNDS,
  PRICE_BOUNDS,
  type BedFilter,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { localized } from "@/lib/utils";
import {
  FILTER_LABEL_CLASS,
  FILTER_PANEL_CLASS,
  FILTER_SELECT_TRIGGER_CLASS,
  FilterBedroomsGroup,
  FilterRangeInputs,
  FilterSearchBox,
} from "./FilterControls";

const UNIT_TYPES: readonly UnitType[] = ["apartment", "serviced", "office"];
const UNIT_STATUSES: readonly UnitStatus[] = ["available", "reserved", "sold"];
const PROJECT_TYPES: readonly ProjectType[] = [
  "apartment",
  "mixed",
  "office",
  "hospitality",
];

function formatCompactSar(amount: number, locale: string): string {
  if (amount >= 1_000_000) {
    const millions = Number((amount / 1_000_000).toFixed(2));
    return locale === "ar" ? `${millions} مليون` : `${millions}M`;
  }
  const thousands = Math.round(amount / 1_000);
  return locale === "ar" ? `${thousands} ألف` : `${thousands}K`;
}

export interface UnitsFilterPanelProps {
  filters: ListingFilterParams;
  searchInput: string;
  projectsWithUnits: ProjectComputed[];
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPriceChange: (range: [number, number]) => void;
  onPriceCommit: (range: [number, number]) => void;
  onCommitFilters: (patch: Partial<ListingFilterParams>) => void;
  onResetAll: () => void;
}

/**
 * Reusable 3-row Units search and filter panel matching the Yumn Figma search card.
 */
export function UnitsFilterPanel({
  filters,
  searchInput,
  projectsWithUnits,
  onSearchChange,
  onPriceChange,
  onPriceCommit,
  onCommitFilters,
  onResetAll,
}: UnitsFilterPanelProps) {
  const locale = useLocale();
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");

  const [dragArea, setDragArea] = React.useState<[number, number] | null>(null);
  const displayedAmin = dragArea ? dragArea[0] : filters.amin;
  const displayedAmax = dragArea ? dragArea[1] : filters.amax;

  const priceRangeText =
    locale === "ar"
      ? `${formatCompactSar(filters.pmin, locale)} – ${formatCompactSar(filters.pmax, locale)} ر.س`
      : `${formatCompactSar(filters.pmin, locale)} – ${formatCompactSar(filters.pmax, locale)} SAR`;

  const areaRangeText = t("filters.areaRangeText", {
    min: displayedAmin,
    max: displayedAmax,
  });

  return (
    <div className={FILTER_PANEL_CLASS}>
      {/* Row 1: Search Input + Price & Area Sliders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
        <FilterSearchBox
          value={searchInput}
          onChange={onSearchChange}
          ariaLabel={t("filters.search")}
          placeholder={t("filters.searchPlaceholderShort")}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Price Slider */}
          <div className="flex flex-col gap-[7px]">
            <div className="flex items-center justify-between gap-3 text-[13px] font-light leading-[20px] text-[#1f3b34]">
              <span>{t("filters.priceRangeUnits")}</span>
              <span
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="tabular-nums whitespace-nowrap"
              >
                {priceRangeText}
              </span>
            </div>
            <Slider
              variant="teal"
              min={PRICE_BOUNDS.min}
              max={PRICE_BOUNDS.max}
              step={PRICE_BOUNDS.step}
              minStepsBetweenThumbs={1}
              value={[filters.pmin, filters.pmax]}
              onValueChange={([lo, hi]) => onPriceChange([lo, hi])}
              onValueCommit={([lo, hi]) => onPriceCommit([lo, hi])}
              aria-label={t("filters.priceRangeUnits")}
            />
            <FilterRangeInputs
              min={PRICE_BOUNDS.min}
              max={PRICE_BOUNDS.max}
              step={PRICE_BOUNDS.step}
              minValue={filters.pmin}
              maxValue={filters.pmax}
              minAriaLabel={t("filters.minPriceAria")}
              maxAriaLabel={t("filters.maxPriceAria")}
              onCommitRange={([lo, hi]) => {
                onPriceChange([lo, hi]);
                onPriceCommit([lo, hi]);
              }}
            />
          </div>

          {/* Area Slider */}
          <div className="flex flex-col gap-[7px]">
            <div className="flex items-center justify-between gap-3 text-[13px] font-light leading-[20px] text-[#1f3b34]">
              <span>{t("filters.areaLabel")}</span>
              <span className="tabular-nums whitespace-nowrap">
                {areaRangeText}
              </span>
            </div>
            <Slider
              variant="teal"
              min={AREA_BOUNDS.min}
              max={AREA_BOUNDS.max}
              step={AREA_BOUNDS.step}
              minStepsBetweenThumbs={1}
              value={[displayedAmin, displayedAmax]}
              onValueChange={([lo, hi]) => setDragArea([lo, hi])}
              onValueCommit={([lo, hi]) => {
                setDragArea(null);
                onCommitFilters({ amin: lo, amax: hi });
              }}
              aria-label={t("filters.areaLabel")}
            />
            <FilterRangeInputs
              min={AREA_BOUNDS.min}
              max={AREA_BOUNDS.max}
              step={AREA_BOUNDS.step}
              minValue={filters.amin}
              maxValue={filters.amax}
              minAriaLabel={t("filters.minAreaAria")}
              maxAriaLabel={t("filters.maxAreaAria")}
              onCommitRange={([lo, hi]) => {
                setDragArea(null);
                onCommitFilters({ amin: lo, amax: hi });
              }}
            />
          </div>
        </div>
      </div>

      {/* Row 2: 4 Dropdown Filters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-type" className={FILTER_LABEL_CLASS}>
            {t("filters.unitType")}
          </Label>
          <Select
            value={filters.type}
            onValueChange={(value) =>
              onCommitFilters({ type: value as "all" | UnitType })
            }
          >
            <SelectTrigger id="f-type" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allUnitTypes")}</SelectItem>
              {UNIT_TYPES.map((utype) => (
                <SelectItem key={utype} value={utype}>
                  {tCommon(`unitTypes.${utype}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-status" className={FILTER_LABEL_CLASS}>
            {t("filters.unitStatusLabel")}
          </Label>
          <Select
            value={filters.status}
            onValueChange={(value) => onCommitFilters({ status: value })}
          >
            <SelectTrigger id="f-status" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.anyStatus")}</SelectItem>
              {UNIT_STATUSES.map((statusKey) => (
                <SelectItem key={statusKey} value={statusKey}>
                  {tCommon(`unitStatuses.${statusKey}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-ptype" className={FILTER_LABEL_CLASS}>
            {t("filters.projectType")}
          </Label>
          <Select
            value={filters.ptype}
            onValueChange={(value) =>
              onCommitFilters({ ptype: value as "all" | ProjectType })
            }
          >
            <SelectTrigger id="f-ptype" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allTypes")}</SelectItem>
              {PROJECT_TYPES.map((ptype) => (
                <SelectItem key={ptype} value={ptype}>
                  {tCommon(`projectTypes.${ptype}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-city" className={FILTER_LABEL_CLASS}>
            {t("filters.city")}
          </Label>
          <Select
            value={filters.city}
            onValueChange={(value) =>
              onCommitFilters({ city: value as "all" | "riyadh" })
            }
          >
            <SelectTrigger id="f-city" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allCities")}</SelectItem>
              <SelectItem value="riyadh">{tCommon("cities.riyadh")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 3: Project + Bedrooms + Reset All */}
      <div className="flex flex-col gap-5 pb-2 lg:flex-row lg:items-end lg:gap-[22px]">
        <div className="flex flex-1 flex-col gap-[7px] min-w-0">
          <Label htmlFor="f-proj" className={FILTER_LABEL_CLASS}>
            {t("filters.project")}
          </Label>
          <Select
            value={filters.proj}
            onValueChange={(value) => onCommitFilters({ proj: value })}
          >
            <SelectTrigger id="f-proj" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allProjects")}</SelectItem>
              {projectsWithUnits.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {localized(project, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <FilterBedroomsGroup
          label={t("filters.bedrooms")}
          anyLabel={t("filters.anyBedrooms")}
          value={filters.beds}
          onChange={(bed: BedFilter) => onCommitFilters({ beds: bed })}
        />

        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex min-h-[52px] items-center justify-center px-4 text-[13px] font-normal leading-[22.1px] text-black underline underline-offset-4 transition-colors hover:text-accent cursor-pointer"
          >
            {t("filters.resetAll")}
          </button>
        </div>
      </div>
    </div>
  );
}
