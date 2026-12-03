"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import type { ProjectComputed, ProjectStats } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export const SALEEL_SUBNAV_SECTIONS = [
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

  return (
    <>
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
                onClick={() => onScrollToSection("p-units")}
              >
                <span>{tSaleel("hero.viewAvailableUnits")}</span>
                <ArrowRight className="size-4.5 rtl:rotate-180" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => onOpenRegister("visit", "saleel")}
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
              {tCommon(`deliveryStatuses.${project.deliv}`)} · {project.year}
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
          {SALEEL_SUBNAV_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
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
