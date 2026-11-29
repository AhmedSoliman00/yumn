"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Compass,
  Download,
  KeyRound,
  LayoutGrid,
  Leaf,
  List,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { EmptyState } from "@/components/shared/EmptyState";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import type { MapPinItem } from "@/components/shared/RiyadhVectorMap";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { UnitCard } from "@/components/shared/UnitCard";
import { useAppState, type LightboxItem } from "@/features/app-state/AppStateProvider";
import { RegistrationForm } from "@/features/registration/RegistrationForm";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import {
  KEY_LOCATIONS,
  PROJECTS,
  SALEEL_AMENITIES,
  SALEEL_DISTANCES,
  SALEEL_GALLERY,
  SALEEL_ROOMS,
} from "@/lib/data/projects";
import { getProjectStats, getUnitsByProject } from "@/lib/data/repository";
import type { AmenityIcon, UnitStatus } from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";

const RiyadhVectorMap = dynamic(
  () =>
    import("@/components/shared/RiyadhVectorMap").then(
      (mod) => mod.RiyadhVectorMap,
    ),
  { ssr: false },
);

const SUBNAV_SECTIONS = [
  { id: "p-about", key: "overview" },
  { id: "p-loc", key: "location" },
  { id: "p-avail", key: "availability" },
  { id: "p-design", key: "design" },
  { id: "p-master", key: "masterplan" },
  { id: "p-amen", key: "amenities" },
  { id: "p-tour", key: "tour360" },
  { id: "p-units", key: "units" },
  { id: "p-plan", key: "floorPlan" },
  { id: "p-register", key: "register" },
] as const;

const UNIT_STATUS_ORDER: Record<UnitStatus, number> = {
  available: 0,
  reserved: 1,
  sold: 2,
};

const AMENITY_ICON_MAP: Record<
  AmenityIcon,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  leaf: Leaf,
  sun: Sun,
  shield: ShieldCheck,
  key: KeyRound,
  users: Users,
  spark: Sparkles,
};

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function SaleelShowcase() {
  const locale = useLocale();
  const tSaleel = useTranslations("Saleel");
  const tCommon = useTranslations("Common");
  const tChat = useTranslations("Chat");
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
  const [buildingFilter, setBuildingFilter] = React.useState<string>("all");
  const [bedsFilter, setBedsFilter] = React.useState<string>("any");
  const [floorFilter, setFloorFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("grid");

  React.useEffect(() => {
    const sectionIds = SUBNAV_SECTIONS.map((s) => s.id);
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
    () => PROJECTS.find((p) => p.id === "saleel") ?? PROJECTS[0],
    [],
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

  const filteredUnits = React.useMemo(() => {
    return saleelUnits
      .filter((unit) => {
        if (buildingFilter !== "all" && unit.bld !== buildingFilter) return false;
        if (bedsFilter !== "any" && unit.beds !== Number(bedsFilter)) return false;
        if (floorFilter !== "all" && unit.floor !== Number(floorFilter)) return false;
        if (statusFilter !== "all" && unit.status !== statusFilter) return false;
        return true;
      })
      .sort(
        (a, b) =>
          UNIT_STATUS_ORDER[a.status] - UNIT_STATUS_ORDER[b.status] ||
          a.price - b.price,
      );
  }, [saleelUnits, buildingFilter, bedsFilter, floorFilter, statusFilter]);

  const galleryItems: LightboxItem[] = React.useMemo(
    () =>
      SALEEL_GALLERY.map((item) => {
        const label = localized(item, locale);
        return {
          src: ASSETS[item.img].src,
          alt: label,
          caption: label,
        };
      }),
    [locale],
  );

  const formatMinutesLabel = React.useCallback(
    (minutes: number) => {
      const unitWord =
        minutes >= 3 && minutes <= 10
          ? tSaleel("location.minPlural")
          : tSaleel("location.minSingular");
      return `${minutes} ${unitWord}`;
    },
    [tSaleel],
  );

  const mapPins: MapPinItem[] = React.useMemo(() => {
    const sitePin: MapPinItem = {
      id: "saleel-site",
      lon: saleelProject.lon,
      lat: saleelProject.lat,
      label: localized(saleelProject, locale),
      kind: "site",
    };

    const landmarkPins: MapPinItem[] = KEY_LOCATIONS.map((loc, idx) => ({
      id: `key-loc-${idx}`,
      lon: loc.lon,
      lat: loc.lat,
      label: localized(loc, locale),
      subLabel: formatMinutesLabel(loc.minutes),
      kind: "key",
    }));

    return [sitePin, ...landmarkPins];
  }, [saleelProject, locale, formatMinutesLabel]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      setActiveSection(id);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const resetUnitFilters = () => {
    setBuildingFilter("all");
    setBedsFilter("any");
    setFloorFilter("all");
    setStatusFilter("all");
  };

  const donutStrokeDash = `${((stats.spct / 100) * DONUT_CIRCUMFERENCE).toFixed(1)} ${DONUT_CIRCUMFERENCE.toFixed(1)}`;

  return (
    <div data-theme="saleel" className="min-h-screen bg-white text-ink max-md:pb-16">
      {/* Hero */}
      <section className="relative flex min-h-[min(86vh,760px)] items-end overflow-hidden bg-ink text-white">
        <Image
          src={ASSETS.ext_wide.src}
          alt={tSaleel("hero.title")}
          fill
          priority
          sizes="100vw"
          className="object-cover animate-kb"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[rgba(20,17,13,0.3)] via-[rgba(20,17,13,0.28)] to-[rgba(20,17,13,0.84)]"
        />
        <div className="wrap relative z-10 w-full py-18">
          <RevealOnScroll>
            <Image
              src={ASSETS.logo_saleel.src}
              alt={tSaleel("hero.title")}
              width={ASSETS.logo_saleel.width}
              height={ASSETS.logo_saleel.height}
              priority
              className="mb-5.5 h-24 w-auto drop-shadow-[0_2px_14px_rgba(0,0,0,0.35)]"
            />
          </RevealOnScroll>
          <RevealOnScroll delay={80}>
            <div className="kicker text-hl">{tSaleel("hero.kicker")}</div>
          </RevealOnScroll>
          <RevealOnScroll delay={120}>
            <h1 className="mt-3.5 mb-4 max-w-[15ch] text-[clamp(34px,5.4vw,64px)] font-light tracking-[0.02em] leading-[1.2]">
              {tSaleel("hero.title")}
            </h1>
          </RevealOnScroll>
          <RevealOnScroll delay={260}>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                variant="light"
                onClick={() => scrollToSection("p-units")}
              >
                <span>{tSaleel("hero.viewAvailableUnits")}</span>
                <ArrowRight className="size-4.5 rtl:rotate-180" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => openRegister("visit", "saleel")}
                className="border-white text-white hover:border-white hover:bg-white hover:text-ink"
              >
                {tSaleel("hero.bookVisit")}
              </Button>
              <Button
                variant="ghost"
                onClick={() => openRegister("brochure", "saleel")}
                className="border-white text-white hover:border-white hover:bg-white hover:text-ink"
              >
                <Download className="size-4.5" />
                <span>{tSaleel("hero.downloadBrochure")}</span>
              </Button>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 6-column Key Info Bar */}
      <div className="bg-ink text-white">
        <div className="wrap grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          <div className="flex flex-col gap-1 py-6.5 pe-4.5">
            <small className="text-xs text-[#cfc7ba]">
              {tSaleel("kinfo.startingFrom")}
            </small>
            <b className="text-[clamp(18px,1.9vw,24px)] font-semibold leading-tight text-hl">
              {unitSummary.minPrice !== null ? (
                <CurrencyDisplay amount={unitSummary.minPrice} />
              ) : (
                "—"
              )}
            </b>
          </div>
          <div className="flex flex-col gap-1 border-s border-dl px-4.5 py-6.5">
            <small className="text-xs text-[#cfc7ba]">
              {tSaleel("kinfo.bedrooms")}
            </small>
            <b className="text-[clamp(18px,1.9vw,24px)] font-semibold leading-tight text-hl">
              {unitSummary.minBeds} – {unitSummary.maxBeds}
            </b>
          </div>
          <div className="flex flex-col gap-1 border-t border-dl py-6.5 pe-4.5 sm:border-t-0 sm:border-s sm:px-4.5">
            <small className="text-xs text-[#cfc7ba]">
              {tSaleel("kinfo.areas")}
            </small>
            <b className="text-[clamp(18px,1.9vw,24px)] font-semibold leading-tight text-hl">
              {unitSummary.minArea} – {unitSummary.maxArea}{" "}
              {tCommon("units.sqm")}
            </b>
          </div>
          <div className="flex flex-col gap-1 border-s border-t border-dl px-4.5 py-6.5 sm:border-s-0 lg:border-s lg:border-t-0">
            <small className="text-xs text-[#cfc7ba]">
              {tSaleel("kinfo.availableUnits")}
            </small>
            <b className="text-[clamp(18px,1.9vw,24px)] font-semibold leading-tight text-hl">
              {stats.avail} / {stats.total}
            </b>
          </div>
          <div className="flex flex-col gap-1 border-t border-dl py-6.5 pe-4.5 sm:border-s sm:px-4.5 lg:border-t-0">
            <small className="text-xs text-[#cfc7ba]">
              {tSaleel("kinfo.delivery")}
            </small>
            <b className="text-[clamp(16px,1.6vw,21px)] font-semibold leading-tight text-hl">
              {tCommon(`deliveryStatuses.${saleelProject.deliv}`)} ·{" "}
              {saleelProject.year}
            </b>
          </div>
          <div className="flex flex-col gap-1 border-s border-t border-dl px-4.5 py-6.5 lg:border-t-0">
            <small className="text-xs text-[#cfc7ba]">
              {tSaleel("kinfo.location")}
            </small>
            <b className="text-[clamp(16px,1.6vw,21px)] font-semibold leading-tight text-hl">
              {tSaleel("kinfo.locationValue")}
            </b>
          </div>
        </div>
      </div>

      {/* Sticky Subnav */}
      <nav
        aria-label={tSaleel("subnav.overview")}
        className="sticky top-[68px] z-40 border-b border-line bg-white"
      >
        <div className="wrap flex items-center gap-1 overflow-x-auto">
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-3.5 py-4 text-[13px] font-medium text-accent transition-colors hover:text-accent-d"
          >
            <ArrowLeft className="size-3.5 rtl:rotate-180" />
            <span>{tSaleel("subnav.allProjects")}</span>
          </Link>
          {SUBNAV_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={cn(
                  "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b-2 px-3.5 py-4 text-[13px] transition-colors",
                  isActive
                    ? "border-accent font-medium text-ink"
                    : "border-transparent text-mute hover:border-accent/50 hover:text-ink",
                )}
              >
                {tSaleel(`subnav.${item.key}`)}
              </a>
            );
          })}
        </div>
      </nav>

      {/* Availability Section (#p-avail) */}
      <section id="p-avail" className="scroll-mt-[126px] bg-sand py-14">
        <div className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <RevealOnScroll>
            <div className="flex flex-wrap items-center gap-7 rounded-[8px] border border-line bg-white p-7">
              <div className="relative size-[170px] shrink-0">
                <svg
                  viewBox="0 0 128 128"
                  className="size-full -rotate-90"
                  role="img"
                  aria-label={`${stats.spct}% ${tSaleel("availability.soldAndReserved")}`}
                >
                  <circle
                    cx="64"
                    cy="64"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="var(--stone)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={donutStrokeDash}
                    className="transition-[stroke-dasharray] duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
                  <span className="text-[26px] font-bold text-ink">
                    {stats.spct}%
                  </span>
                  <small className="mt-1 max-w-[110px] text-xs font-semibold text-mute">
                    {tSaleel("availability.soldAndReserved")}
                  </small>
                </div>
              </div>

              <div className="flex min-w-[220px] flex-1 flex-col divide-y divide-line">
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.totalUnits")}
                  </span>
                  <b className="text-xl text-ink">{stats.total}</b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.available")}
                  </span>
                  <b className="text-xl text-ink">{stats.avail}</b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.reserved")}
                  </span>
                  <b className="text-xl text-ink">{stats.reserved}</b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.sold")}
                  </span>
                  <b className="text-xl text-ink">{stats.sold}</b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.constructionProgress")}
                  </span>
                  <b className="text-xl text-ink">{saleelProject.prog}%</b>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          <div>
            <RevealOnScroll>
              <SectionHeader
                kicker={tSaleel("availability.kicker")}
                title={tSaleel("availability.title")}
                className="mb-5"
              />
            </RevealOnScroll>
            <RevealOnScroll delay={120}>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => scrollToSection("p-units")}>
                  {tSaleel("availability.viewAllUnits")}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => openRegister("visit", "saleel")}
                >
                  {tSaleel("availability.bookVisit")}
                </Button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Discover Saleel (#p-about) */}
      <section id="p-about" className="scroll-mt-[126px] py-22">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <RevealOnScroll>
              <div className="kicker">{tSaleel("about.kicker")}</div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <h2 className="mt-2.5 mb-4 text-[clamp(26px,3vw,40px)] font-medium text-ink">
                {tSaleel("about.title")}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <p className="max-w-[62ch] text-base leading-relaxed text-ink2">
                {tSaleel("about.description")}
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delay={120}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--r)] bg-stone">
              <Image
                src={ASSETS.dining.src}
                alt={tSaleel("about.title")}
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Location (#p-loc) */}
      <section id="p-loc" className="scroll-mt-[126px] bg-sand py-22">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <RevealOnScroll>
            <RiyadhVectorMap
              theme="gold"
              pins={mapPins}
              pad={210}
              className="aspect-square w-full"
            />
          </RevealOnScroll>

          <div>
            <RevealOnScroll>
              <div className="kicker">{tSaleel("location.kicker")}</div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <h2 className="mt-2.5 mb-1.5 text-[clamp(26px,3vw,38px)] font-medium text-ink">
                {tSaleel("location.title")}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <ul className="mt-6 divide-y divide-line">
                {SALEEL_DISTANCES.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-4 py-3.5 transition-all duration-300 hover:px-2.5 hover:text-accent-d"
                  >
                    <span className="text-ink2">{localized(item, locale)}</span>
                    <b className="whitespace-nowrap font-semibold text-ink">
                      {formatMinutesLabel(item.minutes)}
                    </b>
                  </li>
                ))}
              </ul>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Design Gallery (#p-design) */}
      <section id="p-design" className="scroll-mt-[126px] py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("design.kicker")}
              title={tSaleel("design.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <div className="grid grid-cols-2 auto-rows-[160px] gap-3 md:grid-cols-4 md:auto-rows-[210px]">
              {SALEEL_GALLERY.map((item, idx) => {
                const label = localized(item, locale);
                const spanClass =
                  idx === 0
                    ? "col-span-2 row-span-2"
                    : idx === 5
                      ? "col-span-2"
                      : "";

                return (
                  <button
                    key={item.img}
                    type="button"
                    onClick={() => openLightbox(galleryItems, idx)}
                    aria-label={label}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-[var(--r)] bg-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      spanClass,
                    )}
                  >
                    <Image
                      src={ASSETS[item.img].src}
                      alt={label}
                      fill
                      sizes={
                        idx === 0
                          ? "(max-width: 768px) 100vw, 600px"
                          : idx === 5
                            ? "(max-width: 768px) 100vw, 600px"
                            : "(max-width: 768px) 50vw, 300px"
                      }
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.08]"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[rgba(20,17,13,0.75)] to-transparent px-3.5 pt-7 pb-3 text-start text-[13px] text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Masterplan (#p-master) */}
      <section id="p-master" className="scroll-mt-[126px] bg-sand py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("masterplan.kicker")}
              title={tSaleel("masterplan.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <button
              type="button"
              onClick={() =>
                openLightbox(
                  [
                    {
                      src: ASSETS.master.src,
                      alt: tSaleel("masterplan.title"),
                    },
                  ],
                  0,
                  true,
                )
              }
              aria-label={tSaleel("masterplan.enlargeAria")}
              className="group block w-full cursor-zoom-in overflow-hidden rounded-[8px] border border-line bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image
                src={ASSETS.master.src}
                alt={tSaleel("masterplan.title")}
                width={ASSETS.master.width}
                height={ASSETS.master.height}
                sizes="(max-width: 1240px) 100vw, 1200px"
                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </button>
          </RevealOnScroll>
        </div>
      </section>

      {/* Amenities (#p-amen) */}
      <section id="p-amen" className="scroll-mt-[126px] py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("amenities.kicker")}
              title={tSaleel("amenities.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <div className="grid grid-cols-1 gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
              {SALEEL_AMENITIES.map((amenity) => {
                const Icon = AMENITY_ICON_MAP[amenity.icon];
                return (
                  <div
                    key={amenity.id}
                    className="group bg-white px-6 py-7 transition-colors duration-300 hover:bg-ink hover:text-white"
                  >
                    <Icon
                      className="mb-3 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                      strokeWidth={1.6}
                    />
                    <h3 className="mb-1 text-base font-semibold">
                      {localized(amenity, locale)}
                    </h3>
                    <p className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                      {locale === "ar" ? amenity.descAr : amenity.descEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 360° Tour CTA (#p-tour) */}
      <section id="p-tour" className="scroll-mt-[126px] py-14">
        <div className="wrap">
          <RevealOnScroll>
            <div className="group relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-[8px] bg-ink text-center text-white">
              <Image
                src={ASSETS.living2.src}
                alt={tSaleel("tour360.title")}
                fill
                sizes="(max-width: 1240px) 100vw, 1200px"
                className="object-cover opacity-55 transition-all duration-700 group-hover:scale-105 group-hover:opacity-45"
              />
              <div className="relative z-10 flex flex-col items-center gap-4.5 px-5 py-10">
                <div className="kicker text-white">
                  {tSaleel("tour360.kicker")}
                </div>
                <h2 className="text-[clamp(28px,3.6vw,46px)] font-normal">
                  {tSaleel("tour360.title")}
                </h2>
                <Button
                  variant="light"
                  onClick={() => openRegister("tour", "saleel")}
                >
                  {tSaleel("tour360.cta")}
                </Button>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Project Units (#p-units) */}
      <section id="p-units" className="scroll-mt-[126px] py-22">
        <div className="wrap">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <RevealOnScroll>
                <div className="kicker">{tSaleel("unitsSection.kicker")}</div>
              </RevealOnScroll>
              <RevealOnScroll delay={100}>
                <h2 className="mt-2 text-[clamp(26px,3vw,38px)] font-medium text-ink">
                  {tSaleel("unitsSection.title")}
                </h2>
              </RevealOnScroll>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Select
                value={buildingFilter}
                onValueChange={setBuildingFilter}
              >
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.buildingAria")}
                  className="w-auto min-w-[145px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {tSaleel("unitsSection.allBuildings")}
                  </SelectItem>
                  <SelectItem value="A">
                    {tSaleel("unitsSection.buildingA")}
                  </SelectItem>
                  <SelectItem value="B">
                    {tSaleel("unitsSection.buildingB")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={bedsFilter} onValueChange={setBedsFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.bedroomsAria")}
                  className="w-auto min-w-[140px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">
                    {tSaleel("unitsSection.allBedrooms")}
                  </SelectItem>
                  <SelectItem value="2">
                    {tSaleel("unitsSection.twoBedrooms")}
                  </SelectItem>
                  <SelectItem value="3">
                    {tSaleel("unitsSection.threeBedrooms")}
                  </SelectItem>
                  <SelectItem value="4">
                    {tSaleel("unitsSection.fourBedrooms")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={floorFilter} onValueChange={setFloorFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.floorAria")}
                  className="w-auto min-w-[140px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {tSaleel("unitsSection.allFloors")}
                  </SelectItem>
                  <SelectItem value="0">
                    {tCommon("floors.0Full")}
                  </SelectItem>
                  <SelectItem value="1">
                    {tCommon("floors.1Full")}
                  </SelectItem>
                  <SelectItem value="2">
                    {tCommon("floors.2Full")}
                  </SelectItem>
                  <SelectItem value="3">
                    {tCommon("floors.3Full")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger
                  aria-label={tSaleel("unitsSection.statusAria")}
                  className="w-auto min-w-[135px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {tSaleel("unitsSection.anyStatus")}
                  </SelectItem>
                  <SelectItem value="available">
                    {tCommon("unitStatuses.available")}
                  </SelectItem>
                  <SelectItem value="reserved">
                    {tCommon("unitStatuses.reserved")}
                  </SelectItem>
                  <SelectItem value="sold">
                    {tCommon("unitStatuses.sold")}
                  </SelectItem>
                </SelectContent>
              </Select>

              <div className="inline-flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label={tSaleel("unitsSection.listAria")}
                  aria-pressed={viewMode === "list"}
                  className={cn(
                    "inline-flex size-12 items-center justify-center rounded-[var(--r)] border transition-all cursor-pointer",
                    viewMode === "list"
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-ink",
                  )}
                >
                  <List className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label={tSaleel("unitsSection.gridAria")}
                  aria-pressed={viewMode === "grid"}
                  className={cn(
                    "inline-flex size-12 items-center justify-center rounded-[var(--r)] border transition-all cursor-pointer",
                    viewMode === "grid"
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-ink",
                  )}
                >
                  <LayoutGrid className="size-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mb-3.5 text-[13px] text-mute">
            {tSaleel("unitsSection.countNote", { count: filteredUnits.length })}
          </div>

          {filteredUnits.length > 0 ? (
            <div
              className={cn(
                viewMode === "list"
                  ? "flex flex-col gap-4"
                  : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3",
              )}
            >
              {filteredUnits.map((unit, idx) => (
                <UnitCard
                  key={unit.id}
                  unit={unit}
                  variant={viewMode}
                  index={idx}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title={tSaleel("unitsSection.emptyTitle")}
              actions={
                <Button onClick={resetUnitFilters}>
                  {tSaleel("unitsSection.resetFilters")}
                </Button>
              }
            />
          )}
        </div>
      </section>

      {/* Floor Plan A/1 (#p-plan) */}
      <section id="p-plan" className="scroll-mt-[126px] bg-sand py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("floorPlan.kicker")}
              title={tSaleel("floorPlan.title")}
            />
          </RevealOnScroll>

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
            <RevealOnScroll>
              <div className="group overflow-hidden rounded-[var(--r)] border border-line bg-white p-6">
                <Image
                  src={ASSETS.plan.src}
                  alt={tSaleel("floorPlan.title")}
                  width={ASSETS.plan.width}
                  height={ASSETS.plan.height}
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="mx-auto h-auto w-full max-w-[440px] object-contain transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={150}>
              <div>
                <div className="overflow-hidden rounded-[var(--r)] border border-line bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-ink">
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>{tSaleel("floorPlan.spaceCol")}</TableHead>
                        <TableHead>
                          {tSaleel("floorPlan.dimensionsCol")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {SALEEL_ROOMS.map((room) => (
                        <TableRow key={room.index}>
                          <TableCell className="text-mute">
                            {room.index}
                          </TableCell>
                          <TableCell className="font-medium text-ink">
                            {localized(room, locale)}
                          </TableCell>
                          <TableCell dir="ltr" className="text-start font-medium">
                            {room.dimensions}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <p className="mt-3 text-xs text-mute">
                  {tSaleel("floorPlan.areaNote")}
                </p>

                <Button
                  onClick={() => scrollToSection("p-units")}
                  className="mt-3"
                >
                  {tSaleel("floorPlan.seeUnitsCta")}
                </Button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 4-Action CTA Band (#p-cta) */}
      <section id="p-cta" className="py-14">
        <div className="wrap">
          <RevealOnScroll>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[8px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => openRegister("brochure", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Download
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.downloadBrochureTitle")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.downloadBrochureDesc")}
                </small>
              </button>

              <button
                type="button"
                onClick={() => openRegister("visit", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Calendar
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.bookVisitTitle")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.bookVisitDesc")}
                </small>
              </button>

              <button
                type="button"
                onClick={() => openRegister("tour", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Compass
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.tour360Title")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.tour360Desc")}
                </small>
              </button>

              <button
                type="button"
                onClick={() => openRegister("call", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Phone
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.callbackTitle")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.callbackDesc")}
                </small>
              </button>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Dark Registration Section (#p-register) */}
      <section
        id="p-register"
        className="scroll-mt-[126px] bg-ink py-22 text-white"
      >
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <RevealOnScroll>
              <div className="kicker text-hl">
                {tSaleel("register.kicker")}
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <h2 className="mt-2.5 mb-3.5 text-[clamp(26px,3vw,38px)] font-medium text-white">
                {tSaleel("register.title")}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <p className="max-w-[52ch] text-base text-[#cfc7ba]">
                {tSaleel("register.description")}
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delay={150}>
            <RegistrationForm defaultProjectId="saleel" variant="dark" />
          </RevealOnScroll>
        </div>
      </section>

      {/* Floating Project Rail (Desktop vertical end-0 / Mobile bottom bar) */}
      <aside
        aria-label={tChat("railAria")}
        className="fixed inset-x-0 bottom-0 z-55 flex flex-row overflow-hidden bg-[rgba(40,28,14,0.86)] shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md md:inset-x-auto md:top-1/2 md:bottom-auto md:end-0 md:-translate-y-1/2 md:flex-col md:rounded-s-[10px]"
      >
        <a
          href="https://wa.me/966506093838"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-[62px] flex-1 flex-col items-center justify-center gap-1.5 border-e border-white/15 px-1 py-2 text-center text-[9px] leading-tight uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-e-0 md:border-b md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 28 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5"
          >
            <path d="M4 24l1.6-5.2A10.5 10.5 0 1110 22.4L4 24z" />
            <path
              d="M10.5 9.5c0 4 3.5 7.5 7.5 7.5l1.2-2-2.4-1.2-1 1c-1.4-.6-2.5-1.7-3.1-3.1l1-1-1.2-2.4-2 1.2z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span>{tChat("whatsapp")}</span>
        </a>

        <button
          type="button"
          onClick={() => openRegister("brochure", "saleel")}
          className="group flex min-h-[62px] flex-1 cursor-pointer flex-col items-center justify-center gap-1.5 border-e border-white/15 px-1 py-2 text-center text-[9px] leading-tight uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-e-0 md:border-b md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <Download
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("railBrochure")}</span>
        </button>

        <a
          href="tel:+966506093838"
          className="group flex min-h-[62px] flex-1 flex-col items-center justify-center gap-1.5 border-e border-white/15 px-1 py-2 text-center text-[9px] leading-tight uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-e-0 md:border-b md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <Phone
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("callUs")}</span>
        </a>

        <button
          type="button"
          onClick={() => openRegister("visit", "saleel")}
          className="group flex min-h-[62px] flex-1 cursor-pointer flex-col items-center justify-center gap-1.5 px-1 py-2 text-center text-[9px] leading-tight uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-b md:border-white/15 md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <Calendar
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tSaleel("hero.bookVisit")}</span>
        </button>

        <a
          href="#p-units"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("p-units");
          }}
          className="group hidden min-h-[76px] w-[86px] flex-col items-center justify-center gap-1.5 border-b border-white/15 px-1.5 py-2.5 text-center text-[10.5px] leading-tight uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink md:flex"
        >
          <Building2
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("railAvailableUnits")}</span>
        </a>

        <button
          type="button"
          onClick={openContact}
          className="group hidden min-h-[76px] w-[86px] cursor-pointer flex-col items-center justify-center gap-1.5 px-1.5 py-2.5 text-center text-[10.5px] leading-tight uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-ink md:flex"
        >
          <Mail
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("railGetInTouch")}</span>
        </button>
      </aside>
    </div>
  );
}
