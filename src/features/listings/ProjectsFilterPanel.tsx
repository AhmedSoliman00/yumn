"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { SarSymbol } from "@/components/shared/CurrencyDisplay";
import { getDistricts } from "@/lib/data/repository";
import type {
  DeliveryStatus,
  DistrictId,
  ProjectStatus,
  ProjectType,
} from "@/lib/data/types";
import {
  PRICE_BOUNDS,
  type BedFilter,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { formatNumber, localized } from "@/lib/utils";
import {
  FILTER_LABEL_CLASS,
  FILTER_PANEL_CLASS,
  FILTER_SELECT_TRIGGER_CLASS,
  FilterBedroomsGroup,
  FilterRangeInputs,
  FilterSearchBox,
} from "./FilterControls";

const PROJECT_TYPES: readonly ProjectType[] = [
  "apartment",
  "mixed",
  "office",
  "hospitality",
];

const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "selling",
  "soon",
  "soldout",
  "delivered",
];

const DELIVERY_STATUSES: readonly DeliveryStatus[] = [
  "ready",
  "construction",
  "offplan",
];

export interface ProjectsFilterPanelProps {
  filters: ListingFilterParams;
  searchInput: string;
  priceActive: boolean;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPriceChange: (range: [number, number]) => void;
  onPriceCommit: (range: [number, number]) => void;
  onCommitFilters: (patch: Partial<ListingFilterParams>) => void;
  onResetAll: () => void;
}

/**
 * 3-row Projects search and filter panel matching the UnitsFilterPanel layout.
 */
export function ProjectsFilterPanel({
  filters,
  searchInput,
  priceActive,
  onSearchChange,
  onPriceChange,
  onPriceCommit,
  onCommitFilters,
  onResetAll,
}: ProjectsFilterPanelProps) {
  const locale = useLocale();
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");
  const districts = React.useMemo(() => Object.values(getDistricts()), []);

  return (
    <div className={FILTER_PANEL_CLASS}>
      {/* Row 1: Search Input + Starting Price Slider */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
        <FilterSearchBox
          value={searchInput}
          onChange={onSearchChange}
          ariaLabel={t("filters.search")}
          placeholder={t("filters.searchPlaceholder")}
        />

        <div className="flex flex-col gap-[7px]">
          <div className="flex items-center justify-between gap-3 text-[13px] font-light leading-[20px] text-[#1f3b34]">
            <span className="inline-flex items-center gap-1.5">
              <span>{t("filters.priceRangeProjects")}</span>
              <SarSymbol label={tCommon("units.currencyName")} />
            </span>
            <span
              dir={priceActive ? "ltr" : undefined}
              className="tabular-nums whitespace-nowrap"
            >
              {priceActive
                ? `${formatNumber(filters.pmin)} – ${formatNumber(filters.pmax)}`
                : t("filters.anyPrice")}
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
            aria-label={t("filters.priceRangeProjects")}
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
      </div>

      {/* Row 2: 5 Dropdown Filters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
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
              <SelectItem value="riyadh">
                {tCommon("cities.riyadh")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-dist" className={FILTER_LABEL_CLASS}>
            {t("filters.district")}
          </Label>
          <Select
            value={filters.dist}
            onValueChange={(value) =>
              onCommitFilters({ dist: value as "all" | DistrictId })
            }
          >
            <SelectTrigger id="f-dist" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allDistricts")}</SelectItem>
              {districts.map((district) => (
                <SelectItem key={district.id} value={district.id}>
                  {localized(district, locale)}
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
          <Label htmlFor="f-status" className={FILTER_LABEL_CLASS}>
            {t("filters.status")}
          </Label>
          <Select
            value={filters.status}
            onValueChange={(value) => onCommitFilters({ status: value })}
          >
            <SelectTrigger
              id="f-status"
              className={FILTER_SELECT_TRIGGER_CLASS}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.anyStatus")}</SelectItem>
              {PROJECT_STATUSES.map((statusKey) => (
                <SelectItem key={statusKey} value={statusKey}>
                  {tCommon(`projectStatuses.${statusKey}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-deliv" className={FILTER_LABEL_CLASS}>
            {t("filters.delivery")}
          </Label>
          <Select
            value={filters.deliv}
            onValueChange={(value) =>
              onCommitFilters({ deliv: value as "all" | DeliveryStatus })
            }
          >
            <SelectTrigger id="f-deliv" className={FILTER_SELECT_TRIGGER_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.anyDelivery")}</SelectItem>
              {DELIVERY_STATUSES.map((delivKey) => (
                <SelectItem key={delivKey} value={delivKey}>
                  {tCommon(`deliveryStatuses.${delivKey}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 3: Bedrooms + Available Only + Reset All */}
      <div className="flex flex-col gap-5 pb-2 lg:flex-row lg:items-end lg:gap-[22px]">
        <FilterBedroomsGroup
          label={t("filters.bedrooms")}
          anyLabel={t("filters.anyBedrooms")}
          value={filters.beds}
          onChange={(bed: BedFilter) => onCommitFilters({ beds: bed })}
        />

        <label className="inline-flex min-h-[52px] cursor-pointer items-center gap-2.5 whitespace-nowrap text-[13px] font-light text-[#242725]">
          <Checkbox
            id="f-avail"
            checked={filters.hasAvail}
            onCheckedChange={(checked) =>
              onCommitFilters({ hasAvail: Boolean(checked) })
            }
          />
          <span>{t("filters.hasAvailableOnly")}</span>
        </label>

        <div className="flex flex-1 items-center justify-center lg:justify-end">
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
