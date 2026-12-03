import { z } from "zod";
import { normalizeArabicDigits } from "./common";
import type {
  DeliveryStatus,
  DistrictId,
  ListingPurpose,
  ListingScope,
  ListingViewMode,
  ProjectCategory,
  ProjectType,
  SortOption,
  UnitType,
} from "../data/types";

export const PRICE_BOUNDS = {
  min: 500000,
  max: 3000000,
  step: 50000,
} as const;

export const AREA_BOUNDS = {
  min: 0,
  max: 400,
  step: 10,
} as const;

export const BED_FILTERS = ["any", "1", "2", "3", "4"] as const;
export type BedFilter = (typeof BED_FILTERS)[number];

export const AREA_FILTERS = ["any", "60", "90", "120", "150"] as const;
export type AreaFilter = "any" | `${number}`;

export interface ListingFilterParams {
  scope: ListingScope;
  purpose: ListingPurpose;
  cat: ProjectCategory;
  q: string;
  city: "all" | "riyadh";
  dist: "all" | DistrictId;
  proj: string;
  ptype: "all" | ProjectType;
  deliv: "all" | DeliveryStatus;
  status: string;
  type: "all" | UnitType;
  beds: BedFilter;
  pmin: number;
  pmax: number;
  amin: number;
  amax: number;
  hasAvail: boolean;
  sort: SortOption;
  view: ListingViewMode;
  sel: string | null;
}

export const DEFAULT_LISTING_FILTERS: ListingFilterParams = {
  scope: "projects",
  purpose: "all",
  cat: "all",
  q: "",
  city: "all",
  dist: "all",
  proj: "all",
  ptype: "all",
  deliv: "all",
  status: "all",
  type: "all",
  beds: "any",
  pmin: PRICE_BOUNDS.min,
  pmax: PRICE_BOUNDS.max,
  amin: AREA_BOUNDS.min,
  amax: AREA_BOUNDS.max,
  hasAvail: false,
  sort: "rec",
  view: "grid",
  sel: null,
};

function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function snapPrice(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  const snapped = Math.round(value / PRICE_BOUNDS.step) * PRICE_BOUNDS.step;
  return Math.max(PRICE_BOUNDS.min, Math.min(PRICE_BOUNDS.max, snapped));
}

function snapArea(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  const snapped = Math.round(value / AREA_BOUNDS.step) * AREA_BOUNDS.step;
  return Math.max(AREA_BOUNDS.min, Math.min(AREA_BOUNDS.max, snapped));
}

function parseNumberParam(fallback: number) {
  return z
    .unknown()
    .transform((val) => {
      if (typeof val === "number") return val;
      if (typeof val === "string" && val.trim() !== "") {
        const cleaned = normalizeArabicDigits(val).replace(/[^0-9]/g, "");
        return cleaned ? Number.parseInt(cleaned, 10) : fallback;
      }
      return fallback;
    })
    .pipe(z.number().finite())
    .catch(fallback);
}

const booleanParamSchema = z
  .unknown()
  .transform((val) => val === true || val === "true" || val === "1")
  .catch(false);

export const listingFilterSchema = z.object({
  scope: z.enum(["projects", "units"]).catch("projects"),
  purpose: z.enum(["all", "sale", "rent"]).catch("all"),
  cat: z
    .enum(["all", "residential", "commercial", "hospitality", "mixed"])
    .catch("all"),
  q: z.string().catch(""),
  city: z.enum(["all", "riyadh"]).catch("all"),
  dist: z
    .enum([
      "all",
      "taawun",
      "narjis",
      "malqa",
      "izdihar",
      "qurtubah",
      "sahafah",
      "yarmuk",
    ])
    .catch("all"),
  proj: z
    .enum(["all", "saleel", "m52", "m48", "m46", "m42", "m32", "mix", "hq", "ret"])
    .catch("all"),
  ptype: z
    .enum(["all", "apartment", "mixed", "office", "hospitality"])
    .catch("all"),
  deliv: z.enum(["all", "ready", "construction", "offplan"]).catch("all"),
  status: z
    .enum([
      "all",
      "selling",
      "soon",
      "soldout",
      "delivered",
      "available",
      "reserved",
      "sold",
    ])
    .catch("all"),
  type: z.enum(["all", "apartment", "serviced", "office"]).catch("all"),
  beds: z.enum(BED_FILTERS).catch("any"),
  pmin: parseNumberParam(PRICE_BOUNDS.min),
  pmax: parseNumberParam(PRICE_BOUNDS.max),
  amin: parseNumberParam(AREA_BOUNDS.min),
  amax: parseNumberParam(AREA_BOUNDS.max),
  hasAvail: booleanParamSchema,
  sort: z.enum(["rec", "low", "high", "avail", "new"]).catch("rec"),
  view: z.enum(["list", "grid", "map"]).catch("grid"),
  sel: z
    .string()
    .nullable()
    .transform((v) => (v && v.trim() ? v : null))
    .catch(null),
});

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseListingFilters(
  rawSearchParams: RawSearchParams = {},
  defaultScope: ListingScope = "projects",
): ListingFilterParams {
  const rawAmin = firstParam(rawSearchParams.amin);
  const legacyArea = firstParam(rawSearchParams.area);
  const input = {
    scope: firstParam(rawSearchParams.scope) ?? defaultScope,
    purpose: firstParam(rawSearchParams.purpose),
    cat: firstParam(rawSearchParams.cat),
    q: firstParam(rawSearchParams.q),
    city: firstParam(rawSearchParams.city),
    dist: firstParam(rawSearchParams.dist),
    proj: firstParam(rawSearchParams.proj),
    ptype: firstParam(rawSearchParams.ptype),
    deliv: firstParam(rawSearchParams.deliv),
    status: firstParam(rawSearchParams.status),
    type: firstParam(rawSearchParams.type),
    beds: firstParam(rawSearchParams.beds),
    pmin: firstParam(rawSearchParams.pmin),
    pmax: firstParam(rawSearchParams.pmax),
    amin: rawAmin ?? (legacyArea && legacyArea !== "any" ? legacyArea : undefined),
    amax: firstParam(rawSearchParams.amax),
    hasAvail: firstParam(rawSearchParams.hasAvail),
    sort: firstParam(rawSearchParams.sort),
    view: firstParam(rawSearchParams.view),
    sel: firstParam(rawSearchParams.sel) ?? null,
  };

  const parsed = listingFilterSchema.parse(input);

  let pmin = snapPrice(parsed.pmin, PRICE_BOUNDS.min);
  const pmax = snapPrice(parsed.pmax, PRICE_BOUNDS.max);
  if (pmin > pmax - PRICE_BOUNDS.step) {
    pmin = Math.max(PRICE_BOUNDS.min, pmax - PRICE_BOUNDS.step);
  }

  let amin = snapArea(parsed.amin, AREA_BOUNDS.min);
  const amax = snapArea(parsed.amax, AREA_BOUNDS.max);
  if (amin > amax - AREA_BOUNDS.step) {
    amin = Math.max(AREA_BOUNDS.min, amax - AREA_BOUNDS.step);
  }

  // Normalize scope-specific status and sort just like the prototype
  const isUnits = parsed.scope === "units";
  const unitStatuses = new Set(["all", "available", "reserved", "sold"]);
  const projectStatuses = new Set([
    "all",
    "selling",
    "soon",
    "soldout",
    "delivered",
  ]);
  const status = isUnits
    ? unitStatuses.has(parsed.status)
      ? parsed.status
      : "all"
    : projectStatuses.has(parsed.status)
      ? parsed.status
      : "all";

  const sort: SortOption =
    isUnits && (parsed.sort === "avail" || parsed.sort === "new")
      ? "rec"
      : parsed.sort;

  return {
    ...parsed,
    pmin,
    pmax,
    amin,
    amax,
    status,
    sort,
  };
}

export function serializeListingFilters(
  filters: ListingFilterParams,
  defaultScope: ListingScope = "projects",
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.scope !== defaultScope) params.set("scope", filters.scope);
  if (filters.purpose !== "all") params.set("purpose", filters.purpose);
  if (filters.cat !== "all") params.set("cat", filters.cat);
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.city !== "all") params.set("city", filters.city);
  if (filters.dist !== "all") params.set("dist", filters.dist);
  if (filters.proj !== "all") params.set("proj", filters.proj);
  if (filters.ptype !== "all") params.set("ptype", filters.ptype);
  if (filters.deliv !== "all") params.set("deliv", filters.deliv);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.beds !== "any") params.set("beds", filters.beds);
  if (filters.pmin > PRICE_BOUNDS.min) params.set("pmin", String(filters.pmin));
  if (filters.pmax < PRICE_BOUNDS.max) params.set("pmax", String(filters.pmax));
  if (filters.amin > AREA_BOUNDS.min) params.set("amin", String(filters.amin));
  if (filters.amax < AREA_BOUNDS.max) params.set("amax", String(filters.amax));
  if (filters.hasAvail) params.set("hasAvail", "1");
  if (filters.sort !== "rec") params.set("sort", filters.sort);
  if (filters.view !== "grid") params.set("view", filters.view);
  if (filters.sel) params.set("sel", filters.sel);

  return params;
}
