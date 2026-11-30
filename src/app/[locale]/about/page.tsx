import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { AboutPageView } from "@/features/about/AboutPageView";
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
  const title = t("aboutTitle");
  const description = t("aboutDesc");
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
          url: "/images/about_hero.webp",
          width: 2048,
          height: 1152,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/about_hero.webp"],
    },
    alternates: {
      canonical: `/${locale}/about`,
      languages: {
        ar: "/ar/about",
        en: "/en/about",
        "x-default": "/ar/about",
      },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name:
      locale === "ar"
        ? "عن يُمن | يُمن للاستثمار"
        : "About Yumn | Yumn Investment",
    url: `https://yumn.sa/${locale}/about`,
    mainEntity: {
      "@type": "Organization",
      name: locale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
      url: "https://yumn.sa",
    },
  };

  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <AboutPageView />
    </>
  );
}
