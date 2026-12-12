"use client";

import * as React from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SarSymbol } from "@/components/shared/CurrencyDisplay";
import { EmptyState } from "@/components/shared/EmptyState";
import { PropertyCard } from "@/components/shared/PropertyCard";
import { SplitPageHero } from "@/components/shared/SplitPageHero";
import { UnitCard } from "@/components/shared/UnitCard";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import {
  filterProjects,
  filterUnits,
  getProjects,
  getUnits,
} from "@/lib/data/repository";
import type {
  ListingPurpose,
  ListingScope,
  ProjectCategory,
  SortOption,
} from "@/lib/data/types";
import {
  AREA_BOUNDS,
  DEFAULT_LISTING_FILTERS,
  PRICE_BOUNDS,
  parseListingFilters,
  serializeListingFilters,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { cn, formatNumber, localized } from "@/lib/utils";
import { ListingScopeAndCategories } from "./ListingScopeAndCategories";
import { ListingsMapView } from "./ListingsMapView";
import { ListingToolbar } from "./ListingToolbar";
import { ProjectsFilterPanel } from "./ProjectsFilterPanel";
import { UnitsFilterPanel } from "./UnitsFilterPanel";

const BANNER_ASSETS: Record<ProjectCategory, AssetKey> = {
  all: "ext_wide",
  residential: "living",
  commercial: "ext_dusk",
  hospitality: "roof2",
  mixed: "gym",
};

const WHATSAPP_URL = "https://wa.me/966506093838";

interface ActiveChip {
  key: string;
  label: React.ReactNode;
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
  const { unitStatusOverrides, openRegister, openCallback } = useAppState();
  const isMobile = useIsMobile();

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

  const [dragPrice, setDragPrice] = React.useState<[number, number] | null>(
    null,
  );
  const [searchInput, setSearchInput] = React.useState(urlFilters.q);
  const [prevUrlQ, setPrevUrlQ] = React.useState(urlFilters.q);
  if (urlFilters.q !== prevUrlQ) {
    setPrevUrlQ(urlFilters.q);
    setSearchInput(urlFilters.q);
  }

  const searchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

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
          commitFilters({ purpose: "sale" });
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

  const activeChips: ActiveChip[] = [];
  if (filters.cat !== "all") {
    activeChips.push({
      key: "cat",
      label: tCommon(`categories.${filters.cat}`),
    });
  }
  if (filters.purpose !== "sale") {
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
  const effectiveView =
    isMobile && filters.view === "list" ? "grid" : filters.view;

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
        <section className="relative flex min-h-[clamp(420px,62vh,640px)] items-end overflow-hidden bg-[#111] text-white md:sticky md:top-[68px] md:z-0">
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
      <section
        className={cn(
          "relative z-10 bg-white",
          isUnits
            ? "pt-2 pb-[110px]"
            : "pt-7 pb-[88px] shadow-[0_-18px_48px_rgba(0,0,0,0.14)]",
        )}
      >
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
            <ProjectsFilterPanel
              filters={filters}
              searchInput={searchInput}
              priceActive={priceActive}
              onSearchChange={handleSearchChange}
              onPriceChange={setDragPrice}
              onPriceCommit={([lo, hi]) => {
                setDragPrice(null);
                commitFilters({ pmin: lo, pmax: hi });
              }}
              onCommitFilters={commitFilters}
              onResetAll={handleResetAll}
            />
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
                  className="inline-flex min-h-[36px] items-center gap-2 rounded-none border border-ink bg-white px-3 text-[13px] text-ink transition-colors animate-pop hover:bg-ink hover:text-white cursor-pointer"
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

          <ListingToolbar
            scope={scope}
            resultCount={resultCount}
            sort={filters.sort}
            sortOptions={sortOptions}
            view={effectiveView}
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
                  <Button variant="ghost" onClick={() => openRegister("interest")}>
                    {t("results.registerInterest")}
                  </Button>
                </>
              }
            />
          ) : effectiveView === "map" ? (
            <ListingsMapView
              isUnits={isUnits}
              filteredUnits={filteredUnits}
              filteredProjects={filteredProjects}
              projectMap={projectMap}
              unitStatusOverrides={unitStatusOverrides}
              selectedId={filters.sel}
              onSelectId={(id) => commitFilters({ sel: id })}
              onOpenRegister={openRegister}
            />
          ) : (
            <div
              className={cn(
                effectiveView === "list"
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
                      variant={effectiveView === "list" ? "list" : "grid"}
                      index={index}
                    />
                  ))
                : filteredProjects.map((project, index) => (
                    <PropertyCard
                      key={project.id}
                      project={project}
                      variant={effectiveView === "list" ? "list" : "grid"}
                      index={index}
                    />
                  ))}
            </div>
          )}

          {/* Bottom Help Bar */}
          <div className="mt-9 flex flex-col items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5 text-center text-ink2 sm:flex-row sm:text-start">
            <span>{t("results.helpText")}</span>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={openCallback}
              >
                {t("results.scheduleCall")}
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
