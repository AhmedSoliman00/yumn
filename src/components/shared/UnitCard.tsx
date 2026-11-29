"use client";

import * as React from "react";
import Image from "next/image";
import {
  BedDouble,
  Heart,
  Layers,
  MapPin,
  Maximize2,
  Share2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import { PROJECTS } from "@/lib/data/projects";
import type { Unit, UnitStatus } from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";

const UNIT_STATUS_BADGE: Record<UnitStatus, "ok" | "warn" | "off"> = {
  available: "ok",
  reserved: "warn",
  sold: "off",
};

export interface UnitCardProps {
  unit: Unit;
  variant?: "grid" | "list";
  index?: number;
}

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
    openBooking,
  } = useAppState();

  const isList = variant === "list";
  const effectiveStatus = unitStatusOverrides[unit.id] ?? unit.status;
  const isSaved = Boolean(savedUnitIds[unit.id]);
  const isPlan = unit.img === "plan";
  const asset = ASSETS[unit.img];
  const project = PROJECTS.find((p) => p.id === unit.p);
  const projectName = project ? localized(project, locale) : unit.p;
  const districtName = project ? tCommon(`districts.${project.d}`) : "";
  const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
  const statusLabel = tCommon(`unitStatuses.${effectiveStatus}`);
  const floorLabel = tCommon(`floors.${unit.floor}Full`);

  const specsSection = (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink2">
      <span className="inline-flex items-center gap-1.5">
        <BedDouble className="size-4 shrink-0" />
        <span>
          {unit.beds} {tCommon("units.bed")}
        </span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Maximize2 className="size-4 shrink-0" />
        <span>
          {unit.area} {tCommon("units.sqm")}
        </span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Layers className="size-4 shrink-0" />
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
          {unit.model}
        </span>
      )}
    </div>
  );

  const priceSection = (
    <div className="mt-1 flex flex-wrap items-baseline gap-1.5 text-lg font-semibold text-ink">
      <CurrencyDisplay amount={unit.price} />
      <small className="text-[11px] font-normal text-mute">
        {tListings("card.sample")}
      </small>
    </div>
  );

  const actionsSection = (
    <div className={cn("flex gap-2", isList ? "w-full" : "mt-auto pt-2.5")}>
      <Button asChild variant="ghost" size="sm" className="flex-1">
        <Link href={`/units/${unit.id}`}>{tListings("card.viewUnit")}</Link>
      </Button>
      {effectiveStatus === "available" && (
        <Button
          size="sm"
          className="flex-1"
          onClick={() => openBooking(unit.id, false)}
        >
          {tListings("card.bookUnit")}
        </Button>
      )}
    </div>
  );

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className={cn(
        "group flex overflow-hidden rounded-[var(--r)] border border-line bg-white transition-all duration-300 animate-card-in hover:-translate-y-1.5 hover:border-transparent hover:shadow-[0_22px_50px_rgba(20,17,13,0.14)]",
        isList ? "flex-col md:flex-row" : "flex-col",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          isPlan ? "bg-white" : "bg-stone",
          isList
            ? "aspect-[16/10] md:aspect-auto md:w-[300px] md:min-h-[210px] md:shrink-0"
            : "aspect-[4/3]",
        )}
      >
        <Badge
          variant={UNIT_STATUS_BADGE[effectiveStatus]}
          className="absolute start-3.5 top-3.5 z-10"
        >
          {statusLabel}
        </Badge>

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
              "inline-flex size-11 items-center justify-center rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
              isSaved
                ? "bg-accent text-white"
                : "bg-white/95 text-ink hover:bg-ink hover:text-white",
            )}
          >
            <Heart
              className={cn("size-[18px]", isSaved && "fill-current")}
              strokeWidth={1.7}
            />
          </button>
          <button
            type="button"
            onClick={() => openShare(unit.id)}
            aria-label={tListings("card.share")}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/95 text-ink shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
          >
            <Share2 className="size-[18px]" strokeWidth={1.7} />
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
              "transition-transform duration-700 group-hover:scale-[1.07]",
              isPlan ? "bg-white object-contain p-3" : "object-cover",
            )}
          />
        </Link>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </div>

      {isList ? (
        <div className="flex flex-1 flex-col flex-wrap justify-between gap-4 p-5.5 md:flex-row md:items-center md:gap-7 md:px-6.5 md:py-5.5">
          <div className="flex min-w-[240px] flex-1 flex-col gap-2 text-start">
            <h3 className="text-[19px] font-medium leading-snug text-ink">
              <Link
                href={`/units/${unit.id}`}
                className="transition-colors hover:text-accent"
              >
                {unitName}
              </Link>
            </h3>
            <div className="flex items-center gap-1.5 text-[13px] text-mute">
              <MapPin className="size-3.5 shrink-0" />
              <span>
                {projectName}
                {districtName ? ` · ${districtName}` : ""}
              </span>
            </div>
            {specsSection}
          </div>
          <div className="flex w-full shrink-0 flex-col items-start gap-2.5 md:w-[220px]">
            {priceSection}
            {actionsSection}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-2 p-4.5 text-start">
          <h3 className="text-[19px] font-medium leading-snug text-ink">
            <Link
              href={`/units/${unit.id}`}
              className="transition-colors hover:text-accent"
            >
              {unitName}
            </Link>
          </h3>
          <div className="flex items-center gap-1.5 text-[13px] text-mute">
            <MapPin className="size-3.5 shrink-0" />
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
