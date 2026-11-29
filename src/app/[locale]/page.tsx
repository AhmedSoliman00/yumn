import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getProjects } from "@/lib/data/repository";
import type { ProjectCategoryStrict } from "@/lib/data/types";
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
    openGraph: {
      title,
      description,
      siteName,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      type: "website",
      images: [
        {
          url: "/images/ext_day.jpg",
          width: 1196,
          height: 767,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/ext_day.jpg"],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ar: "/ar",
        en: "/en",
        "x-default": "/ar",
      },
    },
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

  const projects = getProjects();
  const categoryCounts: Record<ProjectCategoryStrict, number> = {
    residential: 0,
    commercial: 0,
    hospitality: 0,
    mixed: 0,
  };

  for (const project of projects) {
    categoryCounts[project.cat] += 1;
  }

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: locale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
    url: "https://yumn.sa",
    logo: "https://yumn.sa/images/logo_yumn.png",
    telephone: "+966506093838",
    email: "info@yumn.sa",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Saud Ibn Faisal Branch Road, Al Sahafah District",
      addressLocality: "Riyadh",
      postalCode: "13321",
      addressCountry: "SA",
    },
  };

  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <HomeSections categoryCounts={categoryCounts} />
    </>
  );
}
