import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getAllNews } from "@/lib/data/news";
import { getProjects, getUnits } from "@/lib/data/repository";
import {
  SITE_URL,
  buildLocalizedAlternates,
  buildSocialMetadata,
} from "@/lib/seo";
import { JsonLd } from "@/components/shared/JsonLd";
import { HomeSections } from "@/features/home/HomeSections";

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
  const title = t("homeTitle");
  const description = t("homeDesc");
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
    alternates: buildLocalizedAlternates(locale, ""),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const featuredProjects = getProjects().slice(0, 3);
  const featuredUnits = getUnits()
    .filter((u) => u.status === "available")
    .slice(0, 3);
  const latestNews = getAllNews().slice(0, 3);

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "RealEstateAgent"],
        "@id": `${SITE_URL}/#organization`,
        name: locale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
        url: SITE_URL,
        logo: `${SITE_URL}/images/logo_yumn.png`,
        telephone: "+966506093838",
        email: "info@yumn.sa",
        areaServed: {
          "@type": "City",
          name: "Riyadh",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Saud Ibn Faisal Branch Road, Al Sahafah District",
          addressLocality: "Riyadh",
          postalCode: "13321",
          addressCountry: "SA",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/${locale}`,
        name: locale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
        inLanguage: locale === "ar" ? "ar-SA" : "en-US",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <HomeSections
        featuredProjects={featuredProjects}
        featuredUnits={featuredUnits}
        latestNews={latestNews}
      />
    </>
  );
}
