"use client";

import * as React from "react";
import { LayoutGrid, List } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { FloorPlanTable } from "@/components/shared/FloorPlanTable";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { UnitCard } from "@/components/shared/UnitCard";
import { getSaleelRooms } from "@/lib/data/repository";
import type { Unit, UnitStatus } from "@/lib/data/types";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { cn } from "@/lib/utils";

const UNIT_STATUS_ORDER: Record<UnitStatus, number> = {
  available: 0,
  reserved: 1,
  sold: 2,
};

export interface SaleelUnitsAndFloorPlanProps {
  units: Unit[];
  onScrollToSection: (id: string) => void;
}

export function SaleelUnitsAndFloorPlan({
  units,
  onScrollToSection,
}: SaleelUnitsAndFloorPlanProps) {
  const locale = useLocale();
  const tSaleel = useTranslations("Saleel");
  const tCommon = useTranslations("Common");
  const isMobile = useIsMobile();

  const [buildingFilter, setBuildingFilter] = React.useState<string>("all");
  const [bedsFilter, setBedsFilter] = React.useState<string>("any");
  const [floorFilter, setFloorFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("grid");
  const effectiveViewMode = isMobile ? "grid" : viewMode;

  const rooms = React.useMemo(() => getSaleelRooms(), []);

  const filteredUnits = React.useMemo(() => {
    return units
      .filter((unit) => {
        if (buildingFilter !== "all" && unit.bld !== buildingFilter) return false;
        if (bedsFilter !== "any" && unit.beds !== Number(bedsFilter)) return false;
        if (floorFilter !== "all" && unit.floor !== Number(floorFilter)) return false;
        if (statusFilter !== "all" && unit.status !== statusFilter) return false;
        return true;
      })
      .sort(
        (a, b) =>
          UNIT_STATUS_ORDER[a.status] - UNIT_STATUS_ORDER[b.status] ||
          a.price - b.price,
      );
  }, [units, buildingFilter, bedsFilter, floorFilter, statusFilter]);

  const resetUnitFilters = () => {
    setBuildingFilter("all");
    setBedsFilter("any");
    setFloorFilter("all");
    setStatusFilter("all");
  };

  return (
    <>
      {/* Project Units (#p-units) */}
      <section id="p-units" className="relative z-10 scroll-mt-[126px] bg-white py-22">
        <div className="wrap">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <RevealOnScroll>
                <div className="kicker">{tSaleel("unitsSection.kicker")}</div>
              </RevealOnScroll>
              <RevealOnScroll delay={100}>
                <h2 className="mt-2 text-[clamp(26px,3vw,38px)] font-medium text-ink">
                  {tSaleel("unitsSection.title")}
                </h2>
              </RevealOnScroll>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Select value={buildingFilter} onValueChange={setBuildingFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.buildingAria")}
                  className="w-auto min-w-[145px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {tSaleel("unitsSection.allBuildings")}
                  </SelectItem>
                  <SelectItem value="A">
                    {tSaleel("unitsSection.buildingA")}
                  </SelectItem>
                  <SelectItem value="B">
                    {tSaleel("unitsSection.buildingB")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={bedsFilter} onValueChange={setBedsFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.bedroomsAria")}
                  className="w-auto min-w-[140px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">
                    {tSaleel("unitsSection.allBedrooms")}
                  </SelectItem>
                  <SelectItem value="2">
                    {tSaleel("unitsSection.twoBedrooms")}
                  </SelectItem>
                  <SelectItem value="3">
                    {tSaleel("unitsSection.threeBedrooms")}
                  </SelectItem>
                  <SelectItem value="4">
                    {tSaleel("unitsSection.fourBedrooms")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={floorFilter} onValueChange={setFloorFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.floorAria")}
                  className="w-auto min-w-[140px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {tSaleel("unitsSection.allFloors")}
                  </SelectItem>
                  <SelectItem value="0">{tCommon("floors.0Full")}</SelectItem>
                  <SelectItem value="1">{tCommon("floors.1Full")}</SelectItem>
                  <SelectItem value="2">{tCommon("floors.2Full")}</SelectItem>
                  <SelectItem value="3">{tCommon("floors.3Full")}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.statusAria")}
                  className="w-auto min-w-[135px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {tSaleel("unitsSection.anyStatus")}
                  </SelectItem>
                  <SelectItem value="available">
                    {tCommon("unitStatuses.available")}
                  </SelectItem>
                  <SelectItem value="reserved">
                    {tCommon("unitStatuses.reserved")}
                  </SelectItem>
                  <SelectItem value="sold">
                    {tCommon("unitStatuses.sold")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <div className="hidden md:inline-flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label={tSaleel("unitsSection.listAria")}
                  aria-pressed={viewMode === "list"}
                  className={cn(
                    "inline-flex size-12 items-center justify-center rounded-none border transition-all cursor-pointer",
                    viewMode === "list"
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-ink",
                  )}
                >
                  <List className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label={tSaleel("unitsSection.gridAria")}
                  aria-pressed={viewMode === "grid"}
                  className={cn(
                    "inline-flex size-12 items-center justify-center rounded-none border transition-all cursor-pointer",
                    viewMode === "grid"
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-ink",
                  )}
                >
                  <LayoutGrid className="size-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mb-3.5 text-[13px] text-mute text-center sm:text-start">
            {filteredUnits.length === 1
              ? tSaleel("unitsSection.countNoteSingle")
              : tSaleel("unitsSection.countNote", { count: filteredUnits.length })}
          </div>

          {filteredUnits.length > 0 ? (
            <div
              className={cn(
                effectiveViewMode === "list"
                  ? "flex flex-col gap-4"
                  : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3",
              )}
            >
              {filteredUnits.map((unit, idx) => (
                <UnitCard
                  key={unit.id}
                  unit={unit}
                  variant={effectiveViewMode}
                  index={idx}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title={tSaleel("unitsSection.emptyTitle")}
              actions={
                <Button onClick={resetUnitFilters}>
                  {tSaleel("unitsSection.resetFilters")}
                </Button>
              }
            />
          )}
        </div>
      </section>

      {/* Floor Plan A/1 (#p-plan) */}
      <section id="p-plan" className="relative z-10 scroll-mt-[126px] bg-sand py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("floorPlan.kicker")}
              title={tSaleel("floorPlan.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll>
            <FloorPlanTable
              rooms={rooms}
              locale={locale}
              imageAlt={tSaleel("floorPlan.title")}
              spaceColLabel={tSaleel("floorPlan.spaceCol")}
              dimensionsColLabel={tSaleel("floorPlan.dimensionsCol")}
              totalAreaLabel={tSaleel("floorPlan.totalAreaLabel")}
              sqmLabel={tCommon("units.sqm")}
              footerSlot={
                <>
                  <p className="mt-3 text-xs text-mute">
                    {tSaleel("floorPlan.areaNote")}
                  </p>
                  <Button
                    onClick={() => onScrollToSection("p-units")}
                    className="mt-3"
                  >
                    {tSaleel("floorPlan.seeUnitsCta")}
                  </Button>
                </>
              }
            />
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
