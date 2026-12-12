"use client";

import * as React from "react";
import Image from "next/image";
import { Heart, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import { getProjectBySlug } from "@/lib/data/repository";
import type { Unit } from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";

export interface UnitCardProps {
  unit: Unit;
  variant?: "grid" | "list";
  index?: number;
}

/**
 * Reusable Unit card matching the Yumn Figma card layout with status badge, specs, SAR price, and actions.
 */
export function UnitCard({
  unit,
  variant = "grid",
  index = 0,
}: UnitCardProps) {
  const locale = useLocale();
  const tCommon = useTranslations("Common");
  const tListings = useTranslations("Listings");
  const {
    unitStatusOverrides,
    savedUnitIds,
    toggleSaveUnit,
    openShare,
    openRegister,
  } = useAppState();

  const isList = variant === "list";
  const effectiveStatus = unitStatusOverrides[unit.id] ?? unit.status;
  const isSaved = Boolean(savedUnitIds[unit.id]);
  const isPlan = unit.img === "plan";
  const asset = ASSETS[unit.img];
  const project = getProjectBySlug(unit.p);
  const projectName = project ? localized(project, locale) : unit.p;
  const districtName = project ? tCommon(`districts.${project.d}`) : "";
  const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
  const floorLabel = tCommon(`floors.${unit.floor}Full`);
  const badgeLabel =
    effectiveStatus === "available"
      ? tCommon("unitStatuses.available")
      : undefined;

  const specsSection = (
    <div className="flex flex-wrap items-center gap-x-[11px] gap-y-1.5 pt-3 text-[11px] font-normal leading-[15.3px] text-black">
      <span className="inline-flex items-center gap-[5px]">
        <Image
          src="/icons/unit-bed.svg"
          alt=""
          width={13}
          height={13}
          aria-hidden="true"
          className="shrink-0"
        />
        <span>
          {unit.beds} {tCommon("units.bed")}
        </span>
      </span>

      <span className="inline-flex items-center gap-[5px]">
        <Image
          src="/icons/unit-area.svg"
          alt=""
          width={13}
          height={13}
          aria-hidden="true"
          className="shrink-0"
        />
        <span>
          {unit.area} {tCommon("units.sqm")}
        </span>
      </span>

      <span className="inline-flex items-center gap-[5px]">
        <Image
          src="/icons/unit-floor.svg"
          alt=""
          width={13}
          height={13}
          aria-hidden="true"
          className="shrink-0"
        />
        <span>{floorLabel}</span>
      </span>

      {unit.p === "saleel" && (
        <span>
          {tCommon("units.buildingPrefix")}
          {unit.bld}
        </span>
      )}

      {unit.model && (
        <span>
          {tCommon("units.typePrefix")}
          <bdi>{unit.model}</bdi>
        </span>
      )}
    </div>
  );

  const priceSection = (
    <div className="pt-4 pb-4 text-[21px] font-semibold leading-[31.5px] text-black">
      <CurrencyDisplay amount={unit.price} />
    </div>
  );

  const actionsSection = (
    <div className={cn("flex gap-[9px]", isList ? "w-full" : "mt-auto w-full")}>
      <Link
        href={`/units/${unit.id}`}
        className="inline-flex min-h-[44px] flex-1 items-center justify-center border-[0.8px] border-black bg-white px-3 text-[12px] font-normal leading-[17px] text-black transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-black hover:text-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] active:scale-[0.98]"
      >
        {tListings("card.viewUnit")}
      </Link>
      {effectiveStatus === "available" && (
        <button
          type="button"
          onClick={() => openRegister("interest", unit.p, unit.id)}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center border-[0.8px] border-black bg-black px-3 text-[12px] font-normal leading-[17px] text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)] active:scale-[0.98] cursor-pointer"
        >
          {tListings("card.bookUnit")}
        </button>
      )}
    </div>
  );

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className={cn(
        "group flex h-full w-full overflow-hidden rounded-none border-[0.8px] border-[#e0e2df] bg-white transition-all duration-300 animate-card-in hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(20,17,13,0.1)]",
        isList ? "flex-col md:flex-row" : "flex-col",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          isPlan ? "bg-white" : "bg-stone",
          isList
            ? "h-[240px] md:h-auto md:w-[300px] md:min-h-[220px] md:shrink-0"
            : "h-[281px] w-full",
        )}
      >
        <StatusBadge
          status={effectiveStatus}
          appearance="solid"
          labelOverride={badgeLabel}
          className="absolute start-[14px] top-[11.6px] z-10 min-w-[96px] justify-center"
        />

        <div
          className={cn(
            "absolute bottom-3 end-3 z-20 flex gap-1.5 transition-all duration-300",
            isSaved
              ? "opacity-100 translate-y-0"
              : "opacity-100 md:translate-y-1.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-within:translate-y-0 md:focus-within:opacity-100",
          )}
        >
          <button
            type="button"
            onClick={() => toggleSaveUnit(unit.id)}
            aria-label={tListings("card.save")}
            aria-pressed={isSaved}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
              isSaved
                ? "bg-accent text-white"
                : "bg-white/95 text-ink hover:bg-ink hover:text-white",
            )}
          >
            <Heart
              className={cn("size-[17px]", isSaved && "fill-current")}
              strokeWidth={1.7}
            />
          </button>
          <button
            type="button"
            onClick={() => openShare(unit.id)}
            aria-label={tListings("card.share")}
            className="inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
          >
            <Share2 className="size-[17px]" strokeWidth={1.7} />
          </button>
        </div>

        <Link
          href={`/units/${unit.id}`}
          aria-label={unitName}
          className="relative block size-full"
        >
          <Image
            src={asset.src}
            alt={unitName}
            fill
            sizes={
              isList
                ? "(max-width: 768px) 100vw, 300px"
                : "(max-width: 768px) 100vw, 380px"
            }
            className={cn(
              "transition-transform duration-700 group-hover:scale-[1.06]",
              isPlan ? "bg-white object-contain p-3" : "object-cover",
            )}
          />
        </Link>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[rgba(102,102,102,0.1)] to-[rgba(0,0,0,0.2)]"
        />
      </div>

      {isList ? (
        <div className="flex flex-1 flex-col justify-between gap-4 p-5 md:flex-row md:items-center md:gap-7 md:px-6">
          <div className="flex min-w-[240px] flex-1 flex-col text-start">
            <h3 className="text-[19px] font-medium leading-[32.3px] ltr:tracking-[-0.02em] rtl:tracking-normal text-black">
              <Link
                href={`/units/${unit.id}`}
                className="transition-colors hover:text-accent"
              >
                {unitName}
              </Link>
            </h3>
            <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#777777]">
              <Image
                src="/icons/unit-pin.svg"
                alt=""
                width={12}
                height={12}
                aria-hidden="true"
                className="shrink-0"
              />
              <span>
                {projectName}
                {districtName ? ` · ${districtName}` : ""}
              </span>
            </div>
            {specsSection}
          </div>
          <div className="flex w-full shrink-0 flex-col items-start md:w-[230px]">
            {priceSection}
            {actionsSection}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col px-[21px] pt-5 pb-[22px] text-start">
          <h3 className="text-[19px] font-medium leading-[32.3px] ltr:tracking-[-0.02em] rtl:tracking-normal text-black">
            <Link
              href={`/units/${unit.id}`}
              className="transition-colors hover:text-accent"
            >
              {unitName}
            </Link>
          </h3>
          <div className="flex items-center gap-1.5 pt-[7px] text-[11px] font-normal leading-[16.2px] text-[#777777]">
            <Image
              src="/icons/unit-pin.svg"
              alt=""
              width={12}
              height={12}
              aria-hidden="true"
              className="shrink-0"
            />
            <span>
              {projectName}
              {districtName ? ` · ${districtName}` : ""}
            </span>
          </div>
          {specsSection}
          {priceSection}
          {actionsSection}
        </div>
      )}
    </article>
  );
}
