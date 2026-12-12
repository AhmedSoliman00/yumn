import Image from "next/image";
import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ASSETS } from "@/lib/data/assets";

/**
 * Editorial CEO Message section with bilingual placeholder copy and portrait frame.
 * Swap `ASSETS.about_leadership` (or add a dedicated CEO portrait key) and `AboutPage.ceoMessage` copy when supplied.
 */
export function AboutCeoMessageSection() {
  const t = useTranslations("AboutPage.ceoMessage");

  return (
    <section className="bg-[#fff9f3] py-16 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1252px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-14">
        <RevealOnScroll variant="curtain" className="lg:col-span-5">
          {/* Portrait container — ready to replace with final CEO headshot */}
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden border-[14px] border-[#f7e3ce] bg-stone sm:border-[20px]">
            <Image
              src={ASSETS.about_leadership.src}
              alt={t("imageAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
            />
          </div>
        </RevealOnScroll>

        <RevealOnScroll
          delay={100}
          className="flex flex-col items-center text-center sm:items-start sm:text-start lg:col-span-7"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-block h-px w-8 bg-[#a2d5c6]"
            />
            <span className="text-[12px] font-normal leading-[21.6px] text-black">
              {t("eyebrow")}
            </span>
          </div>

          <Quote
            className="mt-5 size-8 text-accent opacity-70"
            strokeWidth={1.5}
            aria-hidden="true"
          />

          <h2 className="mt-3 text-[26px] font-medium leading-[1.5] text-black sm:text-[34px] lg:text-[38px]">
            {t("title")}
          </h2>

          <div className="mt-5 flex max-w-[58ch] flex-col gap-4 text-[15px] font-normal leading-[1.9] text-[#60605d] sm:text-[16px]">
            <p className="m-0">{t("p1")}</p>
            <p className="m-0">{t("p2")}</p>
          </div>

          <div className="mt-7 border-t border-black/15 pt-5">
            <div className="text-[17px] font-medium text-black">
              {t("ceoName")}
            </div>
            <div className="mt-0.5 text-[13px] font-normal text-[#777777]">
              {t("ceoRole")}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
