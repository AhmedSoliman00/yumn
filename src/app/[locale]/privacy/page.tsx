import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { routing } from "@/i18n/routing";
import {
  SITE_URL,
  buildLocalizedAlternates,
  buildSocialMetadata,
} from "@/lib/seo";

interface PrivacySection {
  title: string;
  body: string;
}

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
  const title = t("privacyTitle");
  const description = t("privacyDesc");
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
    alternates: buildLocalizedAlternates(locale, "/privacy"),
  };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "PrivacyPage" });
  const sections = t.raw("sections") as PrivacySection[];

  const privacyJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("title"),
    description: t("subtitle"),
    url: `${SITE_URL}/${locale}/privacy`,
  };

  return (
    <>
      <JsonLd data={privacyJsonLd} />
      <main className="min-h-[70vh] bg-white pb-20 pt-6">
        <div className="mx-auto w-full max-w-[900px] px-6">
          <Breadcrumbs
            separator="slash"
            ariaLabel={t("breadcrumbAria")}
            className="py-2"
            items={[
              { label: t("breadcrumbHome"), href: "/" },
              { label: t("breadcrumbCurrent") },
            ]}
          />

          <header className="mt-6 border-b border-line pb-8 text-start">
            <span className="kicker">{t("eyebrow")}</span>
            <h1 className="mt-3 text-[34px] font-normal leading-[1.35] text-ink sm:text-[44px]">
              {t("title")}
            </h1>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.8] text-mute sm:text-[16px]">
              {t("subtitle")}
            </p>
            <p className="mt-4 text-xs text-mute">{t("lastUpdated")}</p>
          </header>

          <div className="mt-8 flex flex-col divide-y divide-line">
            {sections.map((section) => (
              <section key={section.title} className="py-6 text-start">
                <h2 className="text-[19px] font-medium leading-[1.5] text-ink sm:text-[21px]">
                  {section.title}
                </h2>
                <p className="mt-2.5 max-w-[70ch] text-[14.5px] font-normal leading-[1.9] text-[#60605d] sm:text-[15px]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

