"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { OutlineActionButton } from "@/components/shared/OutlineActionButton";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { ASSETS } from "@/lib/data/assets";

const JOURNEY_STEPS = ["step1", "step2", "step3"] as const;

/**
 * Editorial About Intro split banner and 3-step ownership journey on the Home page.
 */
export function HomeAboutAndJourney() {
  const t = useTranslations("Home");
  const { openRegister } = useAppState();

  return (
    <>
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
              <OutlineActionButton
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
              <OutlineActionButton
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
    </>
  );
}
