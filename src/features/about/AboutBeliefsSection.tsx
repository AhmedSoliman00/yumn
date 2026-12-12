import { useTranslations } from "next-intl";

/**
 * Vision and Mission split section under a centered editorial heading.
 */
export function AboutBeliefsSection() {
  const t = useTranslations("AboutPage.beliefs");

  return (
    <section className="bg-white pt-10 lg:pt-[30px]">
      <div className="mx-auto w-full max-w-[1252px] px-6 pb-8 text-center">
        <h2 className="text-[28px] font-medium leading-[1.45] ltr:tracking-[-0.02em] rtl:tracking-normal text-black sm:text-[36px] lg:leading-[63px]">
          {t("heading")}
        </h2>
      </div>

      <div className="bg-[#fff9f3] py-12 lg:py-[60px]">
        <div className="mx-auto grid w-full max-w-[1252px] grid-cols-1 gap-10 px-6 md:grid-cols-2 md:gap-0">
          <div className="flex flex-col items-start md:pe-12">
            <h3 className="text-[26px] font-normal leading-[1.5] text-black sm:text-[29px] lg:leading-[47.85px]">
              {t("visionTitle")}
            </h3>
            <p className="mt-5 max-w-[475px] text-[13px] font-normal leading-[28.6px] text-[#60605d]">
              {t("visionBody")}
            </p>
          </div>

          <div className="flex flex-col items-start md:border-s md:border-black/35 md:ps-12">
            <h3 className="text-[26px] font-normal leading-[1.5] text-black sm:text-[29px] lg:leading-[47.85px]">
              {t("missionTitle")}
            </h3>
            <p className="mt-5 max-w-[475px] text-[13px] font-normal leading-[28.6px] text-[#60605d]">
              {t("missionBody")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
