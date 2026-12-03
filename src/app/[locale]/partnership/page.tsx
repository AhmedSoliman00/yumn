import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { PartnershipPageView } from "@/features/partnership/PartnershipPageView";
import { routing } from "@/i18n/routing";
import {
  SITE_URL,
  buildLocalizedAlternates,
  buildSocialMetadata,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t("partnershipTitle");
  const description = t("partnershipDesc");
  const siteName = t("siteName");

  return {
    title,
    description,
    ...buildSocialMetadata({
      locale,
      title,
      description,
      siteName,
      ogImagePath: `/${locale}/opengraph-image`,
    }),
    alternates: buildLocalizedAlternates(locale, "/partnership"),
  };
}

export default async function PartnershipPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const partnershipJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name:
      locale === "ar"
        ? "كن شريكاً مع يُمن | يُمن للاستثمار"
        : "Partner with Yumn | Yumn Investment",
    url: `${SITE_URL}/${locale}/partnership`,
    publisher: {
      "@type": "Organization",
      name: locale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
      url: "https://yumn.sa",
    },
  };

  return (
    <>
      <JsonLd data={partnershipJsonLd} />
      <PartnershipPageView />
    </>
  );
}
