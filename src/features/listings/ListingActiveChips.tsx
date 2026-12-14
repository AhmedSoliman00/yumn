"use client";

import * as React from "react";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SarSymbol } from "@/components/shared/CurrencyDisplay";
import type { ProjectComputed } from "@/lib/data/types";
import {
  AREA_BOUNDS,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { formatNumber, localized } from "@/lib/utils";

interface ActiveChip {
  key: string;
  label: React.ReactNode;
}

export interface ListingActiveChipsProps {
  filters: ListingFilterParams;
  isUnits: boolean;
  priceActive: boolean;
  projectMap: Map<string, ProjectComputed>;
  onRemoveChip: (key: string) => void;
  onResetAll: () => void;
}

/**
 * Removable active filter chip strip with "Reset All" action.
 */
export function ListingActiveChips({
  filters,
  isUnits,
  priceActive,
  projectMap,
  onRemoveChip,
  onResetAll,
}: ListingActiveChipsProps) {
  const locale = useLocale();
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");

  const activeChips: ActiveChip[] = [];
  if (filters.cat !== "all") {
    activeChips.push({
      key: "cat",
      label: tCommon(`categories.${filters.cat}`),
    });
  }
  if (filters.purpose !== "sale") {
    activeChips.push({
      key: "purpose",
      label: t(`purpose.${filters.purpose}`),
    });
  }
  if (filters.q.trim()) {
    activeChips.push({
      key: "q",
      label: `“${filters.q.trim()}”`,
    });
  }
  if (filters.city !== "all") {
    activeChips.push({
      key: "city",
      label: tCommon(`cities.${filters.city}`),
    });
  }
  if (filters.beds !== "any") {
    activeChips.push({
      key: "beds",
      label: `${filters.beds === "4" ? "4+" : filters.beds} ${tCommon("units.bed")}`,
    });
  }
  if (priceActive) {
    activeChips.push({
      key: "prange",
      label: (
        <span
          dir="ltr"
          className="inline-flex items-baseline gap-1 whitespace-nowrap [unicode-bidi:isolate]"
        >
          <SarSymbol />
          <span>
            {formatNumber(filters.pmin)} – {formatNumber(filters.pmax)}
          </span>
        </span>
      ),
    });
  }
  if (filters.ptype !== "all") {
    activeChips.push({
      key: "ptype",
      label: tCommon(`projectTypes.${filters.ptype}`),
    });
  }
  if (!isUnits) {
    if (filters.deliv !== "all") {
      activeChips.push({
        key: "deliv",
        label: tCommon(`deliveryStatuses.${filters.deliv}`),
      });
    }
    if (filters.hasAvail) {
      activeChips.push({
        key: "hasAvail",
        label: t("filters.hasAvailableOnly"),
      });
    }
  }
  if (filters.dist !== "all") {
    activeChips.push({
      key: "dist",
      label: tCommon(`districts.${filters.dist}`),
    });
  }
  if (filters.status !== "all") {
    activeChips.push({
      key: "status",
      label: isUnits
        ? tCommon(`unitStatuses.${filters.status}`)
        : tCommon(`projectStatuses.${filters.status}`),
    });
  }
  if (isUnits) {
    if (filters.type !== "all") {
      activeChips.push({
        key: "type",
        label: tCommon(`unitTypes.${filters.type}`),
      });
    }
    if (filters.proj !== "all") {
      const projObj = projectMap.get(filters.proj);
      activeChips.push({
        key: "proj",
        label: projObj ? localized(projObj, locale) : filters.proj,
      });
    }
    if (filters.amin > AREA_BOUNDS.min || filters.amax < AREA_BOUNDS.max) {
      activeChips.push({
        key: "area",
        label: `${filters.amin} – ${filters.amax} ${tCommon("units.sqm")}`,
      });
    }
  }

  if (activeChips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-mute">{t("chips.activeFilters")}</span>
      {activeChips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemoveChip(chip.key)}
          className="inline-flex min-h-[36px] items-center gap-2 rounded-none border border-ink bg-white px-3 text-[13px] text-ink transition-colors animate-pop hover:bg-ink hover:text-white cursor-pointer"
        >
          <span>{chip.label}</span>
          <X className="size-3.5 shrink-0" aria-hidden="true" />
        </button>
      ))}
      <Button
        type="button"
        variant="link"
        onClick={onResetAll}
        className="min-h-[44px] text-ink2 hover:text-accent-d"
      >
        {t("filters.resetAll")}
      </Button>
    </div>
  );
}
