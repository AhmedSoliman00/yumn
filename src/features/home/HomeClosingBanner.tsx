"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";

/**
 * Full-bleed closing partnership callout banner on the Home page.
 */
export function HomeClosingBanner() {
  const t = useTranslations("Home");

  return (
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
  );
}
