"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  List,
  MapPin,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  CurrencyDisplay,
  SarSymbol,
} from "@/components/shared/CurrencyDisplay";
import { EmptyState } from "@/components/shared/EmptyState";
import { PropertyCard } from "@/components/shared/PropertyCard";
import type { MapPinItem } from "@/components/shared/RiyadhVectorMap";
import { UnitCard } from "@/components/shared/UnitCard";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import { DISTRICTS } from "@/lib/data/projects";
import {
  filterProjects,
  filterUnits,
  getProjects,
  getUnits,
} from "@/lib/data/repository";
import type {
  DeliveryStatus,
  DistrictId,
  ListingScope,
  ListingViewMode,
  ProjectCategory,
  ProjectComputed,
  ProjectStatus,
  ProjectType,
  SortOption,
  Unit,
  UnitStatus,
  UnitType,
} from "@/lib/data/types";
import { normalizeArabicDigits } from "@/lib/schemas/common";
import {
  AREA_FILTERS,
  BED_FILTERS,
  DEFAULT_LISTING_FILTERS,
  PRICE_BOUNDS,
  parseListingFilters,
  serializeListingFilters,
  type AreaFilter,
  type BedFilter,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { cn, formatNumber, localized, shortMoney } from "@/lib/utils";

const RiyadhVectorMap = dynamic(
  () =>
    import("@/components/shared/RiyadhVectorMap").then(
      (mod) => mod.RiyadhVectorMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[620px] w-full animate-pulse rounded-[var(--r)] border border-line bg-sand" />
    ),
  },
);

const CATEGORIES: readonly ProjectCategory[] = [
  "all",
  "residential",
  "commercial",
  "hospitality",
  "mixed",
];

const BANNER_ASSETS: Record<ProjectCategory, AssetKey> = {
  all: "ext_wide",
  residential: "living",
  commercial: "ext_dusk",
  hospitality: "roof2",
  mixed: "gym",
};

const PROJECT_TYPES: readonly ProjectType[] = [
  "apartment",
  "mixed",
  "office",
  "hospitality",
];

const UNIT_TYPES: readonly UnitType[] = ["apartment", "serviced", "office"];

const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "selling",
  "soon",
  "soldout",
  "delivered",
];

const UNIT_STATUSES: readonly UnitStatus[] = ["available", "reserved", "sold"];

const DELIVERY_STATUSES: readonly DeliveryStatus[] = [
  "ready",
  "construction",
  "offplan",
];

const WHATSAPP_URL = "https://wa.me/966506093838";

interface ActiveChip {
  key: string;
  label: React.ReactNode;
}

function snapAndClampPrice(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  const snapped = Math.round(value / PRICE_BOUNDS.step) * PRICE_BOUNDS.step;
  return Math.max(PRICE_BOUNDS.min, Math.min(PRICE_BOUNDS.max, snapped));
}

export interface ListingExplorerProps {
  scope: ListingScope;
  initialFilters: ListingFilterParams;
}

export function ListingExplorer({
  scope,
  initialFilters,
}: ListingExplorerProps) {
  const locale = useLocale();
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { unitStatusOverrides, openRegister } = useAppState();

  const searchParamsString = searchParams.toString();

  const urlFilters = React.useMemo(() => {
    if (!searchParamsString) {
      return { ...initialFilters, scope };
    }
    const raw: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      if (!(key in raw)) {
        raw[key] = value;
      }
    });
    return parseListingFilters(raw, scope);
  }, [searchParams, searchParamsString, initialFilters, scope]);

  // Optimistic local state for slider drag & debounced search input
  const [dragPrice, setDragPrice] = React.useState<[number, number] | null>(
    null,
  );
  const [searchInput, setSearchInput] = React.useState(urlFilters.q);
  const [prevUrlQ, setPrevUrlQ] = React.useState(urlFilters.q);
  if (urlFilters.q !== prevUrlQ) {
    setPrevUrlQ(urlFilters.q);
    setSearchInput(urlFilters.q);
  }

  const [editingPrice, setEditingPrice] = React.useState<{
    field: "min" | "max";
    text: string;
  } | null>(null);

  const searchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const minInputRef = React.useRef<HTMLInputElement>(null);
  const maxInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const filters: ListingFilterParams = React.useMemo(
    () => ({
      ...urlFilters,
      pmin: dragPrice ? dragPrice[0] : urlFilters.pmin,
      pmax: dragPrice ? dragPrice[1] : urlFilters.pmax,
    }),
    [urlFilters, dragPrice],
  );

  const commitFilters = React.useCallback(
    (patch: Partial<ListingFilterParams>) => {
      const next: ListingFilterParams = {
        ...urlFilters,
        ...patch,
        scope,
      };
      const qs = serializeListingFilters(next, scope).toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      router.replace(target, { scroll: false });
    },
    [urlFilters, scope, pathname, router],
  );

  const handleResetAll = React.useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setDragPrice(null);
    setEditingPrice(null);
    setSearchInput("");
    const resetFilters: ListingFilterParams = {
      ...DEFAULT_LISTING_FILTERS,
      scope,
      view: urlFilters.view,
      sort: urlFilters.sort,
    };
    const qs = serializeListingFilters(resetFilters, scope).toString();
    const target = qs ? `${pathname}?${qs}` : pathname;
    router.replace(target, { scroll: false });
  }, [scope, urlFilters.view, urlFilters.sort, pathname, router]);

  const handleClearSearch = React.useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput("");
    commitFilters({ q: "" });
  }, [commitFilters]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput(val);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      commitFilters({ q: val });
    }, 220);
  };

  const applyPriceInput = (field: "min" | "max", rawValue: string) => {
    const cleaned = normalizeArabicDigits(rawValue).replace(/[^0-9]/g, "");
    const fallback = field === "min" ? PRICE_BOUNDS.min : PRICE_BOUNDS.max;
    const parsed = cleaned ? Number.parseInt(cleaned, 10) : fallback;
    const snapped = snapAndClampPrice(parsed, fallback);

    let nextMin = filters.pmin;
    let nextMax = filters.pmax;

    if (field === "min") {
      nextMin = Math.min(snapped, nextMax - PRICE_BOUNDS.step);
      nextMin = Math.max(PRICE_BOUNDS.min, nextMin);
    } else {
      nextMax = Math.max(snapped, nextMin + PRICE_BOUNDS.step);
      nextMax = Math.min(PRICE_BOUNDS.max, nextMax);
    }

    setEditingPrice(null);
    setDragPrice(null);
    commitFilters({ pmin: nextMin, pmax: nextMax });
  };

  const isUnits = scope === "units";
  const priceActive =
    filters.pmin > PRICE_BOUNDS.min || filters.pmax < PRICE_BOUNDS.max;

  const allProjects = React.useMemo(
    () => getProjects(unitStatusOverrides),
    [unitStatusOverrides],
  );

  const projectMap = React.useMemo(
    () => new Map(allProjects.map((project) => [project.id, project])),
    [allProjects],
  );

  const projectsWithUnits = React.useMemo(() => {
    const unitProjectIds = new Set(
      getUnits(unitStatusOverrides).map((unit) => unit.p),
    );
    return allProjects.filter((project) => unitProjectIds.has(project.id));
  }, [allProjects, unitStatusOverrides]);

  const filteredProjects = React.useMemo(
    () => (isUnits ? [] : filterProjects(filters, unitStatusOverrides)),
    [isUnits, filters, unitStatusOverrides],
  );

  const filteredUnits = React.useMemo(
    () => (isUnits ? filterUnits(filters, unitStatusOverrides) : []),
    [isUnits, filters, unitStatusOverrides],
  );

  const resultCount = isUnits ? filteredUnits.length : filteredProjects.length;

  const groupedByProject = React.useMemo(() => {
    const map = new Map<string, { projects: ProjectComputed[]; units: Unit[] }>();
    if (isUnits) {
      for (const unit of filteredUnits) {
        const entry = map.get(unit.p) ?? { projects: [], units: [] };
        entry.units.push(unit);
        map.set(unit.p, entry);
      }
    } else {
      for (const project of filteredProjects) {
        const entry = map.get(project.id) ?? { projects: [], units: [] };
        entry.projects.push(project);
        map.set(project.id, entry);
      }
    }
    return map;
  }, [isUnits, filteredUnits, filteredProjects]);

  const selectedProjectId =
    filters.sel && groupedByProject.has(filters.sel) ? filters.sel : null;
  const selectedProject = selectedProjectId
    ? projectMap.get(selectedProjectId) ?? null
    : null;

  const mapPins = React.useMemo<MapPinItem[]>(() => {
    const items: MapPinItem[] = [];
    groupedByProject.forEach((group, pid) => {
      const project = projectMap.get(pid);
      if (!project) return;

      const label = isUnits
        ? t("map.unitsCountLabel", { count: group.units.length })
        : localized(project, locale);

      let subLabel: string | undefined;
      if (isUnits) {
        const minPrice = Math.min(...group.units.map((u) => u.price));
        subLabel = shortMoney(minPrice);
      } else if (project.from !== null && project.st === "selling") {
        subLabel = shortMoney(project.from);
      }

      items.push({
        id: pid,
        lon: project.lon,
        lat: project.lat,
        label,
        subLabel,
        active: selectedProjectId === pid,
        onClick: () =>
          commitFilters({ sel: selectedProjectId === pid ? null : pid }),
      });
    });
    return items;
  }, [
    groupedByProject,
    projectMap,
    isUnits,
    t,
    locale,
    selectedProjectId,
    commitFilters,
  ]);

  const buildScopeHref = React.useCallback(
    (targetScope: ListingScope): string => {
      const basePath = targetScope === "projects" ? "/projects" : "/units";
      if (targetScope === scope) {
        const qs = serializeListingFilters(filters, scope).toString();
        return qs ? `${basePath}?${qs}` : basePath;
      }
      const nextSort: SortOption =
        targetScope === "units" &&
        (filters.sort === "avail" || filters.sort === "new")
          ? "rec"
          : filters.sort;
      const shared: ListingFilterParams = {
        ...DEFAULT_LISTING_FILTERS,
        scope: targetScope,
        cat: filters.cat,
        q: filters.q,
        city: filters.city,
        dist: filters.dist,
        beds: filters.beds,
        pmin: filters.pmin,
        pmax: filters.pmax,
        view: filters.view,
        sort: nextSort,
        sel: null,
        status: "all",
      };
      const qs = serializeListingFilters(shared, targetScope).toString();
      return qs ? `${basePath}?${qs}` : basePath;
    },
    [scope, filters],
  );

  const handleRemoveChip = React.useCallback(
    (chipKey: string) => {
      switch (chipKey) {
        case "cat":
          commitFilters({ cat: "all" });
          break;
        case "q":
          handleClearSearch();
          break;
        case "city":
          commitFilters({ city: "all" });
          break;
        case "beds":
          commitFilters({ beds: "any" });
          break;
        case "prange":
          setDragPrice(null);
          commitFilters({ pmin: PRICE_BOUNDS.min, pmax: PRICE_BOUNDS.max });
          break;
        case "ptype":
          commitFilters({ ptype: "all" });
          break;
        case "deliv":
          commitFilters({ deliv: "all" });
          break;
        case "hasAvail":
          commitFilters({ hasAvail: false });
          break;
        case "dist":
          commitFilters({ dist: "all" });
          break;
        case "status":
          commitFilters({ status: "all" });
          break;
        case "type":
          commitFilters({ type: "all" });
          break;
        case "proj":
          commitFilters({ proj: "all" });
          break;
        case "area":
          commitFilters({ area: "any" });
          break;
      }
    },
    [commitFilters, handleClearSearch],
  );

  // Active filter chips
  const activeChips: ActiveChip[] = [];
  if (filters.cat !== "all") {
    activeChips.push({
      key: "cat",
      label: tCommon(`categories.${filters.cat}`),
    });
  }
  if (filters.q.trim()) {
    activeChips.push({
      key: "q",
      label: `“${filters.q.trim()}”`,
    });
  }
  if (filters.city !== "all") {
    activeChips.push({
      key: "city",
      label: tCommon(`cities.${filters.city}`),
    });
  }
  if (filters.beds !== "any") {
    activeChips.push({
      key: "beds",
      label: `${filters.beds === "4" ? "4+" : filters.beds} ${tCommon("units.bed")}`,
    });
  }
  if (priceActive) {
    activeChips.push({
      key: "prange",
      label: (
        <span
          dir="ltr"
          className="inline-flex items-baseline gap-1 whitespace-nowrap [unicode-bidi:isolate]"
        >
          <SarSymbol />
          <span>
            {formatNumber(filters.pmin)} – {formatNumber(filters.pmax)}
          </span>
        </span>
      ),
    });
  }
  if (!isUnits) {
    if (filters.ptype !== "all") {
      activeChips.push({
        key: "ptype",
        label: tCommon(`projectTypes.${filters.ptype}`),
      });
    }
    if (filters.deliv !== "all") {
      activeChips.push({
        key: "deliv",
        label: tCommon(`deliveryStatuses.${filters.deliv}`),
      });
    }
    if (filters.hasAvail) {
      activeChips.push({
        key: "hasAvail",
        label: t("filters.hasAvailableOnly"),
      });
    }
  }
  if (filters.dist !== "all") {
    activeChips.push({
      key: "dist",
      label: tCommon(`districts.${filters.dist}`),
    });
  }
  if (filters.status !== "all") {
    activeChips.push({
      key: "status",
      label: isUnits
        ? tCommon(`unitStatuses.${filters.status}`)
        : tCommon(`projectStatuses.${filters.status}`),
    });
  }
  if (isUnits) {
    if (filters.type !== "all") {
      activeChips.push({
        key: "type",
        label: tCommon(`unitTypes.${filters.type}`),
      });
    }
    if (filters.proj !== "all") {
      const projObj = projectMap.get(filters.proj);
      activeChips.push({
        key: "proj",
        label: projObj ? localized(projObj, locale) : filters.proj,
      });
    }
    if (filters.area !== "any") {
      activeChips.push({
        key: "area",
        label: `≥ ${filters.area} ${tCommon("units.sqm")}`,
      });
    }
  }

  const bannerKey = BANNER_ASSETS[filters.cat];
  const bannerAsset = ASSETS[bannerKey];
  const bannerKicker = t(`banners.${filters.cat}.kicker`);
  const bannerTitle = isUnits
    ? t(`banners.${filters.cat}.unitsTitle`)
    : t(`banners.${filters.cat}.projectsTitle`);
  const bannerDesc = t(`banners.${filters.cat}.description`);

  const sortOptions: SortOption[] = isUnits
    ? ["rec", "low", "high"]
    : ["rec", "low", "high", "avail", "new"];

  const shownMapUnits =
    isUnits && selectedProjectId
      ? groupedByProject.get(selectedProjectId)?.units ?? []
      : filteredUnits;

  const minInputDisplay =
    editingPrice?.field === "min"
      ? editingPrice.text
      : formatNumber(filters.pmin);
  const maxInputDisplay =
    editingPrice?.field === "max"
      ? editingPrice.text
      : formatNumber(filters.pmax);

  return (
    <main className="bg-white">
      {/* Dynamic Hero Banner */}
      <section className="relative flex min-h-[clamp(420px,62vh,640px)] items-end overflow-hidden bg-[#111] text-white">
        <div className="absolute inset-0">
          <Image
            key={bannerKey}
            src={bannerAsset.src}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover animate-kb-fast"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0.1)_40%,rgba(0,0,0,0.72)_100%)]"
        />
        <div className="wrap relative z-10 w-full py-14 md:py-16">
          <div className="flex max-w-[760px] flex-col gap-3.5 text-start">
            <div className="kicker !text-white opacity-85">{bannerKicker}</div>
            <h1 className="text-[clamp(38px,5.6vw,72px)] font-medium leading-[1.15]">
              {bannerTitle}
            </h1>
            <p className="max-w-[54ch] text-lg text-white/88">{bannerDesc}</p>
          </div>
        </div>
      </section>

      {/* Main Listings Block */}
      <section className="pt-7 pb-[88px]">
        <div className="wrap flex flex-col gap-[18px]">
          {/* Scope Toggle & Category Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3.5">
            <div
              role="group"
              aria-label={t("scope.ariaLabel")}
              className="inline-flex overflow-hidden rounded-[var(--r)] border border-ink"
            >
              <Link
                href={buildScopeHref("projects")}
                aria-current={!isUnits ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[46px] items-center justify-center px-6 text-sm font-medium transition-colors",
                  !isUnits
                    ? "bg-ink text-white"
                    : "bg-white text-ink hover:bg-sand",
                )}
              >
                {t("scope.projects")}
              </Link>
              <Link
                href={buildScopeHref("units")}
                aria-current={isUnits ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[46px] items-center justify-center border-s border-ink px-6 text-sm font-medium transition-colors",
                  isUnits
                    ? "bg-ink text-white"
                    : "bg-white text-ink hover:bg-sand",
                )}
              >
                {t("scope.units")}
              </Link>
            </div>

            <div
              role="group"
              aria-label={t("categoriesAria")}
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const active = filters.cat === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => commitFilters({ cat: category })}
                    className={cn(
                      "min-h-[44px] rounded-[24px] border px-[18px] text-sm transition-all duration-200 cursor-pointer",
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-white text-ink hover:-translate-y-px hover:border-accent hover:text-accent-d",
                    )}
                  >
                    {tCommon(`categories.${category}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full Filter Panel */}
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3.5 rounded-[var(--r)] border border-line bg-white p-[18px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            {/* Search */}
            <div className="flex min-w-0 flex-[2_1_260px] flex-col gap-1.5">
              <Label htmlFor="f-q">{t("filters.search")}</Label>
              <Input
                id="f-q"
                type="search"
                value={searchInput}
                onChange={handleSearchChange}
                placeholder={t("filters.searchPlaceholder")}
              />
            </div>

            {/* City */}
            <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
              <Label htmlFor="f-city">{t("filters.city")}</Label>
              <Select
                value={filters.city}
                onValueChange={(value) =>
                  commitFilters({ city: value as "all" | "riyadh" })
                }
              >
                <SelectTrigger id="f-city">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filters.allCities")}</SelectItem>
                  <SelectItem value="riyadh">
                    {tCommon("cities.riyadh")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* District */}
            <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
              <Label htmlFor="f-dist">{t("filters.district")}</Label>
              <Select
                value={filters.dist}
                onValueChange={(value) =>
                  commitFilters({ dist: value as "all" | DistrictId })
                }
              >
                <SelectTrigger id="f-dist">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("filters.allDistricts")}
                  </SelectItem>
                  {Object.values(DISTRICTS).map((district) => (
                    <SelectItem key={district.id} value={district.id}>
                      {localized(district, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Project (Units mode) */}
            {isUnits && (
              <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
                <Label htmlFor="f-proj">{t("filters.project")}</Label>
                <Select
                  value={filters.proj}
                  onValueChange={(value) => commitFilters({ proj: value })}
                >
                  <SelectTrigger id="f-proj">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t("filters.allProjects")}
                    </SelectItem>
                    {projectsWithUnits.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {localized(project, locale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Project Type (Projects mode) */}
            {!isUnits && (
              <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
                <Label htmlFor="f-ptype">{t("filters.projectType")}</Label>
                <Select
                  value={filters.ptype}
                  onValueChange={(value) =>
                    commitFilters({ ptype: value as "all" | ProjectType })
                  }
                >
                  <SelectTrigger id="f-ptype">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("filters.allTypes")}</SelectItem>
                    {PROJECT_TYPES.map((ptype) => (
                      <SelectItem key={ptype} value={ptype}>
                        {tCommon(`projectTypes.${ptype}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Unit Type (Units mode) */}
            {isUnits && (
              <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
                <Label htmlFor="f-type">{t("filters.unitType")}</Label>
                <Select
                  value={filters.type}
                  onValueChange={(value) =>
                    commitFilters({ type: value as "all" | UnitType })
                  }
                >
                  <SelectTrigger id="f-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t("filters.allUnitTypes")}
                    </SelectItem>
                    {UNIT_TYPES.map((utype) => (
                      <SelectItem key={utype} value={utype}>
                        {tCommon(`unitTypes.${utype}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Status */}
            <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
              <Label htmlFor="f-status">{t("filters.status")}</Label>
              <Select
                value={filters.status}
                onValueChange={(value) => commitFilters({ status: value })}
              >
                <SelectTrigger id="f-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filters.anyStatus")}</SelectItem>
                  {(isUnits ? UNIT_STATUSES : PROJECT_STATUSES).map(
                    (statusKey) => (
                      <SelectItem key={statusKey} value={statusKey}>
                        {isUnits
                          ? tCommon(`unitStatuses.${statusKey}`)
                          : tCommon(`projectStatuses.${statusKey}`)}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Delivery (Projects mode) */}
            {!isUnits && (
              <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
                <Label htmlFor="f-deliv">{t("filters.delivery")}</Label>
                <Select
                  value={filters.deliv}
                  onValueChange={(value) =>
                    commitFilters({ deliv: value as "all" | DeliveryStatus })
                  }
                >
                  <SelectTrigger id="f-deliv">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t("filters.anyDelivery")}
                    </SelectItem>
                    {DELIVERY_STATUSES.map((delivKey) => (
                      <SelectItem key={delivKey} value={delivKey}>
                        {tCommon(`deliveryStatuses.${delivKey}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Bedrooms */}
            <div className="flex flex-none flex-col gap-1.5">
              <span className="text-xs font-medium text-mute">
                {t("filters.bedrooms")}
              </span>
              <div
                role="group"
                aria-label={t("filters.bedrooms")}
                className="flex gap-1.5"
              >
                {BED_FILTERS.map((bed) => {
                  const active = filters.beds === bed;
                  const label =
                    bed === "any"
                      ? t("filters.anyBedrooms")
                      : bed === "4"
                        ? "4+"
                        : bed;
                  return (
                    <button
                      key={bed}
                      type="button"
                      aria-pressed={active}
                      onClick={() => commitFilters({ beds: bed as BedFilter })}
                      className={cn(
                        "min-h-[48px] min-w-[46px] flex-1 rounded-[var(--r)] border px-2.5 text-sm transition-colors cursor-pointer",
                        active
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink hover:border-accent",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Range */}
            <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="f-pmin" className="inline-flex items-center gap-1.5">
                  <span>
                    {isUnits
                      ? t("filters.priceRangeUnits")
                      : t("filters.priceRangeProjects")}
                  </span>
                  <SarSymbol label={tCommon("units.currencyName")} />
                </Label>
                {!priceActive && (
                  <span className="text-xs font-medium text-ink">
                    {t("filters.anyPrice")}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                <Input
                  ref={minInputRef}
                  id="f-pmin"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  aria-label={t("filters.minPriceAria")}
                  value={minInputDisplay}
                  onFocus={(e) => {
                    const target = e.currentTarget;
                    setEditingPrice({
                      field: "min",
                      text: String(filters.pmin),
                    });
                    requestAnimationFrame(() => target.select());
                  }}
                  onChange={(e) =>
                    setEditingPrice({ field: "min", text: e.target.value })
                  }
                  onBlur={() => {
                    if (editingPrice?.field === "min") {
                      applyPriceInput("min", editingPrice.text);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyPriceInput(
                        "min",
                        editingPrice?.field === "min"
                          ? editingPrice.text
                          : String(filters.pmin),
                      );
                      minInputRef.current?.blur();
                    }
                  }}
                  className="flex-1 px-2 text-center tabular-nums sm:w-[118px] sm:flex-none"
                />
                <div className="order-first basis-full sm:order-none sm:min-w-[120px] sm:flex-1 sm:basis-auto">
                  <Slider
                    min={PRICE_BOUNDS.min}
                    max={PRICE_BOUNDS.max}
                    step={PRICE_BOUNDS.step}
                    minStepsBetweenThumbs={1}
                    value={[filters.pmin, filters.pmax]}
                    onValueChange={([lo, hi]) => setDragPrice([lo, hi])}
                    onValueCommit={([lo, hi]) => {
                      setDragPrice(null);
                      commitFilters({ pmin: lo, pmax: hi });
                    }}
                    aria-label={
                      isUnits
                        ? t("filters.priceRangeUnits")
                        : t("filters.priceRangeProjects")
                    }
                  />
                </div>
                <Input
                  ref={maxInputRef}
                  id="f-pmax"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  aria-label={t("filters.maxPriceAria")}
                  value={maxInputDisplay}
                  onFocus={(e) => {
                    const target = e.currentTarget;
                    setEditingPrice({
                      field: "max",
                      text: String(filters.pmax),
                    });
                    requestAnimationFrame(() => target.select());
                  }}
                  onChange={(e) =>
                    setEditingPrice({ field: "max", text: e.target.value })
                  }
                  onBlur={() => {
                    if (editingPrice?.field === "max") {
                      applyPriceInput("max", editingPrice.text);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyPriceInput(
                        "max",
                        editingPrice?.field === "max"
                          ? editingPrice.text
                          : String(filters.pmax),
                      );
                      maxInputRef.current?.blur();
                    }
                  }}
                  className="flex-1 px-2 text-center tabular-nums sm:w-[118px] sm:flex-none"
                />
              </div>
            </div>

            {/* Min Area (Units mode) */}
            {isUnits && (
              <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5">
                <Label htmlFor="f-area">{t("filters.minArea")}</Label>
                <Select
                  value={filters.area}
                  onValueChange={(value) =>
                    commitFilters({ area: value as AreaFilter })
                  }
                >
                  <SelectTrigger id="f-area">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AREA_FILTERS.map((areaVal) => (
                      <SelectItem key={areaVal} value={areaVal}>
                        {areaVal === "any"
                          ? t("filters.anyArea")
                          : `≥ ${areaVal} ${tCommon("units.sqm")}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* With available units only (Projects mode) */}
            {!isUnits && (
              <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap text-sm text-ink">
                <Checkbox
                  id="f-avail"
                  checked={filters.hasAvail}
                  onCheckedChange={(checked) =>
                    commitFilters({ hasAvail: Boolean(checked) })
                  }
                />
                <span>{t("filters.hasAvailableOnly")}</span>
              </label>
            )}

            {/* Reset All */}
            <Button
              type="button"
              variant="link"
              onClick={handleResetAll}
              className="min-h-[44px] text-ink2 hover:text-accent-d"
            >
              {t("filters.resetAll")}
            </Button>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-mute">
                {t("chips.activeFilters")}
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => handleRemoveChip(chip.key)}
                  className="inline-flex min-h-[36px] items-center gap-2 rounded-[20px] border border-ink bg-white px-3 text-[13px] text-ink transition-colors animate-pop hover:bg-ink hover:text-white cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="size-3.5 shrink-0" aria-hidden="true" />
                </button>
              ))}
              <Button
                type="button"
                variant="link"
                onClick={handleResetAll}
                className="min-h-[44px] text-ink2 hover:text-accent-d"
              >
                {t("filters.resetAll")}
              </Button>
            </div>
          )}

          {/* Toolbar */}
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line py-[18px]">
            <h2 aria-live="polite" className="text-[22px] font-medium text-ink">
              {resultCount}{" "}
              {isUnits
                ? resultCount === 1
                  ? t("results.unitSingular")
                  : t("results.unitPlural")
                : resultCount === 1
                  ? t("results.projectSingular")
                  : t("results.projectPlural")}
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-[13px] text-ink2">
                <Label htmlFor="f-sort" className="text-[13px] text-ink2">
                  {t("results.sortLabel")}
                </Label>
                <Select
                  value={filters.sort}
                  onValueChange={(value) =>
                    commitFilters({ sort: value as SortOption })
                  }
                >
                  <SelectTrigger id="f-sort" className="w-auto min-w-[170px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {t(`results.sortOptions.${opt}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div
                role="group"
                aria-label={t("results.viewAria")}
                className="inline-flex gap-1.5"
              >
                {(
                  [
                    {
                      mode: "list" as const,
                      label: t("results.viewList"),
                      icon: <List className="size-[18px]" aria-hidden="true" />,
                    },
                    {
                      mode: "grid" as const,
                      label: t("results.viewGrid"),
                      icon: (
                        <LayoutGrid
                          className="size-[18px]"
                          aria-hidden="true"
                        />
                      ),
                    },
                    {
                      mode: "map" as const,
                      label: t("results.viewMap"),
                      icon: (
                        <MapPin className="size-[18px]" aria-hidden="true" />
                      ),
                    },
                  ] satisfies {
                    mode: ListingViewMode;
                    label: string;
                    icon: React.ReactNode;
                  }[]
                ).map((item) => {
                  const active = filters.view === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => commitFilters({ view: item.mode })}
                      className={cn(
                        "inline-flex h-12 items-center justify-center gap-2 rounded-[var(--r)] border px-4 text-sm font-medium transition-all duration-200 cursor-pointer",
                        active
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink hover:-translate-y-0.5 hover:border-ink",
                      )}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Area */}
          {resultCount === 0 ? (
            <EmptyState
              title={t("results.emptyTitle")}
              description={t("results.emptyDesc")}
              actions={
                <>
                  <Button onClick={handleResetAll}>
                    {t("results.resetFilters")}
                  </Button>
                  <Button variant="ghost" onClick={() => openRegister()}>
                    {t("results.registerInterest")}
                  </Button>
                </>
              }
            />
          ) : filters.view === "map" ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(300px,380px)_1fr]">
              {/* Side List */}
              <div className="flex max-h-[620px] flex-col gap-2.5 overflow-auto pe-1">
                {isUnits && selectedProjectId && (
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => commitFilters({ sel: null })}
                    className="self-start text-ink2 hover:text-accent-d"
                  >
                    <ArrowLeft className="size-4 rtl:rotate-180" />
                    <span>{t("map.allProjectsOnMap")}</span>
                  </Button>
                )}

                {isUnits
                  ? shownMapUnits.map((unit) => {
                      const project = projectMap.get(unit.p);
                      const effectiveStatus =
                        unitStatusOverrides[unit.id] ?? unit.status;
                      const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
                      const projectName = project
                        ? localized(project, locale)
                        : unit.p;
                      const districtName = project
                        ? tCommon(`districts.${project.d}`)
                        : "";
                      const isPlan = unit.img === "plan";

                      return (
                        <Link
                          key={unit.id}
                          href={`/units/${unit.id}`}
                          className="flex items-center gap-3 rounded-[var(--r)] border border-line bg-white p-2.5 text-start transition-all hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                        >
                          <div
                            className={cn(
                              "relative h-16 w-[84px] shrink-0 overflow-hidden rounded-[3px]",
                              isPlan ? "bg-white" : "bg-stone",
                            )}
                          >
                            <Image
                              src={ASSETS[unit.img].src}
                              alt={unitName}
                              fill
                              sizes="84px"
                              className={
                                isPlan ? "object-contain p-1" : "object-cover"
                              }
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <b className="block truncate text-sm font-medium text-ink">
                              {unitName}
                            </b>
                            <small className="block truncate text-xs text-mute">
                              {projectName}
                              {districtName ? ` · ${districtName}` : ""}
                            </small>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-mute">
                              <CurrencyDisplay
                                amount={unit.price}
                                className="font-medium text-ink"
                              />
                              <span>·</span>
                              <span>
                                {tCommon(`unitStatuses.${effectiveStatus}`)}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  : filteredProjects.map((project) => {
                      const projectName = localized(project, locale);
                      const districtName = tCommon(`districts.${project.d}`);
                      const cityName = tCommon(`cities.${project.city}`);
                      const active = selectedProjectId === project.id;

                      return (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() =>
                            commitFilters({
                              sel: active ? null : project.id,
                            })
                          }
                          aria-pressed={active}
                          className={cn(
                            "flex items-center gap-3 rounded-[var(--r)] border p-2.5 text-start transition-all cursor-pointer",
                            active
                              ? "border-ink bg-sand shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                              : "border-line bg-white hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]",
                          )}
                        >
                          <div className="relative h-16 w-[84px] shrink-0 overflow-hidden rounded-[3px] bg-stone">
                            <Image
                              src={ASSETS[project.img].src}
                              alt={projectName}
                              fill
                              sizes="84px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <b className="block truncate text-sm font-medium text-ink">
                              {projectName}
                            </b>
                            <small className="block truncate text-xs text-mute">
                              {locale === "ar"
                                ? `${districtName}، ${cityName}`
                                : `${districtName}, ${cityName}`}
                            </small>
                            <small className="mt-0.5 block text-xs text-mute">
                              {tCommon(`projectStatuses.${project.st}`)}
                            </small>
                          </div>
                        </button>
                      );
                    })}
              </div>

              {/* Vector Map + Selected Project Preview Card */}
              <div className="relative">
                <RiyadhVectorMap
                  theme="light"
                  pins={mapPins}
                  hint={t("map.hint")}
                  className="h-[620px] w-full"
                />

                {!isUnits && selectedProject && (
                  <div className="absolute start-3 top-3 z-10 w-[250px] overflow-hidden rounded-[var(--r)] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop rtl:start-16">
                    <div className="relative h-[120px] w-full overflow-hidden bg-stone">
                      <Image
                        src={ASSETS[selectedProject.img].src}
                        alt={localized(selectedProject, locale)}
                        fill
                        sizes="250px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => commitFilters({ sel: null })}
                        aria-label={tCommon("aria.close")}
                        className="absolute end-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-ink hover:text-white cursor-pointer"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex flex-col gap-1.5 p-3 text-start">
                      <b className="text-sm font-medium text-ink">
                        {localized(selectedProject, locale)}
                      </b>
                      <div className="flex items-center gap-1.5 text-xs text-mute">
                        <MapPin className="size-3.5 shrink-0" />
                        <span>
                          {locale === "ar"
                            ? `${tCommon(`districts.${selectedProject.d}`)}، ${tCommon(`cities.${selectedProject.city}`)}`
                            : `${tCommon(`districts.${selectedProject.d}`)}, ${tCommon(`cities.${selectedProject.city}`)}`}
                        </span>
                      </div>
                      {selectedProject.from !== null &&
                        selectedProject.st !== "delivered" &&
                        selectedProject.st !== "soldout" && (
                          <div className="mt-0.5 flex flex-wrap items-baseline gap-1 text-base font-semibold text-ink">
                            <small className="text-[11px] font-normal text-mute">
                              {t("card.from")}
                            </small>
                            <CurrencyDisplay amount={selectedProject.from} />
                            <small className="text-[11px] font-normal text-mute">
                              {t("card.sample")}
                            </small>
                          </div>
                        )}
                      <div className="pt-1">
                        {selectedProject.hasDetailPage ? (
                          <Button asChild size="sm" className="w-full">
                            <Link href={`/projects/${selectedProject.id}`}>
                              <span>{t("card.discoverProject")}</span>
                              <ArrowRight className="size-4 rtl:rotate-180" />
                            </Link>
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full"
                            onClick={() =>
                              toast(tCommon("toasts.nextStageSoon"))
                            }
                          >
                            {t("card.discoverProject")}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                filters.view === "list"
                  ? "flex flex-col gap-4"
                  : "grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-6",
              )}
            >
              {isUnits
                ? filteredUnits.map((unit, index) => (
                    <UnitCard
                      key={unit.id}
                      unit={unit}
                      variant={filters.view === "list" ? "list" : "grid"}
                      index={index}
                    />
                  ))
                : filteredProjects.map((project, index) => (
                    <PropertyCard
                      key={project.id}
                      project={project}
                      variant={filters.view === "list" ? "list" : "grid"}
                      index={index}
                    />
                  ))}
            </div>
          )}

          {/* Bottom Help Bar */}
          <div className="mt-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5 text-ink2">
            <span>{t("results.helpText")}</span>
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => openRegister("visit")}
              >
                {t("results.bookVisit")}
              </Button>
              <Button asChild variant="ghost" size="sm">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("results.whatsapp")}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
