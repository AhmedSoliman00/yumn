import type { AssetKey } from "./assets";

export type Locale = "ar" | "en";

export type ProjectCategory =
  | "all"
  | "residential"
  | "commercial"
  | "hospitality"
  | "mixed";

export type ProjectCategoryStrict = Exclude<ProjectCategory, "all">;

export type DistrictId =
  | "taawun"
  | "narjis"
  | "malqa"
  | "izdihar"
  | "qurtubah"
  | "sahafah"
  | "yarmuk";

export type CityId = "riyadh";

export type ProjectStatus = "selling" | "soon" | "soldout" | "delivered";

export type UnitStatus = "available" | "reserved" | "sold";

export type UnitType = "apartment" | "serviced" | "office";

export type ProjectType = "apartment" | "mixed" | "office" | "hospitality";

export type DeliveryStatus = "ready" | "construction" | "offplan";

export type ListingScope = "projects" | "units";

export type ListingPurpose = "sale" | "rent";

export type ListingViewMode = "list" | "grid" | "map";

export type SortOption = "rec" | "low" | "high" | "avail" | "new";

export type FloorIndex = 0 | 1 | 2 | 3;

export type BuildingCode = "A" | "B";

export interface Project {
  id: string;
  slug: string;
  ar: string;
  en: string;
  code: string;
  cat: ProjectCategoryStrict;
  d: DistrictId;
  kar: string;
  ken: string;
  st: ProjectStatus;
  img: AssetKey;
  logo?: AssetKey;
  hasDetailPage: boolean;
  lon: number;
  lat: number;
  ptype: ProjectType;
  deliv: DeliveryStatus;
  purpose: "sale" | "rent";
  prog: number;
  year: number;
  city: CityId;
}

export interface ProjectComputed extends Project {
  avail: number;
  from: number | null;
}

export interface Unit {
  id: string;
  p: string;
  type: UnitType;
  beds: number;
  baths: number;
  area: number;
  price: number;
  status: UnitStatus;
  floor: FloorIndex;
  model: string;
  bld: BuildingCode;
  purpose: "sale" | "rent";
  img: AssetKey;
  ph: AssetKey;
}

export interface DistrictInfo {
  id: DistrictId;
  ar: string;
  en: string;
  x: number;
  y: number;
}

export interface KeyLocation {
  lon: number;
  lat: number;
  minutes: number;
  ar: string;
  en: string;
}

export interface SaleelDistance {
  ar: string;
  en: string;
  minutes: number;
}

export interface RoomDimension {
  index: number;
  ar: string;
  en: string;
  dimensions: string;
}

export interface Partner {
  id: string;
  img: AssetKey;
  ar: string;
  en: string;
}

export type AmenityIcon =
  | "leaf"
  | "sun"
  | "shield"
  | "key"
  | "users"
  | "spark";

export interface Amenity {
  id: string;
  icon: AmenityIcon;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
}

export interface GalleryItem {
  img: AssetKey;
  ar: string;
  en: string;
}

export interface ProjectStats {
  total: number;
  avail: number;
  reserved: number;
  sold: number;
  pct: number;
  spct: number;
}

export interface BookingRecord {
  id: string;
  ref: string;
}

export interface DemoUser {
  mobile: string;
}

export type UnitStatusOverrides = Record<string, UnitStatus>;

