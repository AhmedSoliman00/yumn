import { useTranslations } from "next-intl";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";

const VALUE_KEYS = ["quality", "location", "value", "expertise"] as const;

/**
 * "Why Yumn?" values section with 2-column intro and 2x2 numbered grid.
 */
export function AboutValuesSection() {
  const t = useTranslations("AboutPage.values");

  return (
    <section className="bg-[#fff9f3] py-12 lg:py-[56px]">
      <div className="mx-auto flex w-full max-w-[1252px] flex-col gap-12 px-6 lg:flex-row lg:items-start lg:justify-between lg:gap-14">
        <div className="w-full lg:max-w-[420px]">
          <span className="text-[12px] font-normal leading-[21.6px] text-black">
            {t("eyebrow")}
          </span>

          <h2 className="mt-5 text-[32px] font-normal leading-[1.4] text-black sm:text-[43px] lg:leading-[70.95px]">
            <span>{t("titleLine1")}</span>
            <br />
            <span className="text-[#777777]">{t("titleLine2")}</span>
          </h2>

          <p className="mt-5 max-w-[310px] text-[14px] font-normal leading-[28.7px] text-[#60605d]">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-x-[45px] gap-y-10 sm:grid-cols-2 lg:max-w-[688px]">
          {VALUE_KEYS.map((key, idx) => (
            <RevealOnScroll key={key} delay={idx * 80}>
              <div className="flex flex-col items-start border-t-[0.8px] border-[#e5e5e1] pt-[18px]">
                <span className="text-[11px] font-normal leading-[16.5px] text-[#777777]">
                  {t(`items.${key}.number`)}
                </span>

                <h3 className="mt-3 text-[18px] font-medium leading-[31.5px] text-black">
                  {t(`items.${key}.title`)}
                </h3>

                <p className="mt-2.5 max-w-[290px] text-[12px] font-normal leading-[25.2px] text-[#60605d]">
                  {t(`items.${key}.description`)}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
