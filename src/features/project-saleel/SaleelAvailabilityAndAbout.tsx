"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ASSETS } from "@/lib/data/assets";
import type { ProjectComputed, ProjectStats } from "@/lib/data/types";

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export interface SaleelAvailabilityAndAboutProps {
  project: ProjectComputed;
  stats: ProjectStats;
  onScrollToSection: (id: string) => void;
  onOpenRegister: (interest?: string, projectId?: string) => void;
}

/**
 * Saleel unit availability donut metrics (#p-avail) and editorial intro split (#p-about).
 */
export function SaleelAvailabilityAndAbout({
  project,
  stats,
  onScrollToSection,
  onOpenRegister,
}: SaleelAvailabilityAndAboutProps) {
  const tSaleel = useTranslations("Saleel");
  const donutStrokeDash = `${((stats.spct / 100) * DONUT_CIRCUMFERENCE).toFixed(1)} ${DONUT_CIRCUMFERENCE.toFixed(1)}`;

  return (
    <>
      <section
        id="p-avail"
        className="relative z-10 scroll-mt-[126px] bg-sand py-14"
      >
        <div className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <RevealOnScroll>
            <div className="flex flex-col items-center gap-7 rounded-none border border-line bg-white p-7 sm:flex-row">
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
                    <AnimatedCounter target={stats.spct} suffix="%" />
                  </span>
                  <small className="mt-1 max-w-[110px] text-xs font-semibold text-mute">
                    {tSaleel("availability.soldAndReserved")}
                  </small>
                </div>
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col divide-y divide-line">
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.totalUnits")}
                  </span>
                  <b className="text-xl text-ink">
                    <AnimatedCounter target={stats.total} />
                  </b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.available")}
                  </span>
                  <b className="text-xl text-ink">
                    <AnimatedCounter target={stats.avail} />
                  </b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.reserved")}
                  </span>
                  <b className="text-xl text-ink">
                    <AnimatedCounter target={stats.reserved} />
                  </b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.sold")}
                  </span>
                  <b className="text-xl text-ink">
                    <AnimatedCounter target={stats.sold} />
                  </b>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                  <span className="text-ink2">
                    {tSaleel("availability.constructionProgress")}
                  </span>
                  <b className="text-xl text-ink">
                    <AnimatedCounter target={project.prog} suffix="%" />
                  </b>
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
            <RevealOnScroll variant="curtain" delay={120}>
              <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                <Button onClick={() => onScrollToSection("p-units")}>
                  {tSaleel("availability.viewAllUnits")}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => onOpenRegister("interest", "saleel")}
                >
                  {tSaleel("availability.bookVisit")}
                </Button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <section
        id="p-about"
        className="relative z-10 scroll-mt-[126px] bg-white py-22"
      >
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

          <RevealOnScroll variant="curtain" delay={120}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-none bg-stone">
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
    </>
  );
}
