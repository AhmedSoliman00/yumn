import {
  DISTRICTS,
  KEY_LOCATIONS,
  PARTNERS,
  PROJECTS,
  SALEEL_AMENITIES,
  SALEEL_DISTANCES,
  SALEEL_GALLERY,
  SALEEL_ROOMS,
} from "./projects";
import { UNITS } from "./units";
import type {
  Amenity,
  DistrictId,
  DistrictInfo,
  GalleryItem,
  KeyLocation,
  Partner,
  ProjectComputed,
  ProjectStats,
  ProjectStatus,
  RoomDimension,
  SaleelDistance,
  Unit,
  UnitStatus,
  UnitStatusOverrides,
} from "./types";
import {
  AREA_BOUNDS,
  PRICE_BOUNDS,
  type BedFilter,
  type ListingFilterParams,
} from "../schemas/filters";

const UNIT_STATUS_RANK: Record<UnitStatus, number> = {
  available: 0,
  reserved: 1,
  sold: 2,
};

const PROJECT_STATUS_RANK: Record<ProjectStatus, number> = {
  selling: 0,
  soon: 1,
  soldout: 2,
  delivered: 3,
};

function matchesBedFilter(beds: number, filterBeds: BedFilter): boolean {
  if (filterBeds === "any") return true;
  if (filterBeds === "4") return beds >= 4;
  return beds === Number(filterBeds);
}

function isPriceFilterActive(pmin: number, pmax: number): boolean {
  return pmin > PRICE_BOUNDS.min || pmax < PRICE_BOUNDS.max;
}

function getProjectSearchText(project: {
  ar: string;
  en: string;
  code: string;
  d: keyof typeof DISTRICTS;
}): string {
  const district = DISTRICTS[project.d];
  return `${project.ar} ${project.en} ${project.code} ${district.ar} ${district.en}`.toLowerCase();
}

export function getDistricts(): Record<DistrictId, DistrictInfo> {
  return DISTRICTS;
}

export function getKeyLocations(): KeyLocation[] {
  return KEY_LOCATIONS;
}

export function getSaleelDistances(): SaleelDistance[] {
  return SALEEL_DISTANCES;
}

export function getPartners(): Partner[] {
  return PARTNERS;
}

export function getSaleelGallery(): GalleryItem[] {
  return SALEEL_GALLERY;
}

export function getSaleelAmenities(): Amenity[] {
  return SALEEL_AMENITIES;
}

export function getSaleelRooms(): RoomDimension[] {
  return SALEEL_ROOMS;
}

export function getUnits(overrides?: UnitStatusOverrides): Unit[] {
  if (!overrides || Object.keys(overrides).length === 0) {
    return UNITS;
  }
  return UNITS.map((unit) => {
    const override = overrides[unit.id];
    return override ? { ...unit, status: override } : unit;
  });
}

export function getUnitById(
  id: string,
  overrides?: UnitStatusOverrides,
): Unit | undefined {
  const unit = UNITS.find((u) => u.id === id);
  if (!unit) return undefined;
  const override = overrides?.[unit.id];
  return override ? { ...unit, status: override } : unit;
}

export function getUnitsByProject(
  projectId: string,
  overrides?: UnitStatusOverrides,
): Unit[] {
  return getUnits(overrides).filter((unit) => unit.p === projectId);
}

export function getProjects(
  overrides?: UnitStatusOverrides,
): ProjectComputed[] {
  const allUnits = getUnits(overrides);
  return PROJECTS.map((project) => {
    const projectUnits = allUnits.filter((u) => u.p === project.id);
    const avail = projectUnits.filter((u) => u.status === "available").length;
    const from =
      projectUnits.length > 0
        ? Math.min(...projectUnits.map((u) => u.price))
        : null;
    return {
      ...project,
      avail,
      from,
    };
  });
}

export function getProjectBySlug(
  slug: string,
  overrides?: UnitStatusOverrides,
): ProjectComputed | undefined {
  const projects = getProjects(overrides);
  return projects.find((p) => p.slug === slug || p.id === slug);
}

export function getProjectStats(
  projectId: string,
  overrides?: UnitStatusOverrides,
): ProjectStats {
  const units = getUnitsByProject(projectId, overrides);
  let avail = 0;
  let reserved = 0;
  let sold = 0;

  for (const unit of units) {
    if (unit.status === "available") avail += 1;
    else if (unit.status === "reserved") reserved += 1;
    else sold += 1;
  }

  const total = units.length;
  return {
    total,
    avail,
    reserved,
    sold,
    pct: total ? Math.round((avail / total) * 100) : 0,
    spct: total ? Math.round(((sold + reserved) / total) * 100) : 0,
  };
}

export function getSimilarUnits(
  unit: Unit,
  limit = 3,
  overrides?: UnitStatusOverrides,
): Unit[] {
  return getUnits(overrides)
    .filter(
      (candidate) =>
        candidate.p === unit.p &&
        candidate.id !== unit.id &&
        candidate.status === "available",
    )
    .sort(
      (a, b) =>
        Math.abs(a.price - unit.price) - Math.abs(b.price - unit.price),
    )
    .slice(0, limit);
}

export function filterProjects(
  filters: ListingFilterParams,
  overrides?: UnitStatusOverrides,
): ProjectComputed[] {
  const projects = getProjects(overrides);
  const allUnits = getUnits(overrides);
  const query = filters.q.trim().toLowerCase();
  const priceActive = isPriceFilterActive(filters.pmin, filters.pmax);

  const filtered = projects.filter((project) => {
    const projectUnits = allUnits.filter((u) => u.p === project.id);

    if (filters.cat !== "all" && project.cat !== filters.cat) return false;
    if (
      filters.purpose !== "all" &&
      project.purpose !== filters.purpose &&
      !projectUnits.some((u) => u.purpose === filters.purpose)
    ) {
      return false;
    }
    if (filters.city !== "all" && project.city !== filters.city) return false;
    if (filters.dist !== "all" && project.d !== filters.dist) return false;
    if (filters.ptype !== "all" && project.ptype !== filters.ptype) return false;
    if (filters.deliv !== "all" && project.deliv !== filters.deliv) return false;
    if (filters.status !== "all" && project.st !== filters.status) return false;
    if (
      filters.beds !== "any" &&
      !projectUnits.some((u) => matchesBedFilter(u.beds, filters.beds))
    ) {
      return false;
    }
    if (
      priceActive &&
      !(
        project.from !== null &&
        project.from >= filters.pmin &&
        project.from <= filters.pmax
      )
    ) {
      return false;
    }
    if (filters.hasAvail && project.avail === 0) return false;
    if (query && !getProjectSearchText(project).includes(query)) return false;

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "low":
        return (a.from ?? 9e9) - (b.from ?? 9e9);
      case "high":
        return (b.from ?? 0) - (a.from ?? 0);
      case "avail":
        return b.avail - a.avail;
      case "new":
        return b.year - a.year;
      default:
        return PROJECT_STATUS_RANK[a.st] - PROJECT_STATUS_RANK[b.st];
    }
  });
}

export function filterUnits(
  filters: ListingFilterParams,
  overrides?: UnitStatusOverrides,
): Unit[] {
  const projects = getProjects(overrides);
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const allUnits = getUnits(overrides);
  const query = filters.q.trim().toLowerCase();
  const priceActive = isPriceFilterActive(filters.pmin, filters.pmax);

  const filtered = allUnits.filter((unit) => {
    const project = projectMap.get(unit.p);
    if (!project) return false;

    if (filters.cat !== "all" && project.cat !== filters.cat) return false;
    if (filters.purpose !== "all" && unit.purpose !== filters.purpose) {
      return false;
    }
    if (filters.city !== "all" && project.city !== filters.city) return false;
    if (filters.dist !== "all" && project.d !== filters.dist) return false;
    if (filters.ptype !== "all" && project.ptype !== filters.ptype) return false;
    if (filters.proj !== "all" && unit.p !== filters.proj) return false;
    if (filters.status !== "all" && unit.status !== filters.status) return false;
    if (filters.type !== "all" && unit.type !== filters.type) return false;
    if (!matchesBedFilter(unit.beds, filters.beds)) return false;
    if (
      priceActive &&
      (unit.price < filters.pmin || unit.price > filters.pmax)
    ) {
      return false;
    }
    if (
      (filters.amin > AREA_BOUNDS.min || filters.amax < AREA_BOUNDS.max) &&
      (unit.area < filters.amin || unit.area > filters.amax)
    ) {
      return false;
    }
    if (
      query &&
      !`${getProjectSearchText(project)} ${unit.id.toLowerCase()}`.includes(
        query,
      )
    ) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "low":
        return a.price - b.price;
      case "high":
        return b.price - a.price;
      default:
        return UNIT_STATUS_RANK[a.status] - UNIT_STATUS_RANK[b.status];
    }
  });
}

