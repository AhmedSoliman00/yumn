"use client";

import * as React from "react";
import Image from "next/image";
import { ExternalLink, KeyRound, Leaf, ShieldCheck, Sparkles, Sun, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import type { LightboxItem } from "@/features/app-state/AppStateProvider";
import { ASSETS } from "@/lib/data/assets";
import {
  getSaleelAmenities,
  getSaleelDistances,
  getSaleelGallery,
} from "@/lib/data/repository";
import type {
  AmenityIcon,
  ProjectComputed,
  ProjectStats,
} from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";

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

export interface SaleelOverviewAndMediaProps {
  project: ProjectComputed;
  stats: ProjectStats;
  onScrollToSection: (id: string) => void;
  onOpenRegister: (interest?: string, projectId?: string) => void;
  onOpenLightbox: (items: LightboxItem[], index: number, solo?: boolean) => void;
}

export function SaleelOverviewAndMedia({
  project,
  stats,
  onScrollToSection,
  onOpenRegister,
  onOpenLightbox,
}: SaleelOverviewAndMediaProps) {
  const locale = useLocale();
  const tSaleel = useTranslations("Saleel");
  const tListings = useTranslations("Listings");

  const distances = React.useMemo(() => getSaleelDistances(), []);
  const gallery = React.useMemo(() => getSaleelGallery(), []);
  const amenities = React.useMemo(() => getSaleelAmenities(), []);

  const galleryItems: LightboxItem[] = React.useMemo(
    () =>
      gallery.map((item) => {
        const label = localized(item, locale);
        return {
          src: ASSETS[item.img].src,
          alt: label,
          caption: label,
        };
      }),
    [gallery, locale],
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

  const projectName = localized(project, locale);
  const embedMapUrl = `https://maps.google.com/maps?q=${project.lat},${project.lon}&hl=${locale}&z=15&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${project.lat},${project.lon}`;

  const donutStrokeDash = `${((stats.spct / 100) * DONUT_CIRCUMFERENCE).toFixed(1)} ${DONUT_CIRCUMFERENCE.toFixed(1)}`;

  return (
    <>
      {/* Availability Section (#p-avail) */}
      <section id="p-avail" className="relative z-10 scroll-mt-[126px] bg-sand py-14">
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

      {/* Discover Saleel (#p-about) */}
      <section id="p-about" className="relative z-10 scroll-mt-[126px] bg-white py-22">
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

      {/* Location (#p-loc) */}
      <section id="p-loc" className="relative z-10 scroll-mt-[126px] bg-sand py-22">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <RevealOnScroll>
            <div className="w-full">
              <div className="relative aspect-square w-full min-h-[320px] overflow-hidden border border-line bg-[#eef0ed]">
                <iframe
                  src={embedMapUrl}
                  title={projectName}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="size-full border-0"
                  allowFullScreen
                />
                <a
                  href={externalMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex absolute bottom-4 end-4 z-10 min-h-[44px] items-center gap-2 border border-black bg-white px-4 py-2 text-[13px] font-medium text-black shadow-md transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-black hover:text-white"
                >
                  <span>{tListings("map.openInGoogleMaps")}</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
              <a
                href={externalMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-black bg-white px-4 py-2 text-[13px] font-medium text-black transition-colors hover:bg-black hover:text-white sm:hidden"
              >
                <span>{tListings("map.openInGoogleMaps")}</span>
                <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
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
                {distances.map((item, idx) => (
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
      <section id="p-design" className="relative z-10 scroll-mt-[126px] bg-white py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("design.kicker")}
              title={tSaleel("design.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <div className="grid grid-cols-2 auto-rows-[160px] gap-3 md:grid-cols-4 md:auto-rows-[210px]">
              {gallery.map((item, idx) => {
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
                    onClick={() => onOpenLightbox(galleryItems, idx)}
                    aria-label={label}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-none bg-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      spanClass,
                    )}
                  >
                    <Image
                      src={ASSETS[item.img].src}
                      alt={label}
                      fill
                      sizes={
                        idx === 0 || idx === 5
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
      <section id="p-master" className="relative z-10 scroll-mt-[126px] bg-sand py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("masterplan.kicker")}
              title={tSaleel("masterplan.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll variant="curtain" delay={100}>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox(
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
              className="group block w-full cursor-zoom-in overflow-hidden rounded-none border border-line bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
      <section id="p-amen" className="relative z-10 scroll-mt-[126px] bg-white py-22">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("amenities.kicker")}
              title={tSaleel("amenities.title")}
            />
          </RevealOnScroll>

          <div className="grid grid-cols-1 gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
            {amenities.map((amenity, idx) => {
              const Icon = AMENITY_ICON_MAP[amenity.icon];
              return (
                <RevealOnScroll key={amenity.id} delay={idx * 70} className="bg-white">
                  <div className="group h-full bg-white px-6 py-7 transition-colors duration-300 hover:bg-ink hover:text-white">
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
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* 360° Tour CTA (#p-tour) */}
      <section id="p-tour" className="relative z-10 scroll-mt-[126px] bg-white py-14">
        <div className="wrap">
          <RevealOnScroll>
            <div className="group relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-none bg-ink text-center text-white">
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
                  onClick={() => onOpenRegister("tour", "saleel")}
                >
                  {tSaleel("tour360.cta")}
                </Button>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
