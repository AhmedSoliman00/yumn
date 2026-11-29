import Image from "next/image";
import { useTranslations } from "next-intl";
import { SplitPageHero } from "@/components/shared/SplitPageHero";
import { ASSETS } from "@/lib/data/assets";

/**
 * Contact page hero with localized breadcrumbs, split heading/subtitle, and WebP Riyadh map banner.
 */
export function ContactHero() {
  const t = useTranslations("ContactPage");

  return (
    <SplitPageHero
      breadcrumbAria={t("breadcrumbAria")}
      breadcrumbItems={[
        { label: t("breadcrumbHome"), href: "/" },
        { label: t("breadcrumbCurrent") },
      ]}
      title={t("heroTitle")}
      subtitle={t("heroSubtitle")}
      banner={
        <div className="w-full bg-[#eef0ed]">
          <div className="relative mx-auto h-[280px] w-full max-w-[1160px] overflow-hidden sm:h-[380px] lg:h-[510px] xl:[mask-image:linear-gradient(to_right,transparent,black_64px,black_calc(100%-64px),transparent)]">
            <Image
              src={ASSETS.contact_map.src}
              alt={t("mapAlt")}
              fill
              priority
              sizes="(max-width: 1160px) 100vw, 1160px"
              className="object-cover object-[50%_56%]"
            />
          </div>
        </div>
      }
    />
  );
}
