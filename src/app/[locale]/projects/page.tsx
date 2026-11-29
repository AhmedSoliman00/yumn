import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ListingExplorer } from "@/features/listings/ListingExplorer";
import { routing } from "@/i18n/routing";
import {
  parseListingFilters,
  type RawSearchParams,
} from "@/lib/schemas/filters";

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
  const title = t("projectsTitle");
  const description = t("projectsDesc");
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
          url: "/images/ext_wide.jpg",
          width: 1196,
          height: 833,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/ext_wide.jpg"],
    },
    alternates: {
      canonical: `/${locale}/projects`,
      languages: {
        ar: "/ar/projects",
        en: "/en/projects",
        "x-default": "/ar/projects",
      },
    },
  };
}

function ListingFallback() {
  return (
    <div className="wrap py-16">
      <div className="h-72 w-full animate-pulse rounded-[var(--r)] bg-sand" />
    </div>
  );
}

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const resolvedSearchParams = await searchParams;
  const filters = parseListingFilters(resolvedSearchParams, "projects");

  return (
    <React.Suspense fallback={<ListingFallback />}>
      <ListingExplorer scope="projects" initialFilters={filters} />
    </React.Suspense>
  );
}
