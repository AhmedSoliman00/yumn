"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { OutlineActionButton } from "@/components/shared/OutlineActionButton";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { Link } from "@/i18n/navigation";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import type { ProjectCategoryStrict } from "@/lib/data/types";
import { cn } from "@/lib/utils";

interface SectorTileConfig {
  key: ProjectCategoryStrict;
  img: AssetKey;
  gridClass: string;
}

const SECTOR_TILES: readonly SectorTileConfig[] = [
  {
    key: "residential",
    img: "home_sector_residential",
    gridClass: "lg:col-span-6 lg:row-span-2 min-h-[300px] lg:h-[760px]",
  },
  {
    key: "commercial",
    img: "home_sector_commercial",
    gridClass: "lg:col-span-6 min-h-[260px] lg:h-[372px]",
  },
  {
    key: "hospitality",
    img: "home_sector_hospitality",
    gridClass: "lg:col-span-3 min-h-[260px] lg:h-[372px]",
  },
  {
    key: "mixed",
    img: "home_sector_mixed",
    gridClass: "lg:col-span-3 min-h-[260px] lg:h-[372px]",
  },
] as const;

/**
 * Real estate development sectors bento grid on the Home page.
 */
export function HomeSectorsBento() {
  const t = useTranslations("Home");

  return (
    <section className="mx-auto w-full max-w-[1252px] px-5 py-16 sm:px-6 lg:py-20">
      <RevealOnScroll>
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
          <div>
            <span className="block text-[14px] font-normal text-black">
              {t("sectors.eyebrow")}
            </span>
            <h2 className="mt-2 text-[28px] font-normal leading-[1.4] text-black sm:text-[34px]">
              <span>{t("sectors.titlePrimary")} </span>
              <span className="text-[#777777]">
                {t("sectors.titleSecondary")}
              </span>
            </h2>
            <p className="mt-2 max-w-[56ch] text-[14px] font-normal leading-[1.7] text-[#5f5f5f]">
              {t("sectors.subtitle")}
            </p>
          </div>
          <OutlineActionButton
            label={t("sectors.viewAll")}
            href="/projects"
            className="w-full sm:w-auto"
          />
        </div>
      </RevealOnScroll>

      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {SECTOR_TILES.map((sector, idx) => (
          <RevealOnScroll
            key={sector.key}
            delay={idx * 80}
            className={sector.gridClass}
          >
            <Link
              href={`/projects?cat=${sector.key}`}
              className="group relative flex h-full w-full items-end overflow-hidden bg-black text-white"
            >
              <Image
                src={ASSETS[sector.img].src}
                alt={t(`sectors.items.${sector.key}.title`)}
                fill
                sizes={
                  sector.key === "residential" || sector.key === "commercial"
                    ? "(max-width: 1024px) 100vw, 50vw"
                    : "(max-width: 1024px) 100vw, 25vw"
                }
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <div className="relative z-10 w-full p-6 text-start sm:p-8">
                <h3
                  className={cn(
                    "font-medium leading-[1.3] text-white",
                    sector.key === "residential"
                      ? "text-[30px] sm:text-[36px]"
                      : "text-[24px]",
                  )}
                >
                  {t(`sectors.items.${sector.key}.title`)}
                </h3>
                <p className="mt-2 max-w-[30ch] text-[14px] font-light leading-[1.7] text-white/80">
                  {t(`sectors.items.${sector.key}.description`)}
                </p>
                <span className="mt-4 inline-flex items-center gap-2.5 text-[14px] font-light text-white">
                  <span>{t("sectors.viewProjects")}</span>
                  <Image
                    src="/icons/arrow-left-white.svg"
                    alt=""
                    width={16}
                    height={16}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-200 group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
