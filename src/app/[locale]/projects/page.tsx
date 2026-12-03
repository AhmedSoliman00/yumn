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
import {
  buildLocalizedAlternates,
  buildSocialMetadata,
  hasEphemeralFilterParams,
} from "@/lib/seo";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const resolvedSearchParams = await searchParams;
  const isEphemeral = hasEphemeralFilterParams(resolvedSearchParams);

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t("projectsTitle");
  const description = t("projectsDesc");
  const siteName = t("siteName");

  return {
    title,
    description,
    ...(isEphemeral ? { robots: { index: false, follow: true } } : {}),
    ...buildSocialMetadata({
      locale,
      title,
      description,
      siteName,
      ogImagePath: `/${locale}/opengraph-image`,
    }),
    alternates: buildLocalizedAlternates(locale, "/projects"),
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
