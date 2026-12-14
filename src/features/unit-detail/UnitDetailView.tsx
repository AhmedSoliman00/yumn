"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/shared/Breadcrumbs";
import { FloorPlanTable } from "@/components/shared/FloorPlanTable";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { UnitCard } from "@/components/shared/UnitCard";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { getSaleelRooms, getSimilarUnits } from "@/lib/data/repository";
import type { Project, Unit } from "@/lib/data/types";
import { localized } from "@/lib/utils";
import { UnitGallerySlider } from "./UnitGallerySlider";
import { UnitSpecsPanel } from "./UnitSpecsPanel";

export interface UnitDetailViewProps {
  unit: Unit;
  project: Project;
}

/**
 * Unit details page view composing the gallery slider, specs panel, floor plan table, and similar units.
 */
export function UnitDetailView({ unit, project }: UnitDetailViewProps) {
  const locale = useLocale();
  const tUnit = useTranslations("UnitDetail");
  const tCommon = useTranslations("Common");

  const { unitStatusOverrides, setSaleelTheme } = useAppState();
  const isSaleel = unit.p === "saleel";

  React.useEffect(() => {
    setSaleelTheme(isSaleel);
    return () => {
      setSaleelTheme(false);
    };
  }, [isSaleel, setSaleelTheme]);

  const rooms = React.useMemo(() => getSaleelRooms(), []);
  const effectiveStatus = unitStatusOverrides[unit.id] ?? unit.status;
  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
  const statusLabel = tCommon(`unitStatuses.${effectiveStatus}`);

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: tUnit("breadcrumbsProjects"), href: "/projects" },
    project.hasDetailPage
      ? { label: projectName, href: `/projects/${project.slug}` }
      : { label: projectName },
    { label: unitName },
  ];

  const similarUnits = React.useMemo(
    () => getSimilarUnits(unit, 3, unitStatusOverrides),
    [unit, unitStatusOverrides],
  );

  const floorPlanTitle = unit.model
    ? tUnit("typeLabel", { model: unit.model })
    : tUnit("floorPlanTitle");

  return (
    <main
      data-theme={isSaleel ? "saleel" : undefined}
      className="min-h-screen bg-white pb-22 text-ink"
    >
      <div className="wrap">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.25fr_1fr]">
          <UnitGallerySlider
            unitId={unit.id}
            unitName={unitName}
            primaryPhotoKey={unit.ph}
            effectiveStatus={effectiveStatus}
            statusLabel={statusLabel}
          />

          <UnitSpecsPanel
            unit={unit}
            project={project}
            isSaleel={isSaleel}
            unitName={unitName}
            projectName={projectName}
            districtName={districtName}
            effectiveStatus={effectiveStatus}
            statusLabel={statusLabel}
          />
        </div>

        <RevealOnScroll className="mt-18">
          <SectionHeader
            kicker={tUnit("unitPlanKicker")}
            title={floorPlanTitle}
          />
          <FloorPlanTable
            rooms={rooms}
            locale={locale}
            imageAlt={floorPlanTitle}
            spaceColLabel={tUnit("spaceCol")}
            dimensionsColLabel={tUnit("dimensionsCol")}
            totalAreaLabel={tUnit("totalAreaLabel")}
            sqmLabel={tCommon("units.sqm")}
            showTable={unit.model === "A/1"}
            fallbackNote={tUnit("examplePlanNote")}
          />
        </RevealOnScroll>

        {similarUnits.length > 0 && (
          <section className="mt-18">
            <SectionHeader
              kicker={tUnit("similarKicker")}
              title={tUnit("similarTitle")}
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similarUnits.map((simUnit, idx) => (
                <UnitCard
                  key={simUnit.id}
                  unit={simUnit}
                  variant="grid"
                  index={idx}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
