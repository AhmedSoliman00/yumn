"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { SocialShareButtons } from "@/components/shared/SocialShareButtons";
import { useAppState } from "@/features/app-state/AppStateProvider";
import type { Project, Unit, UnitStatus } from "@/lib/data/types";
import { SITE_URL } from "@/lib/seo";
import { cn, formatNumber } from "@/lib/utils";

export interface UnitSpecsPanelProps {
  unit: Unit;
  project: Project;
  isSaleel: boolean;
  unitName: string;
  projectName: string;
  districtName: string;
  effectiveStatus: UnitStatus;
  statusLabel: string;
}

/**
 * Sticky specifications, booking/inquiry actions, and share panel for a unit.
 */
export function UnitSpecsPanel({
  unit,
  project,
  isSaleel,
  unitName,
  projectName,
  districtName,
  effectiveStatus,
  statusLabel,
}: UnitSpecsPanelProps) {
  const locale = useLocale();
  const tUnit = useTranslations("UnitDetail");
  const tCommon = useTranslations("Common");
  const { savedUnitIds, toggleSaveUnit, openBooking, openRegister } =
    useAppState();

  const isSaved = Boolean(savedUnitIds[unit.id]);
  const floorLabel = tCommon(`floors.${unit.floor}Full`);
  const deliveryLabel = tCommon(`deliveryStatuses.${project.deliv}`);

  const shareUrl = `${SITE_URL}/${locale}/units/${unit.id}`;
  const shareText = `${unitName} · ${projectName} · ${formatNumber(unit.price)} ${tCommon("units.currencyCode")}`;
  const whatsappInquiryText = encodeURIComponent(
    `${tUnit("whatsappInquiryPrefix")}${unitName} - ${projectName}`,
  );

  const specRows: { label: string; value: React.ReactNode }[] = [
    { label: tUnit("bedrooms"), value: unit.beds },
    { label: tUnit("bathrooms"), value: unit.baths },
    {
      label: tUnit("area"),
      value: `${unit.area} ${tCommon("units.sqm")}`,
    },
    { label: tUnit("floor"), value: floorLabel },
    ...(isSaleel ? [{ label: tUnit("building"), value: unit.bld }] : []),
    ...(unit.model ? [{ label: tUnit("model"), value: unit.model }] : []),
    { label: tUnit("status"), value: statusLabel },
    { label: tUnit("delivery"), value: deliveryLabel },
  ];

  return (
    <aside className="flex flex-col gap-3.5 lg:sticky lg:top-24">
      <div className="kicker">
        {projectName} · {districtName}
      </div>

      <h1 className="text-[clamp(28px,3vw,38px)] font-medium leading-tight text-ink">
        {unitName}
      </h1>

      <div className="flex flex-wrap items-baseline gap-2 text-[28px] font-semibold text-ink">
        <CurrencyDisplay amount={unit.price} />
        <small className="text-xs font-normal text-mute">{tUnit("sample")}</small>
      </div>

      <dl className="grid grid-cols-2 gap-x-6">
        {specRows.map((spec) => (
          <div
            key={spec.label}
            className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm"
          >
            <dt className="text-mute">{spec.label}</dt>
            <dd className="m-0 font-semibold text-ink">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-2.5 pt-1">
        {effectiveStatus === "available" && (
          <Button onClick={() => openBooking(unit.id, false)} className="flex-1">
            {tUnit("bookUnit")}
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => openBooking(unit.id, true)}
          className="flex-1"
        >
          {tUnit("bookVisit")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggleSaveUnit(unit.id)}
          aria-pressed={isSaved}
        >
          <Heart
            className={cn("size-4", isSaved && "fill-current text-accent")}
            strokeWidth={1.7}
          />
          <span>{isSaved ? tUnit("saved") : tUnit("saveUnit")}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => openRegister("tour", unit.p)}
        >
          {tUnit("book360Tour")}
        </Button>

        <Button asChild variant="ghost" size="sm">
          <a
            href={`https://wa.me/966506093838?text=${whatsappInquiryText}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tUnit("whatsapp")}
          </a>
        </Button>
      </div>

      <div>
        <div className="mb-2 text-xs text-mute">{tUnit("shareUnit")}</div>
        <SocialShareButtons url={shareUrl} text={shareText} />
      </div>

      <div className="flex flex-col gap-1.5 rounded-none bg-sand px-4 py-3.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink2">{tUnit("bookingFee")}</span>
          <b className="font-semibold text-ink">{tUnit("bookingFeeValue")}</b>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink2">{tUnit("paymentPlan")}</span>
          <b className="font-semibold text-ink">{tUnit("paymentPlanValue")}</b>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink2">{tUnit("advertLicence")}</span>
          <b className="font-semibold text-ink">{tUnit("advertLicenceValue")}</b>
        </div>
      </div>
    </aside>
  );
}
