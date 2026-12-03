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

  const [activeSection, setActiveSection] = React.useState<string>("p-about");

  React.useEffect(() => {
    const sectionIds = SALEEL_SUBNAV_SECTIONS.map((s) => s.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-140px 0px -55% 0px",
        threshold: [0, 0.25],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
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
      className="min-h-screen bg-white text-ink max-md:pb-16"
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
