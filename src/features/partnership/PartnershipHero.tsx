import Image from "next/image";
import { useTranslations } from "next-intl";
import { SplitPageHero } from "@/components/shared/SplitPageHero";
import { ASSETS } from "@/lib/data/assets";

/**
 * Partnership page hero with slash breadcrumbs, split heading/subtitle, and WebP leadership banner.
 */
export function PartnershipHero() {
  const t = useTranslations("PartnershipPage");

  return (
    <SplitPageHero
      className="md:sticky md:top-[68px] md:z-0"
      breadcrumbAria={t("breadcrumbAria")}
      breadcrumbItems={[
        { label: t("breadcrumbHome"), href: "/" },
        { label: t("breadcrumbCurrent") },
      ]}
      title={t("heroTitle")}
      subtitle={t("heroSubtitle")}
      titleClassName="text-[32px] sm:text-[42px] lg:text-[48px] lg:leading-[79px]"
      subtitleClassName="text-[16px] font-light lg:text-[17px] lg:leading-[33.15px]"
      banner={
        <div className="relative h-[280px] w-full overflow-hidden bg-[#f5f6f4] sm:h-[380px] lg:h-[505px]">
          <Image
            src={ASSETS.partnership_hero.src}
            alt={t("heroImageAlt")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_80%]"
          />
        </div>
      }
    />
  );
}
