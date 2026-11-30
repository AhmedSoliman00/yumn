import { useTranslations } from "next-intl";

/**
 * Closing brand philosophy statement split row.
 */
export function AboutPhilosophySection() {
  const t = useTranslations("AboutPage.philosophy");

  return (
    <section className="bg-white pt-14 pb-20 lg:pt-[112px] lg:pb-[100px]">
      <div className="mx-auto flex w-full max-w-[1252px] flex-col gap-8 px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-14">
        <h2 className="text-[28px] font-normal leading-[1.6] text-black sm:text-[36px] lg:leading-[59.4px]">
          <span className="text-[#777777]">{t("titleMuted")}</span>
          <br />
          <span>{t("titleMain")}</span>
        </h2>

        <p className="max-w-[650px] text-[19px] font-normal leading-[1.85] text-[#60605d] sm:text-[24px] lg:leading-[50px]">
          {t("body")}
        </p>
      </div>
    </section>
  );
}
