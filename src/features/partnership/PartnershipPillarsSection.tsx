import { useTranslations } from "next-intl";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";

const PILLAR_KEYS = ["expertise", "transparency", "longTerm"] as const;

/**
 * Value pillars section explaining why partners collaborate with Yumn.
 */
export function PartnershipPillarsSection() {
  const t = useTranslations("PartnershipPage");

  return (
    <section className="bg-white py-16 lg:py-[120px]">
      <div className="mx-auto flex w-full max-w-[1252px] flex-col gap-12 px-6 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
        <div className="w-full lg:max-w-[395px]">
          <span className="text-[13px] font-normal leading-[19.5px] ltr:tracking-[0.325px] rtl:tracking-normal text-[#777777]">
            {t("pillarsEyebrow")}
          </span>

          <h2 className="mt-5 text-[30px] font-normal leading-[1.39] text-black sm:text-[36px] lg:leading-[50px]">
            {t("pillarsTitle")}
          </h2>
        </div>

        <div className="grid w-full grid-cols-1 gap-10 sm:grid-cols-3 lg:max-w-[727px]">
          {PILLAR_KEYS.map((key, idx) => (
            <RevealOnScroll key={key} delay={idx * 80}>
              <div className="flex flex-col items-start">
                <span className="text-[11px] font-normal leading-[16.5px] text-[#777777]">
                  {t(`pillars.${key}.number`)}
                </span>

                <h3 className="mt-1.5 text-[18px] font-medium leading-[27px] text-black">
                  {t(`pillars.${key}.title`)}
                </h3>

                <p className="mt-3 text-[15px] font-light leading-[28.5px] text-[#777777]">
                  {t(`pillars.${key}.description`)}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
