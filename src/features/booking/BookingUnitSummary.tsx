"use client";

import { useLocale, useTranslations } from "next-intl";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import type { Project, Unit } from "@/lib/data/types";
import { localized } from "@/lib/utils";

export interface BookingUnitSummaryProps {
  unit: Unit;
  project: Project | undefined;
}

/**
 * Compact unit summary box displayed across visit & booking steps.
 */
export function BookingUnitSummary({
  unit,
  project,
}: BookingUnitSummaryProps) {
  const locale = useLocale();
  const tBooking = useTranslations("Booking");
  const tCommon = useTranslations("Common");

  const projectName = project ? localized(project, locale) : unit.p;
  const floorLabel = tCommon(`floors.${unit.floor}Full`);

  return (
    <div className="flex flex-col gap-1.5 rounded-none bg-sand px-4 py-3.5 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-ink2">{tBooking("unitLabel")}</span>
        <b className="font-semibold text-ink">
          {unit.id} · {projectName}
        </b>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-ink2">{tBooking("detailsLabel")}</span>
        <span className="text-ink">
          {unit.beds} {tCommon("units.bed")} · {unit.area}{" "}
          {tCommon("units.sqm")} · {floorLabel}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-ink2">{tBooking("priceLabel")}</span>
        <b className="font-semibold text-ink">
          <CurrencyDisplay amount={unit.price} />
        </b>
      </div>
    </div>
  );
}
