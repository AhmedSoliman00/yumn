"use client";

import { useLocale, useTranslations } from "next-intl";
import { AboutStatsStrip } from "@/features/about/AboutStatsStrip";
import { NewsCard } from "@/features/news/NewsCard";
import type { NewsArticle } from "@/lib/data/news";
import type { Locale, ProjectComputed, Unit } from "@/lib/data/types";
import { MobileHorizontalCarousel } from "@/components/shared/MobileHorizontalCarousel";
import { OutlineActionButton } from "@/components/shared/OutlineActionButton";
import { PropertyCard } from "@/components/shared/PropertyCard";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { UnitCard } from "@/components/shared/UnitCard";
import { FeaturedProjectSpotlight } from "./FeaturedProjectSpotlight";
import { HomeAboutAndJourney } from "./HomeAboutAndJourney";
import { HomeClosingBanner } from "./HomeClosingBanner";
import { HomeHeroSection } from "./HomeHeroSection";
import { HomePartnersMarquee } from "./HomePartnersMarquee";
import { HomeSectorsBento } from "./HomeSectorsBento";
import { QuickSearchBar } from "./QuickSearchBar";

export interface HomeSectionsProps {
  featuredProjects: ProjectComputed[];
  featuredUnits: Unit[];
  latestNews: NewsArticle[];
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

  return (
    <main className="bg-white">
      <HomeHeroSection />

      {/* Curtain-Over Content */}
      <div className="relative z-10 bg-white shadow-[0_-18px_48px_rgba(0,0,0,0.14)]">
        <RevealOnScroll>
          <QuickSearchBar />
        </RevealOnScroll>

        <RevealOnScroll>
          <FeaturedProjectSpotlight />
        </RevealOnScroll>

        {/* Available Projects Grid / Mobile Carousel */}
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
              <OutlineActionButton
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

        <RevealOnScroll>
          <AboutStatsStrip />
        </RevealOnScroll>

        <HomeSectorsBento />

        {/* Explore Available Units */}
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
              <OutlineActionButton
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

        <HomeAboutAndJourney />

        {/* News & Insights */}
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
              <OutlineActionButton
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

        <HomePartnersMarquee />

        <HomeClosingBanner />
      </div>
    </main>
  );
}
