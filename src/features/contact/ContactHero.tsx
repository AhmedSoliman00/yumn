import { ExternalLink } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SplitPageHero } from "@/components/shared/SplitPageHero";

const YUMN_HQ_LAT = 24.7985;
const YUMN_HQ_LON = 46.6385;

/**
 * Contact page hero with localized breadcrumbs, split heading/subtitle, and embedded Google Maps location.
 */
export function ContactHero() {
  const locale = useLocale();
  const t = useTranslations("ContactPage");

  const embedUrl = `https://maps.google.com/maps?q=${YUMN_HQ_LAT},${YUMN_HQ_LON}&hl=${locale}&z=15&output=embed`;
  const externalMapsUrl = `https://www.google.com/maps/search/?api=1&query=${YUMN_HQ_LAT},${YUMN_HQ_LON}`;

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
          <div className="relative mx-auto h-[320px] w-full max-w-[1252px] overflow-hidden border-y border-line bg-[#eef0ed] sm:h-[420px] lg:h-[510px]">
            <iframe
              src={embedUrl}
              title={t("mapAlt")}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full border-0"
              allowFullScreen
            />
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex absolute bottom-4 end-4 z-10 min-h-[44px] items-center gap-2 border border-black bg-white px-4 py-2 text-[13px] font-medium text-black shadow-md transition-colors hover:bg-black hover:text-white"
            >
              <span>{t("openInMaps")}</span>
              <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
          <div className="mx-auto mt-3 w-full max-w-[1252px] px-6 sm:hidden">
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-black bg-white px-4 py-2 text-[13px] font-medium text-black transition-colors hover:bg-black hover:text-white"
            >
              <span>{t("openInMaps")}</span>
              <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      }
    />
  );
}
