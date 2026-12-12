import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Building2, Calendar, MapPin } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { JsonLd } from "@/components/shared/JsonLd";
import { SaleelShowcase } from "@/features/project-saleel/SaleelShowcase";
import { RegistrationForm } from "@/features/registration/RegistrationForm";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import {
  getProjectBySlug,
  getProjects,
  getUnitsByProject,
} from "@/lib/data/repository";
import type { ProjectStatus } from "@/lib/data/types";
import {
  SITE_URL,
  buildLocalizedAlternates,
  buildSocialMetadata,
} from "@/lib/seo";
import { localized } from "@/lib/utils";

const STATUS_BADGE_VARIANT: Record<
  ProjectStatus,
  "ok" | "warn" | "off" | "default"
> = {
  selling: "ok",
  soon: "warn",
  soldout: "off",
  delivered: "default",
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getProjects().map((project) => ({
      locale,
      slug: project.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const project = getProjectBySlug(slug);
  if (!project) {
    return {};
  }

  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const cityName = tCommon(`cities.${project.city}`);
  const kindLabel = locale === "ar" ? project.kar : project.ken;

  const isSaleel = project.id === "saleel";
  const title = isSaleel
    ? tMeta("saleelTitle")
    : `${projectName} | ${tMeta("siteName")}`;
  const description = isSaleel
    ? tMeta("saleelDesc")
    : locale === "ar"
      ? `${projectName} — ${kindLabel} في حي ${districtName}، ${cityName}.`
      : `${projectName} — ${kindLabel} in ${districtName}, ${cityName}.`;

  const path = `/projects/${project.slug}`;

  return {
    title,
    description,
    ...buildSocialMetadata({
      locale,
      title,
      description,
      siteName: tMeta("siteName"),
      ogImagePath: `/${locale}${path}/opengraph-image`,
      imageAlt: projectName,
    }),
    alternates: buildLocalizedAlternates(locale, path),
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const tHeader = await getTranslations({ locale, namespace: "Header" });
  const tListings = await getTranslations({ locale, namespace: "Listings" });
  const tReg = await getTranslations({ locale, namespace: "Registration" });
  const tSaleel = await getTranslations({ locale, namespace: "Saleel" });

  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const cityName = tCommon(`cities.${project.city}`);
  const kindLabel = locale === "ar" ? project.kar : project.ken;
  const asset = ASSETS[project.img];
  const projectUnits = getUnitsByProject(project.id);
  const schemaType =
    project.cat === "commercial"
      ? "OfficeBuilding"
      : project.cat === "hospitality"
        ? "LodgingBusiness"
        : "Residence";
  const prices = projectUnits.map((u) => u.price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": schemaType,
        name: projectName,
        description:
          project.id === "saleel"
            ? tSaleel("about.description")
            : `${projectName} — ${kindLabel}`,
        url: `${SITE_URL}/${locale}/projects/${project.slug}`,
        image: `${SITE_URL}${asset.src}`,
        ...(prices.length > 0
          ? {
              offers: {
                "@type": "AggregateOffer",
                priceCurrency: "SAR",
                lowPrice: Math.min(...prices),
                highPrice: Math.max(...prices),
                offerCount: projectUnits.length,
              },
            }
          : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: districtName,
          addressRegion: cityName,
          addressCountry: "SA",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: project.lat,
          longitude: project.lon,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: tHeader("projects"),
            item: `${SITE_URL}/${locale}/projects`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: projectName,
            item: `${SITE_URL}/${locale}/projects/${project.slug}`,
          },
        ],
      },
    ],
  };

  if (project.id === "saleel" || project.hasDetailPage) {
    return (
      <>
        <JsonLd data={jsonLd} />
        <SaleelShowcase />
      </>
    );
  }

  const locationText =
    locale === "ar"
      ? `${districtName}، ${cityName}`
      : `${districtName}, ${cityName}`;
  const statusLabel = tCommon(`projectStatuses.${project.st}`);
  const categoryLabel = tCommon(`categories.${project.cat}`);
  const deliveryLabel = tCommon(`deliveryStatuses.${project.deliv}`);

  return (
    <main className="min-h-screen bg-white pb-20">
      <JsonLd data={jsonLd} />

      <div className="wrap">
        <Breadcrumbs
          items={[
            { label: tHeader("projects"), href: "/projects" },
            { label: projectName },
          ]}
        />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-none border border-line bg-stone">
            <Badge
              variant={STATUS_BADGE_VARIANT[project.st]}
              className="absolute start-3.5 top-3.5 z-10 h-[31px] min-w-[100px] justify-center px-[14px] text-[13px] font-normal"
            >
              {statusLabel}
            </Badge>
            <span className="absolute end-3.5 top-3.5 z-10 inline-flex h-[31px] min-w-[100px] items-center justify-center rounded-none bg-white/95 px-[14px] text-[13px] font-normal leading-none text-ink">
              {categoryLabel}
            </span>
            <Image
              src={asset.src}
              alt={projectName}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 660px"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <div className="kicker">{tCommon("projectStatuses.soon")}</div>
              <h1 className="mt-2 text-[clamp(28px,3.2vw,42px)] font-medium text-ink">
                {projectName}
              </h1>
              <div className="mt-2 flex items-center gap-1.5 text-sm text-mute">
                <MapPin className="size-4 shrink-0" />
                <span>{locationText}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-[var(--r)] border border-line bg-sand p-4.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 size-4 shrink-0 text-accent" />
                <div>
                  <div className="text-xs text-mute">
                    {tListings("filters.projectType")}
                  </div>
                  <div className="font-semibold text-ink">{kindLabel}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 size-4 shrink-0 text-accent" />
                <div>
                  <div className="text-xs text-mute">
                    {tListings("filters.delivery")}
                  </div>
                  <div className="font-semibold text-ink">
                    {deliveryLabel} · {project.year}
                  </div>
                </div>
              </div>
              {project.from !== null && (
                <div className="col-span-2 border-t border-line pt-3">
                  <div className="text-xs text-mute">
                    {tListings("card.from")}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5 text-xl font-semibold text-ink">
                    <CurrencyDisplay amount={project.from} />
                    <small className="text-xs font-normal text-mute">
                      {tListings("card.sample")}
                    </small>
                  </div>
                </div>
              )}
            </div>

            <p className="rounded-[var(--r)] border border-line bg-white px-4 py-3 text-sm text-ink2">
              {tCommon("toasts.nextStageSoon")}
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild variant="ghost">
                <Link href="/projects">
                  <span>{tHeader("allProjects")}</span>
                </Link>
              </Button>
              {project.avail > 0 && (
                <Button asChild>
                  <Link href={`/units?proj=${project.id}`}>
                    {tHeader("units")}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        <section className="mt-16 rounded-none border border-line bg-sand p-6 md:p-10">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            <div>
              <div className="kicker">{tReg("title")}</div>
              <h2 className="mt-2 text-2xl font-medium text-ink">
                {projectName}
              </h2>
              <p className="mt-2 max-w-[48ch] text-sm text-ink2">
                {tSaleel("register.description")}
              </p>
            </div>
            <RegistrationForm defaultProjectId={project.id} variant="light" />
          </div>
        </section>
      </div>
    </main>
  );
}
