"use client";

import * as React from "react";
import { useAppState } from "@/features/app-state/AppStateProvider";
import {
  getProjectBySlug,
  getProjects,
  getProjectStats,
  getUnitsByProject,
} from "@/lib/data/repository";
import {
  SALEEL_SUBNAV_SECTIONS,
  SaleelHeroAndSubnav,
} from "./SaleelHeroAndSubnav";
import { SaleelOverviewAndMedia } from "./SaleelOverviewAndMedia";
import { SaleelRegisterAndCta } from "./SaleelRegisterAndCta";
import { SaleelUnitsAndFloorPlan } from "./SaleelUnitsAndFloorPlan";

export function SaleelShowcase() {
  const {
    unitStatusOverrides,
    openRegister,
    openContact,
    openLightbox,
    setSaleelTheme,
  } = useAppState();

  React.useEffect(() => {
    setSaleelTheme(true);
    return () => {
      setSaleelTheme(false);
    };
  }, [setSaleelTheme]);

  const [activeSection, setActiveSection] = React.useState<string>("p-avail");

  React.useEffect(() => {
    const sectionIds = SALEEL_SUBNAV_SECTIONS.map((s) => s.id);
    const offset = 170;

    const updateActiveSection = () => {
      const scrollBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (scrollBottom) {
        const lastId = sectionIds[sectionIds.length - 1];
        if (lastId) setActiveSection(lastId);
        return;
      }

      let currentId: string = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          currentId = id;
        }
      }
      setActiveSection(currentId);
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const saleelProject = React.useMemo(
    () =>
      getProjectBySlug("saleel", unitStatusOverrides) ??
      getProjects(unitStatusOverrides)[0],
    [unitStatusOverrides],
  );

  const saleelUnits = React.useMemo(
    () => getUnitsByProject("saleel", unitStatusOverrides),
    [unitStatusOverrides],
  );

  const stats = React.useMemo(
    () => getProjectStats("saleel", unitStatusOverrides),
    [unitStatusOverrides],
  );

  const unitSummary = React.useMemo(() => {
    const availUnits = saleelUnits.filter((u) => u.status === "available");
    const beds = saleelUnits.map((u) => u.beds);
    const areas = saleelUnits.map((u) => u.area);
    return {
      minPrice:
        availUnits.length > 0
          ? Math.min(...availUnits.map((u) => u.price))
          : null,
      minBeds: beds.length > 0 ? Math.min(...beds) : 2,
      maxBeds: beds.length > 0 ? Math.max(...beds) : 4,
      minArea: areas.length > 0 ? Math.min(...areas) : 83,
      maxArea: areas.length > 0 ? Math.max(...areas) : 172,
    };
  }, [saleelUnits]);

  const scrollToSection = React.useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      setActiveSection(id);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div
      data-theme="saleel"
      className="min-h-screen bg-white text-ink"
    >
      <SaleelHeroAndSubnav
        project={saleelProject}
        stats={stats}
        unitSummary={unitSummary}
        activeSection={activeSection}
        onScrollToSection={scrollToSection}
        onOpenRegister={openRegister}
      />

      <SaleelOverviewAndMedia
        project={saleelProject}
        stats={stats}
        onScrollToSection={scrollToSection}
        onOpenRegister={openRegister}
        onOpenLightbox={openLightbox}
      />

      <SaleelUnitsAndFloorPlan
        units={saleelUnits}
        onScrollToSection={scrollToSection}
      />

      <SaleelRegisterAndCta
        onScrollToSection={scrollToSection}
        onOpenRegister={openRegister}
        onOpenContact={openContact}
      />
    </div>
  );
}
