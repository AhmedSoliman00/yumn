import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { PartnershipPageView } from "@/features/partnership/PartnershipPageView";
import { routing } from "@/i18n/routing";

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
    openGraph: {
      title,
      description,
      siteName,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      type: "website",
      images: [
        {
          url: "/images/partnership_hero.webp",
          width: 1920,
          height: 800,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/partnership_hero.webp"],
    },
    alternates: {
      canonical: `/${locale}/partnership`,
      languages: {
        ar: "/ar/partnership",
        en: "/en/partnership",
        "x-default": "/ar/partnership",
      },
    },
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
    url: `https://yumn.sa/${locale}/partnership`,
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
