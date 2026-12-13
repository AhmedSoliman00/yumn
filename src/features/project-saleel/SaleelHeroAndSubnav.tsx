"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowLeft, Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { Link } from "@/i18n/navigation";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import type { ProjectComputed, ProjectStats } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export const SALEEL_SUBNAV_SECTIONS = [
  { id: "p-avail", key: "availability" },
  { id: "p-about", key: "overview" },
  { id: "p-loc", key: "location" },
  { id: "p-design", key: "design" },
  { id: "p-master", key: "masterplan" },
  { id: "p-amen", key: "amenities" },
  { id: "p-tour", key: "tour360" },
  { id: "p-units", key: "units" },
  { id: "p-plan", key: "floorPlan" },
  { id: "p-register", key: "register" },
] as const;

const SALEEL_HERO_SLIDES: readonly AssetKey[] = [
  "ext_wide",
  "living",
  "roof",
  "ext_night",
] as const;

export interface SaleelUnitSummary {
  minPrice: number | null;
  minBeds: number;
  maxBeds: number;
  minArea: number;
  maxArea: number;
}

export interface SaleelHeroAndSubnavProps {
  project: ProjectComputed;
  stats: ProjectStats;
  unitSummary: SaleelUnitSummary;
  activeSection: string;
  onScrollToSection: (id: string) => void;
  onOpenRegister: (interest?: string, projectId?: string) => void;
}

export function SaleelHeroAndSubnav({
  project,
  stats,
  unitSummary,
  activeSection,
  onScrollToSection,
  onOpenRegister,
}: SaleelHeroAndSubnavProps) {
  const tSaleel = useTranslations("Saleel");
  const tCommon = useTranslations("Common");

  const [heroSlide, setHeroSlide] = React.useState(0);
  const [heroPaused, setHeroPaused] = React.useState(false);

  const navScrollRef = React.useRef<HTMLDivElement | null>(null);
  const tabRefs = React.useRef<Record<string, HTMLAnchorElement | null>>({});

  const advanceHeroSlide = React.useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    setHeroSlide((prev) => (prev + 1) % SALEEL_HERO_SLIDES.length);
  }, []);

  React.useEffect(() => {
    const container = navScrollRef.current;
    const activeEl = tabRefs.current[activeSection];
    if (!container || !activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const tabRect = activeEl.getBoundingClientRect();
    const delta =
      tabRect.left +
      tabRect.width / 2 -
      (containerRect.left + containerRect.width / 2);

    container.scrollBy({ left: delta, behavior: "smooth" });
  }, [activeSection]);

  return (
    <>
      {/* Hero with Crossfade Slider */}
      <section className="relative flex min-h-[min(86vh,760px)] items-end overflow-hidden bg-ink text-white md:sticky md:top-[68px] md:z-0">
        {SALEEL_HERO_SLIDES.map((slideKey, idx) => {
          const isActive = idx === heroSlide;
          return (
            <div
              key={slideKey}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 transition-all duration-1000 ease-[var(--ease)]",
                isActive
                  ? heroPaused
                    ? "opacity-100 scale-[1.03]"
                    : "opacity-100 scale-100"
                  : "pointer-events-none opacity-0 scale-[1.06]",
              )}
            >
              <Image
                src={ASSETS[slideKey].src}
                alt={isActive ? tSaleel("hero.title") : ""}
                fill
                priority={idx === 0}
                sizes="100vw"
                style={{
                  animationPlayState: heroPaused ? "paused" : "running",
                }}
                className={cn("object-cover", isActive && "animate-kb")}
              />
            </div>
          );
        })}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-b from-[rgba(20,17,13,0.35)] via-[rgba(20,17,13,0.32)] to-[rgba(20,17,13,0.86)] transition-opacity duration-500",
            heroPaused && "opacity-85",
          )}
        />
        <div className="wrap relative z-10 w-full py-18">
          {project.logo && (
            <RevealOnScroll>
              <Image
                src={ASSETS[project.logo].src}
                alt={tSaleel("hero.title")}
                width={ASSETS[project.logo].width}
                height={ASSETS[project.logo].height}
                priority
                className="mb-5.5 h-24 w-auto drop-shadow-[0_2px_14px_rgba(0,0,0,0.35)]"
              />
            </RevealOnScroll>
          )}
          <RevealOnScroll delay={80}>
            <div className="kicker text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
              {tSaleel("hero.kicker")}
            </div>
          </RevealOnScroll>
          <RevealOnScroll delay={120}>
            <h1 className="mt-3.5 mb-4 max-w-[15ch] text-[clamp(34px,5.4vw,64px)] font-light ltr:tracking-[0.02em] rtl:tracking-normal leading-[1.2]">
              {tSaleel("hero.title")}
            </h1>
          </RevealOnScroll>
          <RevealOnScroll delay={260}>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                variant="light"
                onClick={() => onScrollToSection("p-units")}
              >
                <span>{tSaleel("hero.viewAvailableUnits")}</span>
              </Button>
              <Button
                variant="ghost"
                onClick={() => onOpenRegister("interest", "saleel")}
                className="border-white text-white hover:border-white hover:bg-white hover:text-ink"
              >
                {tSaleel("hero.bookVisit")}
              </Button>
              <Button
                variant="ghost"
                onClick={() => onOpenRegister("brochure", "saleel")}
                className="border-white text-white hover:border-white hover:bg-white hover:text-ink"
              >
                <Download className="size-4.5" />
                <span>{tSaleel("hero.downloadBrochure")}</span>
              </Button>
            </div>
          </RevealOnScroll>

          <div className="mt-10 flex justify-center">
            <div
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocusCapture={() => setHeroPaused(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setHeroPaused(false);
                }
              }}
              className="inline-flex items-center justify-center gap-2.5 py-1"
            >
              {SALEEL_HERO_SLIDES.map((slideKey, idx) => {
                const isActive = idx === heroSlide;
                return (
                  <button
                    key={slideKey}
                    type="button"
                    onClick={() => setHeroSlide(idx)}
                    aria-label={`${idx + 1} / ${SALEEL_HERO_SLIDES.length}`}
                    aria-pressed={isActive}
                    className="group relative flex h-5 items-center cursor-pointer"
                  >
                    <span
                      className={cn(
                        "relative block h-[3px] overflow-hidden rounded-none transition-all duration-300 group-hover:h-[5px]",
                        isActive
                          ? "w-14 bg-white/30 group-hover:bg-white/50 sm:w-16"
                          : "w-6 bg-white/35 group-hover:w-8 group-hover:bg-white/75 sm:w-8 sm:group-hover:w-10",
                      )}
                    >
                      {isActive && (
                        <span
                          key={`${heroSlide}-${slideKey}`}
                          onAnimationEnd={advanceHeroSlide}
                          style={{
                            animationPlayState: heroPaused ? "paused" : "running",
                          }}
                          className="block h-full w-full bg-white animate-tab-fill"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6-column Key Info Bar (Curtain Base) */}
      <div className="relative z-10 bg-ink text-white shadow-[0_-18px_48px_rgba(0,0,0,0.28)]">
        <div className="wrap grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          <div className="flex flex-col gap-1.5 py-6.5 pe-4.5">
            <small className="text-[15px] sm:text-[16px] font-medium text-white">
              {tSaleel("kinfo.startingFrom")}
            </small>
            <b className="text-[13.5px] sm:text-[15px] font-normal leading-tight text-hl">
              {unitSummary.minPrice !== null ? (
                <CurrencyDisplay amount={unitSummary.minPrice} />
              ) : (
                "—"
              )}
            </b>
          </div>
          <div className="flex flex-col gap-1.5 border-s border-dl px-4.5 py-6.5">
            <small className="text-[15px] sm:text-[16px] font-medium text-white">
              {tSaleel("kinfo.bedrooms")}
            </small>
            <b className="text-[13.5px] sm:text-[15px] font-normal leading-tight text-hl">
              {unitSummary.minBeds} – {unitSummary.maxBeds}
            </b>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-dl py-6.5 pe-4.5 sm:border-t-0 sm:border-s sm:px-4.5">
            <small className="text-[15px] sm:text-[16px] font-medium text-white">
              {tSaleel("kinfo.areas")}
            </small>
            <b className="text-[13.5px] sm:text-[15px] font-normal leading-tight text-hl">
              {unitSummary.minArea} – {unitSummary.maxArea}{" "}
              {tCommon("units.sqm")}
            </b>
          </div>
          <div className="flex flex-col gap-1.5 border-s border-t border-dl px-4.5 py-6.5 sm:border-s-0 lg:border-s lg:border-t-0">
            <small className="text-[15px] sm:text-[16px] font-medium text-white">
              {tSaleel("kinfo.availableUnits")}
            </small>
            <b className="text-[13.5px] sm:text-[15px] font-normal leading-tight text-hl">
              {stats.avail} / {stats.total}
            </b>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-dl py-6.5 pe-4.5 sm:border-s sm:px-4.5 lg:border-t-0">
            <small className="text-[15px] sm:text-[16px] font-medium text-white">
              {tSaleel("kinfo.delivery")}
            </small>
            <b className="text-[13.5px] sm:text-[15px] font-normal leading-tight text-hl">
              {tCommon(`deliveryStatuses.${project.deliv}`)} · {project.year}
            </b>
          </div>
          <div className="flex flex-col gap-1.5 border-s border-t border-dl px-4.5 py-6.5 lg:border-t-0">
            <small className="text-[15px] sm:text-[16px] font-medium text-white">
              {tSaleel("kinfo.location")}
            </small>
            <b className="text-[13.5px] sm:text-[15px] font-normal leading-tight text-hl">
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
        <div
          ref={navScrollRef}
          className="wrap flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-3.5 py-4 text-[13px] font-medium text-accent transition-colors hover:text-accent-d"
          >
            <ArrowLeft className="size-3.5 rtl:rotate-180" />
            <span>{tSaleel("subnav.allProjects")}</span>
          </Link>
          {SALEEL_SUBNAV_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection(item.id);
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
    </>
  );
}
