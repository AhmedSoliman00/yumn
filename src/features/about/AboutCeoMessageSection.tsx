import Image from "next/image";
import { Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ASSETS } from "@/lib/data/assets";

/**
 * Editorial CEO Message section with bilingual copy and CEO portrait frame.
 */
export function AboutCeoMessageSection() {
  const t = useTranslations("AboutPage.ceoMessage");

  return (
    <section className="bg-[#fff9f3] py-16 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1252px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-14">
        <RevealOnScroll variant="curtain" className="lg:col-span-5">
          <div className="relative mx-auto aspect-square w-full max-w-[400px] overflow-hidden border-[14px] border-[#f7e3ce] bg-stone sm:border-[20px]">
            <Image
              src={ASSETS.founder.src}
              alt={t("imageAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 400px"
              className="object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"
            />
          </div>
        </RevealOnScroll>

        <RevealOnScroll
          delay={100}
          className="flex flex-col items-center text-center sm:items-start sm:text-start lg:col-span-7"
        >
          <span className="text-[12px] font-normal leading-[21.6px] text-black">
            {t("eyebrow")}
          </span>

          <Quote
            className="mt-5 size-8 text-accent opacity-70"
            strokeWidth={1.5}
            aria-hidden="true"
          />

          <blockquote className="mt-4 max-w-[34ch] text-[24px] font-medium leading-[1.6] text-black sm:text-[30px] lg:text-[34px]">
            {t("title")}
          </blockquote>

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
