"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ExternalLink, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { ASSETS } from "@/lib/data/assets";
import type {
  ProjectComputed,
  Unit,
  UnitStatusOverrides,
} from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";

export interface MapSelectionCardProps {
  isUnits: boolean;
  selectedUnit: Unit | null;
  selectedUnitProject: ProjectComputed | null;
  selectedProject: ProjectComputed | null;
  unitStatusOverrides: UnitStatusOverrides;
  onClose: () => void;
  onOpenRegister: (
    interest?: string,
    projectId?: string,
    unitId?: string,
  ) => void;
}

/**
 * Floating preview card shown on the map when a project or unit pin is selected.
 */
export function MapSelectionCard({
  isUnits,
  selectedUnit,
  selectedUnitProject,
  selectedProject,
  unitStatusOverrides,
  onClose,
  onOpenRegister,
}: MapSelectionCardProps) {
  const locale = useLocale();
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");

  if (isUnits && selectedUnit) {
    const unitStatus = unitStatusOverrides[selectedUnit.id] ?? selectedUnit.status;
    return (
      <div className="absolute start-3 top-3 z-20 w-[250px] overflow-hidden rounded-none bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop">
        <div
          className={cn(
            "relative h-[120px] w-full overflow-hidden",
            selectedUnit.img === "plan" ? "bg-white" : "bg-stone",
          )}
        >
          <Image
            src={ASSETS[selectedUnit.img].src}
            alt={`${tCommon(`unitTypes.${selectedUnit.type}`)} ${selectedUnit.id}`}
            fill
            sizes="250px"
            className={
              selectedUnit.img === "plan" ? "object-contain p-2" : "object-cover"
            }
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={tCommon("aria.close")}
            className="absolute end-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-ink hover:text-white cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-col gap-1.5 p-3 text-start">
          <b className="text-sm font-medium text-ink">
            {tCommon(`unitTypes.${selectedUnit.type}`)} {selectedUnit.id}
          </b>
          {selectedUnitProject && (
            <div className="flex items-center gap-1.5 text-xs text-mute">
              <MapPin className="size-3.5 shrink-0" />
              <span>
                {localized(selectedUnitProject, locale)} ·{" "}
                {tCommon(`districts.${selectedUnitProject.d}`)}
              </span>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink2">
            <span>
              {selectedUnit.beds} {tCommon("units.bed")}
            </span>
            <span>·</span>
            <span>
              {selectedUnit.area} {tCommon("units.sqm")}
            </span>
            <span>·</span>
            <span>{tCommon(`unitStatuses.${unitStatus}`)}</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-1 text-base font-semibold text-ink">
            <CurrencyDisplay amount={selectedUnit.price} />
          </div>
          <div className="flex flex-col gap-1.5 pt-1">
            <Button asChild size="sm" className="w-full">
              <Link href={`/units/${selectedUnit.id}`}>
                <span>{t("card.viewUnit")}</span>
              </Link>
            </Button>
            {unitStatus === "available" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() =>
                  onOpenRegister("interest", selectedUnit.p, selectedUnit.id)
                }
              >
                {t("card.bookUnit")}
              </Button>
            )}
            {selectedUnitProject && (
              <Button asChild variant="outline" size="sm" className="w-full">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedUnitProject.lat},${selectedUnitProject.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{t("map.openInGoogleMaps")}</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!isUnits && selectedProject) {
    return (
      <div className="absolute start-3 top-3 z-20 w-[250px] overflow-hidden rounded-none bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop">
        <div className="relative h-[120px] w-full overflow-hidden bg-stone">
          <Image
            src={ASSETS[selectedProject.img].src}
            alt={localized(selectedProject, locale)}
            fill
            sizes="250px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={tCommon("aria.close")}
            className="absolute end-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-ink hover:text-white cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-col gap-1.5 p-3 text-start">
          <b className="text-sm font-medium text-ink">
            {localized(selectedProject, locale)}
          </b>
          <div className="flex items-center gap-1.5 text-xs text-mute">
            <MapPin className="size-3.5 shrink-0" />
            <span>
              {locale === "ar"
                ? `${tCommon(`districts.${selectedProject.d}`)}، ${tCommon(`cities.${selectedProject.city}`)}`
                : `${tCommon(`districts.${selectedProject.d}`)}, ${tCommon(`cities.${selectedProject.city}`)}`}
            </span>
          </div>
          {selectedProject.from !== null &&
            selectedProject.st !== "delivered" &&
            selectedProject.st !== "soldout" && (
              <div className="mt-0.5 flex flex-wrap items-baseline gap-1 text-base font-semibold text-ink">
                <small className="text-[11px] font-normal text-mute">
                  {t("card.from")}
                </small>
                <CurrencyDisplay amount={selectedProject.from} />
                <small className="text-[11px] font-normal text-mute">
                  {t("card.sample")}
                </small>
              </div>
            )}
          <div className="flex flex-col gap-1.5 pt-1">
            {selectedProject.hasDetailPage ? (
              <Button asChild size="sm" className="w-full">
                <Link href={`/projects/${selectedProject.id}`}>
                  <span>{t("card.discoverProject")}</span>
                </Link>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => toast(tCommon("toasts.nextStageSoon"))}
              >
                {t("card.discoverProject")}
              </Button>
            )}
            {(selectedProject.st === "selling" ||
              selectedProject.st === "soon") && (
              <Button
                type="button"
                variant={selectedProject.hasDetailPage ? "outline" : "default"}
                size="sm"
                className="w-full"
                onClick={() => onOpenRegister("visit", selectedProject.id)}
              >
                {t("card.registerInterest")}
              </Button>
            )}
            <Button asChild variant="outline" size="sm" className="w-full">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${selectedProject.lat},${selectedProject.lon}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{t("map.openInGoogleMaps")}</span>
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
