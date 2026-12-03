"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  ExternalLink,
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
import { SplitPageHero } from "@/components/shared/SplitPageHero";
import { UnitCard } from "@/components/shared/UnitCard";
import { ListingScopeAndCategories } from "./ListingScopeAndCategories";
import { ListingToolbar } from "./ListingToolbar";
import { UnitsFilterPanel } from "./UnitsFilterPanel";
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
  ListingPurpose,
  ListingScope,
  ProjectCategory,
  ProjectComputed,
  ProjectStatus,
  ProjectType,
  SortOption,
  Unit,
} from "@/lib/data/types";
import { normalizeArabicDigits } from "@/lib/schemas/common";
import {
  AREA_BOUNDS,
  BED_FILTERS,
  DEFAULT_LISTING_FILTERS,
  PRICE_BOUNDS,
  parseListingFilters,
  serializeListingFilters,
  type BedFilter,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { cn, formatNumber, localized, shortMoney } from "@/lib/utils";

const LeafletMap = dynamic(
  () =>
    import("@/components/shared/LeafletMap").then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[620px] w-full animate-pulse rounded-[var(--r)] border border-line bg-sand" />
    ),
  },
);

const BANNER_ASSETS: Record<ProjectCategory, AssetKey> = {
  all: "ext_wide",
  residential: "living",
  commercial: "ext_dusk",
  hospitality: "roof2",
  mixed: "gym",
};

function getUnitMapPosition(
  project: ProjectComputed,
  indexInProject: number,
  totalInProject: number,
): { lat: number; lon: number } {
  if (totalInProject <= 1) {
    return { lat: project.lat, lon: project.lon };
  }
  const cols = Math.min(4, Math.ceil(Math.sqrt(totalInProject)));
  const rows = Math.ceil(totalInProject / cols);
  const col = indexInProject % cols;
  const row = Math.floor(indexInProject / cols);
  const latOffset = (row - (rows - 1) / 2) * 0.0014;
  const lonOffset = (col - (cols - 1) / 2) * 0.0022;
  return {
    lat: project.lat + latOffset,
    lon: project.lon + lonOffset,
  };
}

const PROJECT_TYPES: readonly ProjectType[] = [
  "apartment",
  "mixed",
  "office",
  "hospitality",
];

const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "selling",
  "soon",
  "soldout",
  "delivered",
];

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
    !isUnits && filters.sel && groupedByProject.has(filters.sel)
      ? filters.sel
      : null;
  const selectedProject = selectedProjectId
    ? projectMap.get(selectedProjectId) ?? null
    : null;

  const selectedUnit = React.useMemo(
    () =>
      isUnits && filters.sel
        ? filteredUnits.find((unit) => unit.id === filters.sel) ?? null
        : null,
    [isUnits, filters.sel, filteredUnits],
  );

  const selectedUnitProject = selectedUnit
    ? projectMap.get(selectedUnit.p) ?? null
    : null;

  const mapPins = React.useMemo<MapPinItem[]>(() => {
    const items: MapPinItem[] = [];
    if (isUnits) {
      const unitIndexByProject = new Map<string, number>();
      for (const unit of filteredUnits) {
        const project = projectMap.get(unit.p);
        if (!project) continue;
        const totalInProject = groupedByProject.get(unit.p)?.units.length ?? 1;
        const idx = unitIndexByProject.get(unit.p) ?? 0;
        unitIndexByProject.set(unit.p, idx + 1);
        const { lat, lon } = getUnitMapPosition(project, idx, totalInProject);

        items.push({
          id: unit.id,
          lon,
          lat,
          label: unit.id,
          subLabel: shortMoney(unit.price),
          active: selectedUnit?.id === unit.id,
          onClick: () =>
            commitFilters({ sel: selectedUnit?.id === unit.id ? null : unit.id }),
        });
      }
      return items;
    }

    groupedByProject.forEach((group, pid) => {
      const project = projectMap.get(pid);
      if (!project) return;

      const label = localized(project, locale);
      const subLabel =
        project.from !== null && project.st === "selling"
          ? shortMoney(project.from)
          : undefined;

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
    isUnits,
    filteredUnits,
    groupedByProject,
    projectMap,
    locale,
    selectedUnit,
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
        purpose: filters.purpose,
        cat: filters.cat,
        q: filters.q,
        city: filters.city,
        dist: filters.dist,
        beds: filters.beds,
        pmin: filters.pmin,
        pmax: filters.pmax,
        amin: filters.amin,
        amax: filters.amax,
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
        case "purpose":
          commitFilters({ purpose: "all" });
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
          commitFilters({ amin: AREA_BOUNDS.min, amax: AREA_BOUNDS.max });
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
  if (filters.purpose !== "all") {
    activeChips.push({
      key: "purpose",
      label: t(`purpose.${filters.purpose}`),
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
  if (filters.ptype !== "all") {
    activeChips.push({
      key: "ptype",
      label: tCommon(`projectTypes.${filters.ptype}`),
    });
  }
  if (!isUnits) {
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
    if (filters.amin > AREA_BOUNDS.min || filters.amax < AREA_BOUNDS.max) {
      activeChips.push({
        key: "area",
        label: `${filters.amin} – ${filters.amax} ${tCommon("units.sqm")}`,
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
      {/* Page Hero */}
      {isUnits ? (
        <SplitPageHero
          layout="stacked"
          breadcrumbAria={t("breadcrumbs.aria")}
          breadcrumbItems={[
            { label: t("breadcrumbs.home"), href: "/" },
            { label: t("breadcrumbs.units") },
          ]}
          title={bannerTitle}
          subtitle={bannerDesc}
          titleClassName="text-[34px] sm:text-[42px] lg:text-[48px] lg:leading-[79px]"
          containerClassName="pt-8 pb-8 lg:pb-10"
        />
      ) : (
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
              <div className="kicker !text-white opacity-85">
                {bannerKicker}
              </div>
              <h1 className="text-[clamp(38px,5.6vw,72px)] font-medium leading-[1.15]">
                {bannerTitle}
              </h1>
              <p className="max-w-[54ch] text-lg text-white/88">{bannerDesc}</p>
            </div>
          </div>
        </section>
      )}

      {/* Main Listings Block */}
      <section className={cn(isUnits ? "pt-2 pb-[110px]" : "pt-7 pb-[88px]")}>
        <div
          className={cn(
            "flex flex-col",
            isUnits
              ? "mx-auto w-full max-w-[1252px] gap-6 px-6"
              : "wrap gap-[18px]",
          )}
        >
          <ListingScopeAndCategories
            scope={scope}
            activeCategory={filters.cat}
            activePurpose={filters.purpose}
            projectsHref={buildScopeHref("projects")}
            unitsHref={buildScopeHref("units")}
            onSelectCategory={(category) => commitFilters({ cat: category })}
            onSelectPurpose={(purpose: ListingPurpose) =>
              commitFilters({ purpose })
            }
            variant="classic"
          />

          {/* Full Filter Panel */}
          {isUnits ? (
            <UnitsFilterPanel
              filters={filters}
              searchInput={searchInput}
              projectsWithUnits={projectsWithUnits}
              onSearchChange={handleSearchChange}
              onPriceChange={setDragPrice}
              onPriceCommit={([lo, hi]) => {
                setDragPrice(null);
                commitFilters({ pmin: lo, pmax: hi });
              }}
              onCommitFilters={commitFilters}
              onResetAll={handleResetAll}
            />
          ) : (
            <div className="flex flex-col gap-4 rounded-[4px] border-[0.8px] border-[#e0e2df] bg-white p-[22px] shadow-[0px_10px_35px_0px_rgba(0,0,0,0.02)]">
              {/* Row 1: Search Input + Starting Price Slider */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
                <div className="flex h-[56px] items-center gap-2.5 border border-[#e4e5e2] bg-white px-4 focus-within:border-black">
                  <Image
                    src="/icons/search.svg"
                    alt=""
                    width={18}
                    height={18}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                  <Input
                    id="f-q"
                    type="search"
                    value={searchInput}
                    onChange={handleSearchChange}
                    aria-label={t("filters.search")}
                    placeholder={t("filters.searchPlaceholder")}
                    className="h-full min-h-0 flex-1 border-0 bg-transparent px-0 text-[13px] font-light text-black placeholder:text-[#777777] focus-visible:ring-0"
                  />
                </div>

                {/* Starting Price Range */}
                <div className="flex flex-col gap-[7px]">
                  <div className="flex items-center justify-between gap-3 text-[13px] font-light leading-[20px] text-[#1f3b34]">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{t("filters.priceRangeProjects")}</span>
                      <SarSymbol label={tCommon("units.currencyName")} />
                    </span>
                    <span dir="ltr" className="tabular-nums whitespace-nowrap">
                      {priceActive
                        ? `${formatNumber(filters.pmin)} – ${formatNumber(filters.pmax)}`
                        : t("filters.anyPrice")}
                    </span>
                  </div>
                  <Slider
                    variant="teal"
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
                    aria-label={t("filters.priceRangeProjects")}
                  />
                  <div className="mt-1 grid grid-cols-2 gap-2">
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
                      className="h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0"
                    />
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
                      className="h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: 5 Dropdown Filters */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
                <div className="flex flex-col gap-[7px]">
                  <Label
                    htmlFor="f-city"
                    className="text-[14px] font-normal leading-[22px] text-[#858582]"
                  >
                    {t("filters.city")}
                  </Label>
                  <Select
                    value={filters.city}
                    onValueChange={(value) =>
                      commitFilters({ city: value as "all" | "riyadh" })
                    }
                  >
                    <SelectTrigger
                      id="f-city"
                      className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0"
                    >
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

                <div className="flex flex-col gap-[7px]">
                  <Label
                    htmlFor="f-dist"
                    className="text-[14px] font-normal leading-[22px] text-[#858582]"
                  >
                    {t("filters.district")}
                  </Label>
                  <Select
                    value={filters.dist}
                    onValueChange={(value) =>
                      commitFilters({ dist: value as "all" | DistrictId })
                    }
                  >
                    <SelectTrigger
                      id="f-dist"
                      className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0"
                    >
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

                <div className="flex flex-col gap-[7px]">
                  <Label
                    htmlFor="f-ptype"
                    className="text-[14px] font-normal leading-[22px] text-[#858582]"
                  >
                    {t("filters.projectType")}
                  </Label>
                  <Select
                    value={filters.ptype}
                    onValueChange={(value) =>
                      commitFilters({ ptype: value as "all" | ProjectType })
                    }
                  >
                    <SelectTrigger
                      id="f-ptype"
                      className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0"
                    >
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

                <div className="flex flex-col gap-[7px]">
                  <Label
                    htmlFor="f-status"
                    className="text-[14px] font-normal leading-[22px] text-[#858582]"
                  >
                    {t("filters.status")}
                  </Label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) => commitFilters({ status: value })}
                  >
                    <SelectTrigger
                      id="f-status"
                      className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("filters.anyStatus")}</SelectItem>
                      {PROJECT_STATUSES.map((statusKey) => (
                        <SelectItem key={statusKey} value={statusKey}>
                          {tCommon(`projectStatuses.${statusKey}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-[7px]">
                  <Label
                    htmlFor="f-deliv"
                    className="text-[14px] font-normal leading-[22px] text-[#858582]"
                  >
                    {t("filters.delivery")}
                  </Label>
                  <Select
                    value={filters.deliv}
                    onValueChange={(value) =>
                      commitFilters({ deliv: value as "all" | DeliveryStatus })
                    }
                  >
                    <SelectTrigger
                      id="f-deliv"
                      className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0"
                    >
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
              </div>

              {/* Row 3: Bedrooms + Available Only + Reset All */}
              <div className="flex flex-col gap-5 pb-2 lg:flex-row lg:items-end lg:gap-[22px]">
                <div className="flex w-full flex-col gap-2.5 lg:w-[477px] shrink-0">
                  <span className="text-[14px] font-normal leading-[22px] text-[#858582]">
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
                            "min-h-[52px] flex-1 border px-3 text-[14px] font-normal leading-[23.8px] transition-colors cursor-pointer",
                            active
                              ? "border-black bg-black text-white"
                              : "border-[#e4e5e2] bg-white text-black hover:border-black",
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="inline-flex min-h-[52px] cursor-pointer items-center gap-2.5 whitespace-nowrap text-[13px] font-light text-[#242725]">
                  <Checkbox
                    id="f-avail"
                    checked={filters.hasAvail}
                    onCheckedChange={(checked) =>
                      commitFilters({ hasAvail: Boolean(checked) })
                    }
                  />
                  <span>{t("filters.hasAvailableOnly")}</span>
                </label>

                <div className="flex flex-1 items-center justify-center lg:justify-end">
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex min-h-[52px] items-center justify-center px-4 text-[13px] font-normal leading-[22.1px] text-black underline underline-offset-4 transition-colors hover:text-accent cursor-pointer"
                  >
                    {t("filters.resetAll")}
                  </button>
                </div>
              </div>
            </div>
          )}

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
          <ListingToolbar
            scope={scope}
            resultCount={resultCount}
            sort={filters.sort}
            sortOptions={sortOptions}
            view={filters.view}
            onSortChange={(sort) => commitFilters({ sort })}
            onViewChange={(view) => commitFilters({ view })}
            variant={isUnits ? "classic" : "default"}
          />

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
                {isUnits
                  ? filteredUnits.map((unit) => {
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
                      const active = selectedUnit?.id === unit.id;

                      return (
                        <Link
                          key={unit.id}
                          href={`/units/${unit.id}`}
                          className={cn(
                            "flex items-center gap-3 rounded-[var(--r)] border p-2.5 text-start transition-all",
                            active
                              ? "border-ink bg-sand shadow-[0_8px_24px_rgba(20,17,13,0.08)]"
                              : "border-line bg-white hover:border-ink hover:shadow-[0_8px_24px_rgba(20,17,13,0.08)]",
                          )}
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

              {/* Interactive Free Map + Selected Project Preview Card */}
              <div className="relative">
                <LeafletMap
                  pins={mapPins}
                  hint={t("map.hint")}
                  className="h-[620px] w-full"
                />

                {isUnits && selectedUnit && (
                  <div className="absolute start-3 top-3 z-20 w-[250px] overflow-hidden rounded-[var(--r)] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop">
                    <div
                      className={cn(
                        "relative h-[120px] w-full overflow-hidden",
                        selectedUnit.img === "plan" ? "bg-white" : "bg-stone",
                      )}
                    >
                      <Image
                        src={ASSETS[selectedUnit.img].src}
                        alt={`${tCommon(`unitTypes.${selectedUnit.type}`)} ${selectedUnit.id}`}
                        fill
                        sizes="250px"
                        className={
                          selectedUnit.img === "plan"
                            ? "object-contain p-2"
                            : "object-cover"
                        }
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
                        {tCommon(`unitTypes.${selectedUnit.type}`)}{" "}
                        {selectedUnit.id}
                      </b>
                      {selectedUnitProject && (
                        <div className="flex items-center gap-1.5 text-xs text-mute">
                          <MapPin className="size-3.5 shrink-0" />
                          <span>
                            {localized(selectedUnitProject, locale)} ·{" "}
                            {tCommon(`districts.${selectedUnitProject.d}`)}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink2">
                        <span>
                          {selectedUnit.beds} {tCommon("units.bed")}
                        </span>
                        <span>·</span>
                        <span>
                          {selectedUnit.area} {tCommon("units.sqm")}
                        </span>
                        <span>·</span>
                        <span>
                          {tCommon(
                            `unitStatuses.${unitStatusOverrides[selectedUnit.id] ?? selectedUnit.status}`,
                          )}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-baseline gap-1 text-base font-semibold text-ink">
                        <CurrencyDisplay amount={selectedUnit.price} />
                      </div>
                      <div className="flex flex-col gap-1.5 pt-1">
                        <Button asChild size="sm" className="w-full">
                          <Link href={`/units/${selectedUnit.id}`}>
                            <span>{t("card.viewUnit")}</span>
                            <ArrowRight className="size-4 rtl:rotate-180" />
                          </Link>
                        </Button>
                        {(unitStatusOverrides[selectedUnit.id] ??
                          selectedUnit.status) === "available" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() =>
                              openRegister(
                                "visit",
                                selectedUnit.p,
                                selectedUnit.id,
                              )
                            }
                          >
                            {t("card.bookUnit")}
                          </Button>
                        )}
                        {selectedUnitProject && (
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="w-full"
                          >
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${selectedUnitProject.lat},${selectedUnitProject.lon}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <span>{t("map.openInGoogleMaps")}</span>
                              <ExternalLink className="size-3.5" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {!isUnits && selectedProject && (
                  <div className="absolute start-3 top-3 z-20 w-[250px] overflow-hidden rounded-[var(--r)] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.2)] animate-pop">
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
                      {!isUnits &&
                        selectedProject.from !== null &&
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
                      <div className="flex flex-col gap-1.5 pt-1">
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
                        {(selectedProject.st === "selling" ||
                          selectedProject.st === "soon") && (
                          <Button
                            type="button"
                            variant={
                              selectedProject.hasDetailPage
                                ? "outline"
                                : "default"
                            }
                            size="sm"
                            className="w-full"
                            onClick={() =>
                              openRegister("visit", selectedProject.id)
                            }
                          >
                            {t("card.registerInterest")}
                          </Button>
                        )}
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${selectedProject.lat},${selectedProject.lon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>{t("map.openInGoogleMaps")}</span>
                            <ExternalLink className="size-3.5" />
                          </a>
                        </Button>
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
