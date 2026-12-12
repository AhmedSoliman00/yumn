"use client";

import * as React from "react";
import Image from "next/image";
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
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { UnitCard } from "@/components/shared/UnitCard";
import { ASSETS } from "@/lib/data/assets";
import { getSaleelRooms } from "@/lib/data/repository";
import type { Unit, UnitStatus } from "@/lib/data/types";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { cn, localized } from "@/lib/utils";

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
  const totalAreaSqm = React.useMemo(
    () =>
      rooms.reduce((sum, room) => {
        const parts = room.dimensions.split("×").map((s) => Number.parseFloat(s.trim()));
        if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          return sum + parts[0] * parts[1];
        }
        return sum;
      }, 0),
    [rooms],
  );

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

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
            <RevealOnScroll>
              <div className="group overflow-hidden rounded-none border border-line bg-white p-6">
                <Image
                  src={ASSETS.plan.src}
                  alt={tSaleel("floorPlan.title")}
                  width={ASSETS.plan.width}
                  height={ASSETS.plan.height}
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="mx-auto h-auto w-full max-w-[440px] object-contain transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={150}>
              <div>
                <div className="overflow-hidden rounded-none border border-line bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-ink">
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>{tSaleel("floorPlan.spaceCol")}</TableHead>
                        <TableHead>
                          {tSaleel("floorPlan.dimensionsCol")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rooms.map((room) => (
                        <TableRow key={room.index}>
                          <TableCell className="text-mute">
                            {room.index}
                          </TableCell>
                          <TableCell className="font-medium text-ink">
                            {localized(room, locale)}
                          </TableCell>
                          <TableCell className="text-start font-medium tabular-nums">
                            <bdi dir="ltr">{room.dimensions}</bdi>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell colSpan={2} className="font-semibold text-ink">
                          {tSaleel("floorPlan.totalAreaLabel")}
                        </TableCell>
                        <TableCell className="text-start font-semibold text-ink tabular-nums">
                          <bdi dir="ltr">
                            {totalAreaSqm.toFixed(1)} {tCommon("units.sqm")}
                          </bdi>
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>

                <p className="mt-3 text-xs text-mute">
                  {tSaleel("floorPlan.areaNote")}
                </p>

                <Button
                  onClick={() => onScrollToSection("p-units")}
                  className="mt-3"
                >
                  {tSaleel("floorPlan.seeUnitsCta")}
                </Button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>
    </>
  );
}
