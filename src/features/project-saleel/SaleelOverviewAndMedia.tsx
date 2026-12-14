"use client";

import type { LightboxItem } from "@/features/app-state/AppStateProvider";
import type { ProjectComputed, ProjectStats } from "@/lib/data/types";
import { SaleelAmenitiesAndTour } from "./SaleelAmenitiesAndTour";
import { SaleelAvailabilityAndAbout } from "./SaleelAvailabilityAndAbout";
import { SaleelGalleryAndMasterplan } from "./SaleelGalleryAndMasterplan";
import { SaleelLocationSection } from "./SaleelLocationSection";

export interface SaleelOverviewAndMediaProps {
  project: ProjectComputed;
  stats: ProjectStats;
  onScrollToSection: (id: string) => void;
  onOpenRegister: (interest?: string, projectId?: string) => void;
  onOpenLightbox: (items: LightboxItem[], index: number, solo?: boolean) => void;
}

/**
 * Composes Saleel overview, location map, gallery, masterplan, amenities, and 360 tour sections.
 */
export function SaleelOverviewAndMedia({
  project,
  stats,
  onScrollToSection,
  onOpenRegister,
  onOpenLightbox,
}: SaleelOverviewAndMediaProps) {
  return (
    <>
      <SaleelAvailabilityAndAbout
        project={project}
        stats={stats}
        onScrollToSection={onScrollToSection}
        onOpenRegister={onOpenRegister}
      />
      <SaleelLocationSection project={project} />
      <SaleelGalleryAndMasterplan onOpenLightbox={onOpenLightbox} />
      <SaleelAmenitiesAndTour onOpenRegister={onOpenRegister} />
    </>
  );
}
