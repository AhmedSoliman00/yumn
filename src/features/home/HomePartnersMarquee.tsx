"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { OutlineActionButton } from "@/components/shared/OutlineActionButton";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ASSETS } from "@/lib/data/assets";
import { getPartners } from "@/lib/data/repository";
import type { Locale } from "@/lib/data/types";
import { localized } from "@/lib/utils";

/**
 * Infinite continuous logo marquee showcasing Yumn's development partners.
 */
export function HomePartnersMarquee() {
  const t = useTranslations("Home");
  const locale = useLocale() as Locale;
  const partners = getPartners();

  return (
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
          <OutlineActionButton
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
  );
}
