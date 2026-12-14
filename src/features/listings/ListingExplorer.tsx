"use client";

import * as React from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { SplitPageHero } from "@/components/shared/SplitPageHero";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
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
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import {
  AREA_BOUNDS,
  DEFAULT_LISTING_FILTERS,
  PRICE_BOUNDS,
  parseListingFilters,
  serializeListingFilters,
  type ListingFilterParams,
} from "@/lib/schemas/filters";
import { cn } from "@/lib/utils";
import { ListingActiveChips } from "./ListingActiveChips";
import { ListingResultsSection } from "./ListingResultsSection";
import { ListingScopeAndCategories } from "./ListingScopeAndCategories";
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

export interface ListingExplorerProps {
  scope: ListingScope;
  initialFilters: ListingFilterParams;
}

/**
 * Coordinates URL-synced project/unit filtering, view modes, and listing results.
 */
export function ListingExplorer({
  scope,
  initialFilters,
}: ListingExplorerProps) {
  const t = useTranslations("Listings");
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

          <ListingActiveChips
            filters={filters}
            isUnits={isUnits}
            priceActive={priceActive}
            projectMap={projectMap}
            onRemoveChip={handleRemoveChip}
            onResetAll={handleResetAll}
          />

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

          <ListingResultsSection
            isUnits={isUnits}
            effectiveView={effectiveView}
            resultCount={resultCount}
            filteredUnits={filteredUnits}
            filteredProjects={filteredProjects}
            projectMap={projectMap}
            unitStatusOverrides={unitStatusOverrides}
            selectedId={filters.sel}
            onSelectId={(id) => commitFilters({ sel: id })}
            onResetAll={handleResetAll}
            onOpenRegister={openRegister}
            onOpenCallback={openCallback}
          />
        </div>
      </section>
    </main>
  );
}
