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
import { MobileHorizontalCarousel } from "@/components/shared/MobileHorizontalCarousel";
import { PropertyCard } from "@/components/shared/PropertyCard";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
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
  const classes = cn(
    "inline-flex h-[54px] items-center justify-center border border-[#777777] bg-white px-[26px] text-[15px] font-normal text-[#242725] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] active:scale-[0.98] cursor-pointer",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      <span>{label}</span>
    </button>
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
  const partners = getPartners();

  return (
    <main className="bg-white">
      {/* 1. Hero Banner (Sticky Curtain Base) */}
      <section className="relative flex min-h-[540px] items-center overflow-hidden bg-black text-white sm:min-h-[660px] md:sticky md:top-[68px] md:z-0 lg:min-h-[737px]">
        <Image
          src={ASSETS.home_hero.src}
          alt={t("hero.titleLine1")}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center animate-kb"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/25"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1252px] px-5 py-16 sm:px-6 lg:py-24">
          <div className="max-w-[630px] text-center sm:text-start">
            <h1 className="text-[32px] font-normal leading-[1.35] text-white sm:text-[42px] lg:text-[48px] animate-up">
              <span className="block">{t("hero.titleLine1")}</span>
              <span className="block">{t("hero.titleLine2")}</span>
            </h1>

            <p className="mx-auto mt-5 max-w-[58ch] text-[14.5px] font-normal leading-[1.8] text-white/85 sm:mx-0 sm:text-[16px] animate-up">
              {t("hero.subtitle")}
            </p>

            <div className="mt-7 animate-up">
              <Link
                href="/projects"
                className="inline-flex h-[54px] w-full items-center justify-center bg-[#080a09] px-7 text-[14px] font-normal text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-accent hover:shadow-[0_10px_24px_rgba(0,0,0,0.22)] active:scale-[0.98] sm:w-auto sm:min-w-[190px]"
              >
                <span>{t("hero.exploreProjects")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curtain-Over Content */}
      <div className="relative z-10 bg-white shadow-[0_-18px_48px_rgba(0,0,0,0.14)]">
        {/* 2. Quick Search Panel */}
        <RevealOnScroll>
          <QuickSearchBar />
        </RevealOnScroll>

      {/* 3. Featured Project Spotlight (Saleel Al Taawun) */}
      <RevealOnScroll>
        <FeaturedProjectSpotlight />
      </RevealOnScroll>

      {/* 4. Available Projects Grid / Mobile Carousel */}
      <section className="mx-auto w-full max-w-[1252px] px-5 py-12 sm:px-6 lg:py-16">
        <RevealOnScroll>
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
            <div>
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
        </RevealOnScroll>

        <MobileHorizontalCarousel>
          {featuredProjects.map((project, index) => (
            <PropertyCard
              key={project.id}
              project={project}
              variant="grid"
              index={index}
            />
          ))}
        </MobileHorizontalCarousel>
      </section>

      {/* 5. Warm Stats Strip (Reused from About) */}
      <RevealOnScroll>
        <AboutStatsStrip />
      </RevealOnScroll>

      {/* 6. Development Sectors Bento */}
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
            <OutlineArrowCta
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
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 7. Explore Available Units */}
      <section className="mx-auto w-full max-w-[1252px] px-5 pb-16 sm:px-6 lg:pb-20">
        <RevealOnScroll>
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
            <div>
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
        </RevealOnScroll>

        <MobileHorizontalCarousel>
          {featuredUnits.map((unit, index) => (
            <UnitCard key={unit.id} unit={unit} variant="grid" index={index} />
          ))}
        </MobileHorizontalCarousel>
      </section>

      {/* 8. About Intro Split (#fff9f3) */}
      <section className="bg-[#fff9f3] py-16 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1252px] grid-cols-1 items-center gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-14">
          <RevealOnScroll className="flex flex-col items-center text-center sm:items-start sm:text-start lg:col-span-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-px w-8 bg-[#a2d5c6]"
              />
              <span className="text-[13px] font-normal ltr:tracking-wide rtl:tracking-normal text-[#5f5f5f]">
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
          </RevealOnScroll>

          <RevealOnScroll
            variant="curtain"
            delay={120}
            className="grid grid-cols-12 items-start gap-4 lg:col-span-7"
          >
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
          </RevealOnScroll>
        </div>
      </section>

      {/* 9. Your Journey: From Discovery to Registering Interest */}
      <section className="bg-[#faf1e6]/30 py-14 lg:py-16">
        <div className="mx-auto w-full max-w-[1252px] px-5 sm:px-6">
          <RevealOnScroll>
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
              <div>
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
                onClick={() => openRegister("interest")}
                className="w-full bg-transparent sm:w-auto"
              />
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {JOURNEY_STEPS.map((stepKey, idx) => (
              <RevealOnScroll key={stepKey} delay={idx * 90}>
                <div className="flex flex-col gap-3 text-center sm:text-start">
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
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 10. News & Insights */}
      <section className="mx-auto w-full max-w-[1252px] px-5 py-16 sm:px-6 lg:py-20">
        <RevealOnScroll>
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
            <div>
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
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {latestNews.map((article, idx) => (
            <RevealOnScroll key={article.slug} delay={idx * 80} className="h-full">
              <NewsCard
                article={article}
                locale={locale}
                categoryLabel={tNews(`categories.${article.category}`)}
                readArticleLabel={tNews("readArticle")}
                layout="grid"
              />
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 11. Partners Infinite Marquee Slider (no dots) */}
      <section className="mx-auto w-full max-w-[1252px] px-5 pb-16 sm:px-6 lg:pb-20">
        <RevealOnScroll>
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
            <div>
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
        </RevealOnScroll>

        <div
          dir="ltr"
          className="mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        >
          <div className="flex w-max items-center animate-marquee">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1}
                className="flex shrink-0 items-center gap-10 pe-10 sm:gap-16 sm:pe-16"
              >
                {partners.map((partner) => (
                  <div
                    key={`${dupIdx}-${partner.id}`}
                    className="flex h-[84px] w-[140px] shrink-0 items-center justify-center p-2 opacity-90 transition-opacity hover:opacity-100 sm:w-[160px]"
                  >
                    <Image
                      src={ASSETS[partner.img].src}
                      alt={dupIdx === 0 ? localized(partner, locale) : ""}
                      width={ASSETS[partner.img].width}
                      height={ASSETS[partner.img].height}
                      className="h-auto max-h-[56px] w-auto max-w-full object-contain sm:max-h-[64px] sm:max-w-[140px]"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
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
            className="mt-7 inline-flex h-[54px] items-center justify-center border border-white bg-white px-7 text-[14px] font-normal text-black transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.2)] active:scale-[0.98]"
          >
            <span>{t("cityBanner.cta")}</span>
          </Link>
        </div>
      </section>
      </div>
    </main>
  );
}
