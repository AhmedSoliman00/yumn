"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import { PARTNERS } from "@/lib/data/projects";
import type { ProjectCategoryStrict } from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { QuickSearchBar } from "./QuickSearchBar";

export interface HomeSectionsProps {
  categoryCounts: Record<ProjectCategoryStrict, number>;
}

const CATEGORY_TILES: { key: ProjectCategoryStrict; img: AssetKey }[] = [
  { key: "residential", img: "living" },
  { key: "commercial", img: "ext_dusk" },
  { key: "hospitality", img: "roof2" },
  { key: "mixed", img: "gym" },
];

export function HomeSections({ categoryCounts }: HomeSectionsProps) {
  const t = useTranslations("Home");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const { openRegister } = useAppState();

  const stats = [
    { target: 200000, suffix: "+", label: t("stats.sqmDeveloped") },
    { target: 55, suffix: "+", label: t("stats.projects") },
    { target: 700, suffix: "", label: t("stats.units") },
    { target: 3, suffix: "", label: t("stats.entities") },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="relative flex min-h-[min(86vh,760px)] items-end overflow-hidden bg-ink text-white">
        <Image
          src={ASSETS.ext_day.src}
          alt={t("hero.title")}
          fill
          priority
          sizes="100vw"
          className="object-cover animate-kb"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(20,17,13,0.3)_0%,rgba(20,17,13,0.28)_40%,rgba(20,17,13,0.84)_100%)]"
        />
        <div className="wrap relative z-[2] w-full py-[72px]">
          <RevealOnScroll>
            <div className="kicker text-hl">{t("hero.kicker")}</div>
          </RevealOnScroll>
          <RevealOnScroll delay={120}>
            <h1 className="mt-3.5 mb-4 max-w-[15ch] text-[clamp(34px,5.4vw,64px)] font-normal leading-[1.25]">
              {t("hero.title")}
            </h1>
          </RevealOnScroll>
          <RevealOnScroll delay={240}>
            <p className="mb-7 max-w-[52ch] text-base text-[#ece6da]">
              {t("hero.subtitle")}
            </p>
          </RevealOnScroll>
          <RevealOnScroll delay={360}>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="light">
                <Link href="/projects">
                  <span>{t("hero.exploreProjects")}</span>
                  <ArrowRight className="size-[18px] rtl:rotate-180" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="border-white text-white hover:border-white hover:bg-white hover:text-ink"
              >
                <Link href="/units">{t("hero.findUnit")}</Link>
              </Button>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Quick Search */}
      <QuickSearchBar />

      {/* Featured Project Split (Saleel Al Taawun) */}
      <section className="py-[88px]">
        <div className="wrap grid grid-cols-1 items-center gap-7 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <RevealOnScroll>
            <div className="group relative aspect-[4/3] overflow-hidden rounded-[var(--r)] bg-stone">
              <Image
                src={ASSETS.ext_wide.src}
                alt={t("featured.title")}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover transition-transform duration-[1200ms] ease-[var(--ease)] group-hover:scale-105"
              />
            </div>
          </RevealOnScroll>
          <div>
            <RevealOnScroll>
              <div className="kicker">{t("featured.kicker")}</div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <h2 className="mt-2.5 mb-3.5 text-[clamp(28px,3.4vw,42px)] font-medium leading-[1.25] text-ink">
                {t("featured.title")}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <p className="max-w-[62ch] text-base text-ink2">
                {t("featured.subtitle")}
              </p>
            </RevealOnScroll>
            <RevealOnScroll delay={300}>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/projects/saleel">
                    <span>{t("featured.discoverProject")}</span>
                    <ArrowRight className="size-[18px] rtl:rotate-180" />
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/projects/saleel#p-units">
                    {t("featured.projectUnits")}
                  </Link>
                </Button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="bg-sand py-[88px]">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={t("categories.kicker")}
              title={t("categories.title")}
            />
          </RevealOnScroll>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATEGORY_TILES.map((cat, index) => (
              <RevealOnScroll key={cat.key} delay={index * 90}>
                <Link
                  href={`/projects?cat=${cat.key}`}
                  className="group relative flex aspect-[3/4] items-end overflow-hidden rounded-[var(--r)] bg-ink p-5 text-white"
                >
                  <Image
                    src={ASSETS[cat.img].src}
                    alt={tCommon(`categories.${cat.key}`)}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover opacity-86 transition-[transform,opacity] duration-[1100ms] ease-[var(--ease)] group-hover:scale-108 group-hover:opacity-100"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(20,17,13,0.85))] transition-opacity duration-400"
                  />
                  <div className="relative z-[2] transition-transform duration-[450ms] ease-[var(--ease)] group-hover:-translate-y-1.5">
                    <h3 className="text-[20px] font-medium leading-[1.25]">
                      {tCommon(`categories.${cat.key}`)}
                    </h3>
                    <small className="mt-1 flex items-center gap-1.5 text-xs text-hl opacity-90 transition-all duration-[450ms] ease-[var(--ease)] md:translate-y-1.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                      <span>
                        {t("categories.projectsCount", {
                          count: categoryCounts[cat.key],
                        })}
                      </span>
                      <ArrowRight className="size-3.5 rtl:rotate-180" />
                    </small>
                  </div>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Stats Band */}
      <section className="bg-ink py-6 text-white">
        <div className="wrap grid grid-cols-2 md:grid-cols-4">
          {stats.map((stat, index) => (
            <RevealOnScroll
              key={stat.label}
              delay={index * 100}
              className={cn(
                "px-5 py-7 text-center",
                index % 2 === 1 && "border-s border-dl",
                index === 2 && "md:border-s md:border-dl",
              )}
            >
              <AnimatedCounter
                target={stat.target}
                suffix={stat.suffix}
                className="block text-[clamp(28px,3.4vw,44px)] font-normal leading-[1.2] text-hl"
              />
              <span className="mt-1 block text-[13px] text-[#cfc7ba]">
                {stat.label}
              </span>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Founder's Message */}
      <section id="h-founder" className="py-[88px]">
        <div className="wrap grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(240px,380px)_1fr] lg:gap-16">
          <RevealOnScroll>
            <div className="relative aspect-square overflow-hidden rounded-[var(--r)] bg-sand">
              <Image
                src={ASSETS.founder.src}
                alt={t("founder.name")}
                fill
                sizes="(max-width: 1024px) 100vw, 380px"
                className="object-cover"
              />
            </div>
          </RevealOnScroll>
          <div>
            <RevealOnScroll>
              <div className="kicker">{t("founder.kicker")}</div>
            </RevealOnScroll>
            <RevealOnScroll delay={120}>
              <blockquote className="mt-3.5 mb-7 text-[clamp(22px,2.6vw,34px)] font-normal leading-[1.6] text-ink">
                <span
                  aria-hidden="true"
                  className="block h-[34px] font-serif text-[72px] leading-[0.6] text-accent"
                >
                  “
                </span>
                <span>{t("founder.quote")}</span>
              </blockquote>
            </RevealOnScroll>
            <RevealOnScroll delay={240}>
              <div>
                <b className="block text-[17px] font-semibold text-ink">
                  {t("founder.name")}
                </b>
                <span className="text-sm text-mute">{t("founder.role")}</span>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Success Partners */}
      <section id="h-partners" className="bg-sand py-[88px]">
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={t("partners.kicker")}
              title={t("partners.title")}
              lead={t("partners.description")}
              className="mb-0"
            />
          </RevealOnScroll>
          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {PARTNERS.map((partner, index) => (
              <RevealOnScroll key={partner.id} delay={index * 70}>
                <div className="flex aspect-[3/2] items-center justify-center rounded-[var(--r)] border border-line bg-white p-[22px] transition-[border-color,transform] duration-300 hover:-translate-y-[3px] hover:border-ink">
                  <Image
                    src={ASSETS[partner.img].src}
                    alt={localized(partner, locale)}
                    width={ASSETS[partner.img].width}
                    height={ASSETS[partner.img].height}
                    className="h-auto w-auto max-h-full max-w-full object-contain"
                  />
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Split */}
      <section className="py-[88px]">
        <div className="wrap grid grid-cols-1 items-center gap-7 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <RevealOnScroll>
              <div className="kicker">{t("nextStep.kicker")}</div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <h2 className="mt-2.5 mb-3.5 text-[clamp(26px,3vw,38px)] font-medium leading-[1.25] text-ink">
                {t("nextStep.title")}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <p className="max-w-[62ch] text-base text-ink2">
                {t("nextStep.subtitle")}
              </p>
            </RevealOnScroll>
            <RevealOnScroll delay={300}>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button type="button" onClick={() => openRegister()}>
                  {t("nextStep.registerInterest")}
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/units">{t("nextStep.browseUnits")}</Link>
                </Button>
              </div>
            </RevealOnScroll>
          </div>
          <RevealOnScroll>
            <div className="group relative aspect-[4/3] overflow-hidden rounded-[var(--r)] bg-stone">
              <Image
                src={ASSETS.roof.src}
                alt={t("nextStep.title")}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover transition-transform duration-[1200ms] ease-[var(--ease)] group-hover:scale-105"
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </main>
  );
}
