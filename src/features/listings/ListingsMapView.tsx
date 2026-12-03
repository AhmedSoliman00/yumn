"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ExternalLink, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import type { MapPinItem } from "@/components/shared/RiyadhVectorMap";
import { ASSETS } from "@/lib/data/assets";
import type {
  ProjectComputed,
  Unit,
  UnitStatusOverrides,
} from "@/lib/data/types";
import { cn, localized, shortMoney } from "@/lib/utils";

const LeafletMap = dynamic(
  () =>
    import("@/components/shared/LeafletMap").then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[620px] w-full animate-pulse rounded-[var(--r)] border border-line bg-sand" />
    ),
  },
);

function getUnitMapPosition(
  project: ProjectComputed,
  indexInProject: number,
  totalInProject: number,
): { lat: number; lon: number } {
  if (totalInProject <= 1) {
    return { lat: project.lat, lon: project.lon };
  }
  const cols = Math.min(4, Math.ceil(Math.sqrt(totalInProject)));
  const rows = Math.ceil(totalInProject / cols);
  const col = indexInProject % cols;
  const row = Math.floor(indexInProject / cols);
  const latOffset = (row - (rows - 1) / 2) * 0.0014;
  const lonOffset = (col - (cols - 1) / 2) * 0.0022;
  return {
    lat: project.lat + latOffset,
    lon: project.lon + lonOffset,
  };
}

export interface ListingsMapViewProps {
  isUnits: boolean;
  filteredUnits: Unit[];
  filteredProjects: ProjectComputed[];
  projectMap: Map<string, ProjectComputed>;
  unitStatusOverrides: UnitStatusOverrides;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onOpenRegister: (interest?: string, projectId?: string, unitId?: string) => void;
}

/**
 * Interactive map + side list + floating preview card for Projects and Units views.
 */
export function ListingsMapView({
  isUnits,
  filteredUnits,
  filteredProjects,
  projectMap,
  unitStatusOverrides,
  selectedId,
  onSelectId,
  onOpenRegister,
}: ListingsMapViewProps) {
  const locale = useLocale();
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");

  const unitCountsByProject = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const unit of filteredUnits) {
      counts.set(unit.p, (counts.get(unit.p) ?? 0) + 1);
    }
    return counts;
  }, [filteredUnits]);

  const selectedProject = React.useMemo(
    () =>
      !isUnits && selectedId
        ? filteredProjects.find((p) => p.id === selectedId) ?? null
        : null,
    [isUnits, selectedId, filteredProjects],
  );

  const selectedUnit = React.useMemo(
    () =>
      isUnits && selectedId
        ? filteredUnits.find((u) => u.id === selectedId) ?? null
        : null,
    [isUnits, selectedId, filteredUnits],
  );

  const selectedUnitProject = selectedUnit
    ? projectMap.get(selectedUnit.p) ?? null
    : null;

  const mapPins = React.useMemo<MapPinItem[]>(() => {
    const items: MapPinItem[] = [];
    if (isUnits) {
      const unitIndexByProject = new Map<string, number>();
      for (const unit of filteredUnits) {
        const project = projectMap.get(unit.p);
        if (!project) continue;
        const totalInProject = unitCountsByProject.get(unit.p) ?? 1;
        const idx = unitIndexByProject.get(unit.p) ?? 0;
        unitIndexByProject.set(unit.p, idx + 1);
        const { lat, lon } = getUnitMapPosition(project, idx, totalInProject);

        items.push({
          id: unit.id,
          lon,
          lat,
          label: unit.id,
          subLabel: shortMoney(unit.price),
          active: selectedUnit?.id === unit.id,
          onClick: () =>
            onSelectId(selectedUnit?.id === unit.id ? null : unit.id),
        });
      }
      return items;
    }

    for (const project of filteredProjects) {
      items.push({
        id: project.id,
        lon: project.lon,
        lat: project.lat,
        label: localized(project, locale),
        subLabel:
          project.from !== null && project.st === "selling"
            ? shortMoney(project.from)
            : undefined,
        active: selectedProject?.id === project.id,
        onClick: () =>
          onSelectId(selectedProject?.id === project.id ? null : project.id),
      });
    }
    return items;
  }, [
    isUnits,
    filteredUnits,
    filteredProjects,
    projectMap,
    unitCountsByProject,
    locale,
    selectedUnit,
    selectedProject,
    onSelectId,
  ]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(300px,380px)_1fr]">
      {/* Side List */}
      <div className="flex max-h-[620px] flex-col gap-2.5 overflow-auto pe-1">
        {isUnits
          ? filteredUnits.map((unit) => {
              const project = projectMap.get(unit.p);
              const effectiveStatus =
                unitStatusOverrides[unit.id] ?? unit.status;
              const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
              const projectName = project
                ? localized(project, locale)
                : unit.p;
              const districtName = project
                ? tCommon(`districts.${project.d}`)
                : "";
              const isPlan = unit.img === "plan";
              const active = selectedUnit?.id === unit.id;

              return (
                <Link
                  key={unit.id}
                  href={`/units/${unit.id}`}
                  className={cn(
                    "flex items-center gap-3 rounded-[var(--r)] border p-2.5 text-start transition-all",
                    active
                      ? "border-ink bg-sand shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                      : "border-line bg-white hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]",
                  )}
                >
                  <div
                    className={cn(
                      "relative h-16 w-[84px] shrink-0 overflow-hidden rounded-[3px]",
                      isPlan ? "bg-white" : "bg-stone",
                    )}
                  >
                    <Image
                      src={ASSETS[unit.img].src}
                      alt={unitName}
                      fill
                      sizes="84px"
                      className={isPlan ? "object-contain p-1" : "object-cover"}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-medium text-ink">
                      {unitName}
                    </b>
                    <small className="block truncate text-xs text-mute">
                      {projectName}
                      {districtName ? ` · ${districtName}` : ""}
                    </small>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-mute">
                      <CurrencyDisplay
                        amount={unit.price}
                        className="font-medium text-ink"
                      />
                      <span>·</span>
                      <span>{tCommon(`unitStatuses.${effectiveStatus}`)}</span>
                    </div>
                  </div>
                </Link>
              );
            })
          : filteredProjects.map((project) => {
              const projectName = localized(project, locale);
              const districtName = tCommon(`districts.${project.d}`);
              const cityName = tCommon(`cities.${project.city}`);
              const active = selectedProject?.id === project.id;

              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectId(active ? null : project.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-3 rounded-[var(--r)] border p-2.5 text-start transition-all cursor-pointer",
                    active
                      ? "border-ink bg-sand shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                      : "border-line bg-white hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]",
                  )}
                >
                  <div className="relative h-16 w-[84px] shrink-0 overflow-hidden rounded-[3px] bg-stone">
                    <Image
                      src={ASSETS[project.img].src}
                      alt={projectName}
                      fill
                      sizes="84px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-medium text-ink">
                      {projectName}
                    </b>
                    <small className="block truncate text-xs text-mute">
                      {locale === "ar"
                        ? `${districtName}، ${cityName}`
                        : `${districtName}, ${cityName}`}
                    </small>
                    <small className="mt-0.5 block text-xs text-mute">
                      {tCommon(`projectStatuses.${project.st}`)}
                    </small>
                  </div>
                </button>
              );
            })}
      </div>

      {/* Interactive Free Map + Floating Preview Card */}
      <div className="relative">
        <LeafletMap
          pins={mapPins}
          hint={t("map.hint")}
          className="h-[620px] w-full"
        />

        {isUnits && selectedUnit && (
          <div className="absolute start-3 top-3 z-20 w-[250px] overflow-hidden rounded-[var(--r)] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop">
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
                  selectedUnit.img === "plan"
                    ? "object-contain p-2"
                    : "object-cover"
                }
              />
              <button
                type="button"
                onClick={() => onSelectId(null)}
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
                <span>
                  {tCommon(
                    `unitStatuses.${unitStatusOverrides[selectedUnit.id] ?? selectedUnit.status}`,
                  )}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-1 text-base font-semibold text-ink">
                <CurrencyDisplay amount={selectedUnit.price} />
              </div>
              <div className="flex flex-col gap-1.5 pt-1">
                <Button asChild size="sm" className="w-full">
                  <Link href={`/units/${selectedUnit.id}`}>
                    <span>{t("card.viewUnit")}</span>
                    <ArrowRight className="size-4 rtl:rotate-180" />
                  </Link>
                </Button>
                {(unitStatusOverrides[selectedUnit.id] ??
                  selectedUnit.status) === "available" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() =>
                      onOpenRegister("visit", selectedUnit.p, selectedUnit.id)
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
        )}

        {!isUnits && selectedProject && (
          <div className="absolute start-3 top-3 z-20 w-[250px] overflow-hidden rounded-[var(--r)] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop">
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
                onClick={() => onSelectId(null)}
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
                      <ArrowRight className="size-4 rtl:rotate-180" />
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
                    variant={
                      selectedProject.hasDetailPage ? "outline" : "default"
                    }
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
        )}
      </div>
    </div>
  );
}
