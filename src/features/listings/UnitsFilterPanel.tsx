"use client";

import * as React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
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
  BED_FILTERS,
  PRICE_BOUNDS,
  type BedFilter,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { cn, localized } from "@/lib/utils";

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
  const [minPriceDraft, setMinPriceDraft] = React.useState<string | null>(null);
  const [maxPriceDraft, setMaxPriceDraft] = React.useState<string | null>(null);
  const [minAreaDraft, setMinAreaDraft] = React.useState<string | null>(null);
  const [maxAreaDraft, setMaxAreaDraft] = React.useState<string | null>(null);

  const commitMinPrice = () => {
    if (minPriceDraft === null) return;
    const raw = Number(minPriceDraft);
    setMinPriceDraft(null);
    if (minPriceDraft.trim() === "" || Number.isNaN(raw)) return;
    const clamped = Math.max(PRICE_BOUNDS.min, Math.min(raw, filters.pmax));
    onPriceChange([clamped, filters.pmax]);
    onPriceCommit([clamped, filters.pmax]);
  };

  const commitMaxPrice = () => {
    if (maxPriceDraft === null) return;
    const raw = Number(maxPriceDraft);
    setMaxPriceDraft(null);
    if (maxPriceDraft.trim() === "" || Number.isNaN(raw)) return;
    const clamped = Math.min(PRICE_BOUNDS.max, Math.max(raw, filters.pmin));
    onPriceChange([filters.pmin, clamped]);
    onPriceCommit([filters.pmin, clamped]);
  };

  const commitMinArea = () => {
    if (minAreaDraft === null) return;
    const raw = Number(minAreaDraft);
    setMinAreaDraft(null);
    if (minAreaDraft.trim() === "" || Number.isNaN(raw)) return;
    const clamped = Math.max(AREA_BOUNDS.min, Math.min(raw, filters.amax));
    setDragArea(null);
    onCommitFilters({ amin: clamped, amax: filters.amax });
  };

  const commitMaxArea = () => {
    if (maxAreaDraft === null) return;
    const raw = Number(maxAreaDraft);
    setMaxAreaDraft(null);
    if (maxAreaDraft.trim() === "" || Number.isNaN(raw)) return;
    const clamped = Math.min(AREA_BOUNDS.max, Math.max(raw, filters.amin));
    setDragArea(null);
    onCommitFilters({ amin: filters.amin, amax: clamped });
  };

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

  const selectLabelClass =
    "text-[14px] font-normal leading-[22px] text-[#858582]";
  const selectTriggerClass =
    "h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0";

  return (
    <div className="flex flex-col gap-4 rounded-[4px] border-[0.8px] border-[#e0e2df] bg-white p-[22px] shadow-[0px_10px_35px_0px_rgba(0,0,0,0.02)]">
      {/* Row 1: Search Input + Price & Area Sliders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div className="flex h-[56px] items-center gap-2.5 border border-[#e4e5e2] bg-white px-4 focus-within:border-black">
          <Image
            src="/icons/search.svg"
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className="shrink-0"
          />
          <Input
            id="f-q"
            type="search"
            value={searchInput}
            onChange={onSearchChange}
            aria-label={t("filters.search")}
            placeholder={t("filters.searchPlaceholderShort")}
            className="h-full min-h-0 flex-1 border-0 bg-transparent px-0 text-[13px] font-light text-black placeholder:text-[#777777] focus-visible:ring-0"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Price Slider */}
          <div className="flex flex-col gap-[7px]">
            <div className="flex items-center justify-between gap-3 text-[13px] font-light leading-[20px] text-[#1f3b34]">
              <span>{t("filters.priceRangeUnits")}</span>
              <span dir="ltr" className="tabular-nums whitespace-nowrap">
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
            <div className="mt-1 grid grid-cols-2 gap-2">
              <Input
                type="number"
                inputMode="numeric"
                min={PRICE_BOUNDS.min}
                max={filters.pmax}
                step={PRICE_BOUNDS.step}
                value={minPriceDraft ?? String(filters.pmin)}
                aria-label={t("filters.minPriceAria")}
                onChange={(e) => setMinPriceDraft(e.target.value)}
                onBlur={commitMinPrice}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    commitMinPrice();
                  }
                }}
                dir="ltr"
                className="h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0"
              />
              <Input
                type="number"
                inputMode="numeric"
                min={filters.pmin}
                max={PRICE_BOUNDS.max}
                step={PRICE_BOUNDS.step}
                value={maxPriceDraft ?? String(filters.pmax)}
                aria-label={t("filters.maxPriceAria")}
                onChange={(e) => setMaxPriceDraft(e.target.value)}
                onBlur={commitMaxPrice}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    commitMaxPrice();
                  }
                }}
                dir="ltr"
                className="h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0"
              />
            </div>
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
            <div className="mt-1 grid grid-cols-2 gap-2">
              <Input
                type="number"
                inputMode="numeric"
                min={AREA_BOUNDS.min}
                max={filters.amax}
                step={AREA_BOUNDS.step}
                value={minAreaDraft ?? String(filters.amin)}
                aria-label={t("filters.minAreaAria")}
                onChange={(e) => setMinAreaDraft(e.target.value)}
                onBlur={commitMinArea}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    commitMinArea();
                  }
                }}
                dir="ltr"
                className="h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0"
              />
              <Input
                type="number"
                inputMode="numeric"
                min={filters.amin}
                max={AREA_BOUNDS.max}
                step={AREA_BOUNDS.step}
                value={maxAreaDraft ?? String(filters.amax)}
                aria-label={t("filters.maxAreaAria")}
                onChange={(e) => setMaxAreaDraft(e.target.value)}
                onBlur={commitMaxArea}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    commitMaxArea();
                  }
                }}
                dir="ltr"
                className="h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 4 Dropdown Filters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div className="flex flex-col gap-[7px]">
          <Label htmlFor="f-type" className={selectLabelClass}>
            {t("filters.unitType")}
          </Label>
          <Select
            value={filters.type}
            onValueChange={(value) =>
              onCommitFilters({ type: value as "all" | UnitType })
            }
          >
            <SelectTrigger id="f-type" className={selectTriggerClass}>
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
          <Label htmlFor="f-status" className={selectLabelClass}>
            {t("filters.unitStatusLabel")}
          </Label>
          <Select
            value={filters.status}
            onValueChange={(value) => onCommitFilters({ status: value })}
          >
            <SelectTrigger id="f-status" className={selectTriggerClass}>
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
          <Label htmlFor="f-ptype" className={selectLabelClass}>
            {t("filters.projectType")}
          </Label>
          <Select
            value={filters.ptype}
            onValueChange={(value) =>
              onCommitFilters({ ptype: value as "all" | ProjectType })
            }
          >
            <SelectTrigger id="f-ptype" className={selectTriggerClass}>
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
          <Label htmlFor="f-city" className={selectLabelClass}>
            {t("filters.city")}
          </Label>
          <Select
            value={filters.city}
            onValueChange={(value) =>
              onCommitFilters({ city: value as "all" | "riyadh" })
            }
          >
            <SelectTrigger id="f-city" className={selectTriggerClass}>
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
          <Label htmlFor="f-proj" className={selectLabelClass}>
            {t("filters.project")}
          </Label>
          <Select
            value={filters.proj}
            onValueChange={(value) => onCommitFilters({ proj: value })}
          >
            <SelectTrigger id="f-proj" className={selectTriggerClass}>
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

        <div className="flex w-full flex-col gap-2.5 lg:w-[477px] shrink-0">
          <span className={selectLabelClass}>{t("filters.bedrooms")}</span>
          <div
            role="group"
            aria-label={t("filters.bedrooms")}
            className="flex gap-1.5"
          >
            {BED_FILTERS.map((bed) => {
              const active = filters.beds === bed;
              const label =
                bed === "any"
                  ? t("filters.anyBedrooms")
                  : bed === "4"
                    ? "4+"
                    : bed;
              return (
                <button
                  key={bed}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCommitFilters({ beds: bed as BedFilter })}
                  className={cn(
                    "min-h-[52px] flex-1 border px-3 text-[14px] font-normal leading-[23.8px] transition-colors cursor-pointer",
                    active
                      ? "border-black bg-black text-white"
                      : "border-[#e4e5e2] bg-white text-black hover:border-black",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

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
