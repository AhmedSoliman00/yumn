"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { AboutStatsStrip } from "@/features/about/AboutStatsStrip";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { NewsCard } from "@/features/news/NewsCard";
import { Link } from "@/i18n/navigation";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import type { NewsArticle } from "@/lib/data/news";
import { getPartners } from "@/lib/data/repository";
import type {
  Locale,
  ProjectCategoryStrict,
  ProjectComputed,
  Unit,
} from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";
import { PropertyCard } from "@/components/shared/PropertyCard";
import { UnitCard } from "@/components/shared/UnitCard";
import { FeaturedProjectSpotlight } from "./FeaturedProjectSpotlight";
import { QuickSearchBar } from "./QuickSearchBar";

export interface HomeSectionsProps {
  featuredProjects: ProjectComputed[];
  featuredUnits: Unit[];
  latestNews: NewsArticle[];
}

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

const JOURNEY_STEPS = ["step1", "step2", "step3"] as const;

function OutlineArrowCta({
  label,
  href,
  onClick,
  className,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const content = (
    <>
      <span>{label}</span>
      <Image
        src="/icons/arrow-left-outline.svg"
        alt=""
        width={18}
        height={18}
        aria-hidden="true"
        className="shrink-0 transition-[filter,transform] group-hover:invert ltr:rotate-180"
      />
    </>
  );

  const classes = cn(
    "group inline-flex h-[54px] items-center justify-center gap-3 border border-[#777777] bg-white px-[22px] text-[15px] font-normal text-[#242725] transition-colors hover:border-[#242725] hover:bg-[#242725] hover:text-white cursor-pointer",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}

function MobileCarouselDots({ count }: { count: number }) {
  if (count <= 1) return null;
  return (
    <div
      aria-hidden="true"
      className="mt-5 flex items-center justify-center gap-1.5 lg:hidden"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-1.5 rounded-full transition-all",
            idx === 0 ? "w-5 bg-black" : "w-1.5 bg-black/20",
          )}
        />
      ))}
    </div>
  );
}

/**
 * Modular Home page matching both the Desktop and Mobile 390 Figma layouts.
 */
export function HomeSections({
  featuredProjects,
  featuredUnits,
  latestNews,
}: HomeSectionsProps) {
  const t = useTranslations("Home");
  const tNews = useTranslations("NewsPage");
  const locale = useLocale() as Locale;
  const { openRegister } = useAppState();

  return (
    <main className="bg-white">
      {/* 1. Hero Banner */}
      <section className="relative flex min-h-[540px] items-center overflow-hidden bg-black text-white sm:min-h-[660px] lg:min-h-[737px]">
        <Image
          src={ASSETS.home_hero.src}
          alt={t("hero.titleLine1")}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/25"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1252px] px-5 py-16 sm:px-6 lg:py-24">
          <div className="max-w-[630px] text-start">
            <h1 className="text-[32px] font-normal leading-[1.35] text-white sm:text-[42px] lg:text-[48px]">
              <span className="block">{t("hero.titleLine1")}</span>
              <span className="block">{t("hero.titleLine2")}</span>
            </h1>

            <p className="mt-5 max-w-[58ch] text-[14.5px] font-normal leading-[1.8] text-white/85 sm:text-[16px]">
              {t("hero.subtitle")}
            </p>

            <div className="mt-7">
              <Link
                href="/projects"
                className="inline-flex h-[54px] w-full items-center justify-center gap-3 bg-[#080a09] px-7 text-[14px] font-normal text-white transition-colors hover:bg-neutral-900 sm:w-auto sm:min-w-[190px]"
              >
                <span>{t("hero.exploreProjects")}</span>
                <Image
                  src="/icons/arrow-left-white.svg"
                  alt=""
                  width={18}
                  height={18}
                  aria-hidden="true"
                  className="shrink-0 ltr:rotate-180"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Search Panel */}
      <QuickSearchBar />

      {/* 3. Featured Project Spotlight (Saleel Al Taawun) */}
      <FeaturedProjectSpotlight />

      {/* 4. Available Projects Grid / Mobile Carousel */}
      <section className="mx-auto w-full max-w-[1252px] px-5 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <span className="block text-[14px] font-normal text-black">
              {t("availableProjects.eyebrow")}
            </span>
            <h2 className="mt-2 text-[28px] font-normal leading-[1.35] text-black sm:text-[36px]">
              {t("availableProjects.title")}
            </h2>
            <p className="mt-2 max-w-[54ch] text-[14px] font-normal leading-[1.7] text-[#5f5f5f]">
              {t("availableProjects.subtitle")}
            </p>
          </div>
          <OutlineArrowCta
            label={t("availableProjects.viewAll")}
            href="/projects"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="mt-9 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
          {featuredProjects.map((project, index) => (
            <div
              key={project.id}
              className="w-[85%] shrink-0 snap-start sm:w-[60%] lg:w-auto lg:shrink"
            >
              <PropertyCard project={project} variant="grid" index={index} />
            </div>
          ))}
        </div>
        <MobileCarouselDots count={featuredProjects.length} />
      </section>

      {/* 5. Warm Stats Strip (Reused from About) */}
      <AboutStatsStrip />

      {/* 6. Development Sectors Bento */}
      <section className="mx-auto w-full max-w-[1252px] px-5 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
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
          <OutlineArrowCta
            label={t("sectors.viewAll")}
            href="/projects"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {SECTOR_TILES.map((sector) => (
            <Link
              key={sector.key}
              href={`/projects?cat=${sector.key}`}
              className={cn(
                "group relative flex items-end overflow-hidden bg-black text-white",
                sector.gridClass,
              )}
            >
              <Image
                src={ASSETS[sector.img].src}
                alt={t(`sectors.items.${sector.key}.title`)}
                fill
                sizes={
                  sector.key === "residential"
                    ? "(max-width: 1024px) 100vw, 50vw"
                    : sector.key === "commercial"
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
          ))}
        </div>
      </section>

      {/* 7. Explore Available Units */}
      <section className="mx-auto w-full max-w-[1252px] px-5 pb-16 sm:px-6 lg:pb-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <span className="block text-[14px] font-normal text-black">
              {t("exploreUnits.eyebrow")}
            </span>
            <h2 className="mt-2 text-[28px] font-normal leading-[1.35] text-black sm:text-[36px]">
              {t("exploreUnits.title")}
            </h2>
          </div>
          <OutlineArrowCta
            label={t("exploreUnits.viewAll")}
            href="/units"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="mt-9 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
          {featuredUnits.map((unit, index) => (
            <div
              key={unit.id}
              className="w-[85%] shrink-0 snap-start sm:w-[60%] lg:w-auto lg:shrink"
            >
              <UnitCard unit={unit} variant="grid" index={index} />
            </div>
          ))}
        </div>
        <MobileCarouselDots count={featuredUnits.length} />
      </section>

      {/* 8. About Intro Split (#fff9f3) */}
      <section className="bg-[#fff9f3] py-16 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1252px] grid-cols-1 items-center gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col items-start text-start lg:col-span-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-px w-8 bg-[#a2d5c6]"
              />
              <span className="text-[13px] font-normal tracking-wide text-[#5f5f5f]">
                {t("aboutIntro.eyebrow")}
              </span>
            </div>

            <h2 className="mt-5 text-[30px] font-medium leading-[1.4] text-black sm:text-[38px] lg:text-[40px]">
              {t("aboutIntro.title")}
            </h2>

            <p className="mt-5 max-w-[46ch] text-[15px] font-light leading-[1.9] text-[#5f5f5f] sm:text-[17px]">
              {t("aboutIntro.description")}
            </p>

            <div className="mt-8 w-full sm:w-auto">
              <OutlineArrowCta
                label={t("aboutIntro.cta")}
                href="/about"
                className="w-full border-[#242725] bg-transparent sm:w-auto sm:min-w-[170px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-start gap-4 lg:col-span-7">
            <div className="relative col-span-7 h-[300px] overflow-hidden bg-[#e5e5e5] sm:h-[460px] lg:h-[540px]">
              <Image
                src={ASSETS.home_about_1.src}
                alt={t("aboutIntro.image1Alt")}
                fill
                sizes="(max-width: 1024px) 58vw, 420px"
                className="object-cover"
              />
            </div>
            <div className="col-span-5 pt-8 sm:pt-14">
              <div className="relative h-[220px] overflow-hidden bg-[#e5e5e5] sm:h-[340px] lg:h-[400px]">
                <Image
                  src={ASSETS.home_about_2.src}
                  alt={t("aboutIntro.image2Alt")}
                  fill
                  sizes="(max-width: 1024px) 42vw, 280px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Your Journey: From Discovery to Visit */}
      <section className="bg-[#faf1e6]/30 py-14 lg:py-16">
        <div className="mx-auto w-full max-w-[1252px] px-5 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="text-start">
              <span className="block text-[14px] font-normal text-black">
                {t("journey.eyebrow")}
              </span>
              <h2 className="mt-3 text-[28px] font-normal leading-[1.4] text-black sm:text-[36px]">
                {t("journey.title")}
              </h2>
              <p className="mt-2 max-w-[52ch] text-[14px] font-normal text-[#777777]">
                {t("journey.subtitle")}
              </p>
            </div>
            <OutlineArrowCta
              label={t("journey.cta")}
              onClick={() => openRegister("visit")}
              className="w-full rounded-[4px] bg-transparent sm:w-auto"
            />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {JOURNEY_STEPS.map((stepKey) => (
              <div
                key={stepKey}
                className="flex flex-col gap-3 text-start"
              >
                <span className="text-[24px] font-normal text-[#1f3b34] opacity-50 tabular-nums">
                  {t(`journey.steps.${stepKey}.number`)}
                </span>
                <h3 className="text-[22px] font-normal text-black sm:text-[24px]">
                  {t(`journey.steps.${stepKey}.title`)}
                </h3>
                <p className="text-[15px] font-normal leading-[1.8] text-[#777777] sm:text-[16px]">
                  {t(`journey.steps.${stepKey}.description`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. News & Insights */}
      <section className="mx-auto w-full max-w-[1252px] px-5 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <span className="block text-[14px] font-normal text-black">
              {t("newsSection.eyebrow")}
            </span>
            <h2 className="mt-2 text-[28px] font-normal leading-[1.4] text-black sm:text-[36px]">
              {t("newsSection.title")}
            </h2>
            <p className="mt-2 max-w-[56ch] text-[14px] font-normal text-[#777777]">
              {t("newsSection.subtitle")}
            </p>
          </div>
          <OutlineArrowCta
            label={t("newsSection.cta")}
            href="/news"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {latestNews.map((article) => (
            <NewsCard
              key={article.slug}
              article={article}
              locale={locale}
              categoryLabel={tNews(`categories.${article.category}`)}
              readArticleLabel={tNews("readArticle")}
              layout="grid"
            />
          ))}
        </div>
      </section>

      {/* 11. Partners Strip */}
      <section className="mx-auto w-full max-w-[1252px] px-5 pb-16 sm:px-6 lg:pb-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-start">
            <span className="block text-[14px] font-normal text-black">
              {t("partners.kicker")}
            </span>
            <h2 className="mt-2 text-[28px] font-normal leading-[1.4] text-black sm:text-[36px]">
              {t("partners.title")}
            </h2>
            <p className="mt-2 max-w-[54ch] text-[14px] font-normal text-[#777777]">
              {t("partners.description")}
            </p>
          </div>
          <OutlineArrowCta
            label={t("partners.cta")}
            href="/partnership"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="mt-10 grid grid-cols-2 items-center justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-5 lg:gap-12">
          {getPartners().map((partner) => (
            <div
              key={partner.id}
              className="flex h-[84px] w-full min-w-0 items-center justify-center overflow-hidden p-2 opacity-90 transition-opacity hover:opacity-100"
            >
              <Image
                src={ASSETS[partner.img].src}
                alt={localized(partner, locale)}
                width={ASSETS[partner.img].width}
                height={ASSETS[partner.img].height}
                className="h-auto max-h-[56px] w-auto max-w-full object-contain sm:max-h-[64px] sm:max-w-[140px]"
              />
            </div>
          ))}
        </div>
        <MobileCarouselDots count={3} />
      </section>

      {/* 12. Closing City Banner */}
      <section className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-black text-white lg:min-h-[487px]">
        <Image
          src={ASSETS.home_city_banner.src}
          alt={t("cityBanner.imageAlt")}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1f2f2a]/60 via-[#0e1916]/65 to-black/75"
        />

        <div className="relative z-10 mx-auto flex max-w-[680px] flex-col items-center px-5 py-16 text-center">
          <span className="text-[12px] font-normal leading-[21.6px] text-white/90">
            {t("cityBanner.eyebrow")}
          </span>
          <h2 className="mt-3 text-[32px] font-normal leading-[1.4] text-white sm:text-[44px] lg:text-[52px]">
            <span className="block">{t("cityBanner.titleLine1")}</span>
            <span className="block">{t("cityBanner.titleLine2")}</span>
          </h2>
          <p className="mt-4 text-[13.5px] font-light leading-[1.8] text-white/90 sm:text-[15px]">
            {t("cityBanner.subtitle")}
          </p>

          <Link
            href="/partnership"
            className="mt-7 inline-flex h-[54px] items-center justify-center gap-3 border border-white bg-white px-7 text-[14px] font-normal text-black transition-colors hover:bg-neutral-200"
          >
            <span>{t("cityBanner.cta")}</span>
            <Image
              src="/icons/arrow-left-outline.svg"
              alt=""
              width={18}
              height={18}
              aria-hidden="true"
              className="shrink-0 ltr:rotate-180"
            />
          </Link>
        </div>
      </section>
    </main>
  );
}
