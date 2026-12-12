"use client";

import * as React from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Link } from "@/i18n/navigation";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import { cn } from "@/lib/utils";

const SALEEL_GALLERY: readonly AssetKey[] = [
  "home_saleel_1",
  "home_saleel_2",
  "home_saleel_3",
] as const;

/**
 * Featured development spotlight (Saleel Al Taawun) with interactive thumbnail gallery.
 */
export function FeaturedProjectSpotlight() {
  const t = useTranslations("Home.featured");
  const { openRegister } = useAppState();
  const [activeSlide, setActiveSlide] = React.useState(0);

  return (
    <section className="mx-auto w-full max-w-[1252px] px-5 pt-14 pb-16 sm:px-6 sm:pt-20 lg:pt-24">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Interactive Photo Gallery */}
        <div className="relative h-[380px] w-full overflow-hidden bg-stone sm:h-[500px] lg:col-span-7 lg:h-[602px]">
          <Link
            href="/projects/saleel"
            aria-label={t("title")}
            className="relative block h-full w-full"
          >
            {SALEEL_GALLERY.map((key, idx) => {
              const isActive = idx === activeSlide;
              return (
                <Image
                  key={key}
                  src={ASSETS[key].src}
                  alt={t("title")}
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className={cn(
                    "object-cover transition-all duration-700",
                    isActive
                      ? "opacity-100 scale-100"
                      : "pointer-events-none opacity-0 scale-[1.03]",
                  )}
                />
              );
            })}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
            />
          </Link>

          {/* Top Badges */}
          <div className="pointer-events-none absolute start-5 top-5 z-10 flex items-center gap-2.5 sm:start-6 sm:top-6">
            <Badge
              variant="solidOk"
              className="h-[36px] min-w-[100px] justify-center rounded-none px-3.5 text-[13.5px] font-normal"
            >
              {t("featuredBadge")}
            </Badge>
            <Badge
              variant="default"
              className="h-[36px] min-w-[100px] justify-center rounded-none bg-black/88 px-3.5 text-[13.5px] font-normal text-white backdrop-blur-md"
            >
              {t("residentialBadge")}
            </Badge>
          </div>

          {/* Bottom Step Caption + Thumbnails + Slide Counter */}
          <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col gap-3 sm:inset-x-6 sm:bottom-6">
            <Link
              href="/projects/saleel"
              className="inline-flex items-center gap-3 text-[15px] font-normal text-white transition-opacity hover:opacity-85"
            >
              <Image
                src="/icons/home-step.svg"
                alt=""
                width={29}
                height={29}
                aria-hidden="true"
                className="shrink-0 ltr:-scale-x-100"
              />
              <span>{t("stepCaption")}</span>
            </Link>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {SALEEL_GALLERY.map((key, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      onMouseEnter={() => setActiveSlide(idx)}
                      onFocus={() => setActiveSlide(idx)}
                      aria-label={t("thumbAria", { index: idx + 1 })}
                      aria-pressed={isActive}
                      className={cn(
                        "relative h-[50px] w-[62px] overflow-hidden p-[2px] transition-all sm:h-[58px] sm:w-[72px] cursor-pointer",
                        isActive
                          ? "border-2 border-[#a2d5c6] bg-black/20 opacity-100 scale-[1.03]"
                          : "border border-white/50 opacity-80 hover:opacity-100",
                      )}
                    >
                      <span className="relative block h-full w-full overflow-hidden">
                        <Image
                          src={ASSETS[key].src}
                          alt=""
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <span dir="ltr" className="text-[11px] font-normal text-white/80 tabular-nums">
                <strong className="text-[17px] font-normal text-white">
                  {`0${activeSlide + 1}`}
                </strong>
                {` / 0${SALEEL_GALLERY.length}`}
              </span>
            </div>
          </div>
        </div>

        {/* Project Copy & Actions */}
        <div className="flex flex-col items-start text-start lg:col-span-5 lg:ps-4">
          <div className="flex items-center gap-2 text-[13.5px] font-light text-[#777777]">
            <Image
              src="/icons/unit-pin.svg"
              alt=""
              width={15}
              height={15}
              aria-hidden="true"
              className="shrink-0 opacity-70"
            />
            <span>{t("location")}</span>
          </div>

          <h2 className="mt-3 text-[32px] font-medium leading-[1.3] text-black sm:text-[42px]">
            {t("title")}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-5 text-[15px] font-light text-[#777777]">
            <span className="inline-flex items-center gap-2">
              <Building2 className="size-4 text-[#777777]" aria-hidden="true" />
              <span>{t("kindLabel")}</span>
            </span>
            <span>{t("statusLabel")}</span>
          </div>

          <p className="mt-6 text-[15px] font-light leading-[1.95] text-[#5f5f5f] sm:text-[16px]">
            {t("subtitle")}
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
            <Link
              href="/projects/saleel"
              className="inline-flex h-[54px] shrink-0 items-center justify-center bg-black px-6 text-[14px] font-normal text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-accent hover:shadow-[0_10px_24px_rgba(0,0,0,0.16)] active:scale-[0.98] sm:flex-1"
            >
              <span>{t("viewProject")}</span>
            </Link>

            <button
              type="button"
              onClick={() => openRegister("interest", "saleel")}
              className="inline-flex h-[54px] items-center justify-center border border-[#242725] bg-white px-6 text-[14px] font-normal text-[#242725] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] active:scale-[0.98] sm:min-w-[160px] cursor-pointer"
            >
              {t("registerInterest")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
