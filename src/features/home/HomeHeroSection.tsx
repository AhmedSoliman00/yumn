"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";

/**
 * Sticky full-bleed hero banner at the top of the Home page.
 */
export function HomeHeroSection() {
  const t = useTranslations("Home");

  return (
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
  );
}
