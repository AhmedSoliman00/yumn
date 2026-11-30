import Image from "next/image";
import { useTranslations } from "next-intl";
import { SplitPageHero } from "@/components/shared/SplitPageHero";
import { ASSETS } from "@/lib/data/assets";

/**
 * About page hero reusing SplitPageHero with full-width Riyadh skyline WebP banner.
 */
export function AboutHero() {
  const t = useTranslations("AboutPage");

  return (
    <SplitPageHero
      title={
        <>
          {t("heroTitleLine1")}
          <br />
          {t("heroTitleLine2")}
        </>
      }
      subtitle={t("heroSubtitle")}
      titleClassName="text-[32px] sm:text-[42px] lg:text-[48px] lg:leading-[79px]"
      subtitleClassName="max-w-[560px] text-[15px] font-normal lg:leading-[30.75px]"
      containerClassName="pt-8 pb-11"
      banner={
        <div className="relative h-[280px] w-full overflow-hidden bg-[#eef0ed] sm:h-[380px] lg:h-[505px]">
          <Image
            src={ASSETS.about_hero.src}
            alt={t("heroImageAlt")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      }
    />
  );
}
