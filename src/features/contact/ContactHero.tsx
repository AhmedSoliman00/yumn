import { useLocale, useTranslations } from "next-intl";
import { GoogleMapEmbed } from "@/components/shared/GoogleMapEmbed";
import { SplitPageHero } from "@/components/shared/SplitPageHero";

const YUMN_HQ_LAT = 24.7985;
const YUMN_HQ_LON = 46.6385;

/**
 * Contact page hero with localized breadcrumbs, split heading/subtitle, and embedded Google Maps location.
 */
export function ContactHero() {
  const locale = useLocale();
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
        <div className="w-full bg-[#eef0ed] pb-4 sm:pb-0">
          <GoogleMapEmbed
            lat={YUMN_HQ_LAT}
            lon={YUMN_HQ_LON}
            locale={locale}
            title={t("mapAlt")}
            openInMapsLabel={t("openInMaps")}
            className="mx-auto max-w-[1252px]"
            frameClassName="h-[320px] w-full border-x-0 border-y border-line sm:h-[420px] lg:h-[510px]"
          />
        </div>
      }
    />
  );
}
