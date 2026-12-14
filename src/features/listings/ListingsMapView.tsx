"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import type { MapPinItem } from "@/components/shared/RiyadhVectorMap";
import { ASSETS } from "@/lib/data/assets";
import type {
  ProjectComputed,
  Unit,
  UnitStatusOverrides,
} from "@/lib/data/types";
import { cn, localized, shortMoney } from "@/lib/utils";
import { MapSelectionCard } from "./MapSelectionCard";

const LeafletMap = dynamic(
  () =>
    import("@/components/shared/LeafletMap").then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[620px] w-full animate-pulse rounded-none border border-line bg-sand" />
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
  onOpenRegister: (
    interest?: string,
    projectId?: string,
    unitId?: string,
  ) => void;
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
                    "flex items-center gap-3 rounded-none border p-2.5 text-start transition-all",
                    active
                      ? "border-ink bg-sand shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                      : "border-line bg-white hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]",
                  )}
                >
                  <div
                    className={cn(
                      "relative h-16 w-[84px] shrink-0 overflow-hidden rounded-none",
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
                    "flex items-center gap-3 rounded-none border p-2.5 text-start transition-all cursor-pointer",
                    active
                      ? "border-ink bg-sand shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                      : "border-line bg-white hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]",
                  )}
                >
                  <div className="relative h-16 w-[84px] shrink-0 overflow-hidden rounded-none bg-stone">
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

      <div className="relative">
        <LeafletMap
          pins={mapPins}
          hint={t("map.hint")}
          className="h-[620px] w-full"
        />

        <MapSelectionCard
          isUnits={isUnits}
          selectedUnit={selectedUnit}
          selectedUnitProject={selectedUnitProject}
          selectedProject={selectedProject}
          unitStatusOverrides={unitStatusOverrides}
          onClose={() => onSelectId(null)}
          onOpenRegister={onOpenRegister}
        />
      </div>
    </div>
  );
}
