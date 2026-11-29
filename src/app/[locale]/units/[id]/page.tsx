import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { UnitDetailView } from "@/features/unit-detail/UnitDetailView";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { getProjectBySlug, getUnitById, getUnits } from "@/lib/data/repository";
import { formatNumber, localized } from "@/lib/utils";

export function generateStaticParams() {
  const units = getUnits();
  return routing.locales.flatMap((locale) =>
    units.map((unit) => ({
      locale,
      id: unit.id,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const unit = getUnitById(id);
  const project = unit ? getProjectBySlug(unit.p) : undefined;
  if (!unit || !project) {
    return {};
  }

  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
  const formattedPrice = formatNumber(unit.price);
  const currencyCode = tCommon("units.currencyCode");
  const sqmUnit = tCommon("units.sqm");

  const title = tMeta("unitTitleTemplate", { unitName, projectName });
  const description =
    locale === "ar"
      ? `${unitName} في ${projectName}، حي ${districtName}، الرياض — ${unit.beds} غرف نوم، ${unit.area} ${sqmUnit}، السعر ${formattedPrice} ${currencyCode}.`
      : `${unitName} at ${projectName}, ${districtName}, Riyadh — ${unit.beds} bedrooms, ${unit.area} ${sqmUnit}, ${formattedPrice} ${currencyCode}.`;

  const asset = ASSETS[unit.ph];
  const path = `/units/${unit.id}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: tMeta("siteName"),
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      type: "website",
      images: [
        {
          url: asset.src,
          width: asset.width,
          height: asset.height,
          alt: unitName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [asset.src],
    },
    alternates: {
      canonical: `/${locale}${path}`,
      languages: {
        ar: `/ar${path}`,
        en: `/en${path}`,
        "x-default": `/ar${path}`,
      },
    },
  };
}

export default async function UnitDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const unit = getUnitById(id);
  const project = unit ? getProjectBySlug(unit.p) : undefined;
  if (!unit || !project) {
    notFound();
  }

  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const tUnit = await getTranslations({ locale, namespace: "UnitDetail" });

  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const cityName = tCommon(`cities.${project.city}`);
  const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
  const asset = ASSETS[unit.ph];
  const baseUrl = "https://yumn.sa";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateListing",
        name: `${unitName} — ${projectName}`,
        url: `${baseUrl}/${locale}/units/${unit.id}`,
        image: `${baseUrl}${asset.src}`,
        numberOfRooms: unit.beds,
        floorSize: {
          "@type": "QuantitativeValue",
          value: unit.area,
          unitCode: "MTK",
        },
        offers: {
          "@type": "Offer",
          price: unit.price,
          priceCurrency: "SAR",
          availability:
            unit.status === "available"
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: districtName,
          addressRegion: cityName,
          addressCountry: "SA",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: tUnit("breadcrumbsProjects"),
            item: `${baseUrl}/${locale}/projects`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: projectName,
            item: `${baseUrl}/${locale}/projects/${project.slug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: unitName,
            item: `${baseUrl}/${locale}/units/${unit.id}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <UnitDetailView unit={unit} project={project} />
    </>
  );
}
