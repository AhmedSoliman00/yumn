"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { PropertyCard } from "@/components/shared/PropertyCard";
import { UnitCard } from "@/components/shared/UnitCard";
import type {
  ListingViewMode,
  ProjectComputed,
  Unit,
  UnitStatusOverrides,
} from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { ListingsMapView } from "./ListingsMapView";

const WHATSAPP_URL = "https://wa.me/966506093838";

export interface ListingResultsSectionProps {
  isUnits: boolean;
  effectiveView: ListingViewMode;
  resultCount: number;
  filteredUnits: Unit[];
  filteredProjects: ProjectComputed[];
  projectMap: Map<string, ProjectComputed>;
  unitStatusOverrides: UnitStatusOverrides;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onResetAll: () => void;
  onOpenRegister: (
    interest?: string,
    projectId?: string,
    unitId?: string,
  ) => void;
  onOpenCallback: () => void;
}

/**
 * Results display (EmptyState, Map, Grid/List cards) and bottom consultation help bar.
 */
export function ListingResultsSection({
  isUnits,
  effectiveView,
  resultCount,
  filteredUnits,
  filteredProjects,
  projectMap,
  unitStatusOverrides,
  selectedId,
  onSelectId,
  onResetAll,
  onOpenRegister,
  onOpenCallback,
}: ListingResultsSectionProps) {
  const t = useTranslations("Listings");

  return (
    <>
      {resultCount === 0 ? (
        <EmptyState
          title={t("results.emptyTitle")}
          description={t("results.emptyDesc")}
          actions={
            <>
              <Button onClick={onResetAll}>{t("results.resetFilters")}</Button>
              <Button variant="ghost" onClick={() => onOpenRegister("interest")}>
                {t("results.registerInterest")}
              </Button>
            </>
          }
        />
      ) : effectiveView === "map" ? (
        <ListingsMapView
          isUnits={isUnits}
          filteredUnits={filteredUnits}
          filteredProjects={filteredProjects}
          projectMap={projectMap}
          unitStatusOverrides={unitStatusOverrides}
          selectedId={selectedId}
          onSelectId={onSelectId}
          onOpenRegister={onOpenRegister}
        />
      ) : (
        <div
          className={cn(
            effectiveView === "list"
              ? "flex flex-col gap-4"
              : isUnits
                ? "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                : "grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-6",
          )}
        >
          {isUnits
            ? filteredUnits.map((unit, index) => (
                <UnitCard
                  key={unit.id}
                  unit={unit}
                  variant={effectiveView === "list" ? "list" : "grid"}
                  index={index}
                />
              ))
            : filteredProjects.map((project, index) => (
                <PropertyCard
                  key={project.id}
                  project={project}
                  variant={effectiveView === "list" ? "list" : "grid"}
                  index={index}
                />
              ))}
        </div>
      )}

      <div className="mt-9 flex flex-col items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5 text-center text-ink2 sm:flex-row sm:text-start">
        <span>{t("results.helpText")}</span>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenCallback}
          >
            {t("results.scheduleCall")}
          </Button>
          <Button asChild variant="ghost" size="sm">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              {t("results.whatsapp")}
            </a>
          </Button>
        </div>
      </div>
    </>
  );
}
