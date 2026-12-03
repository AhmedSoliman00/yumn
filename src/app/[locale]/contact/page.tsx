import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { ContactPageView } from "@/features/contact/ContactPageView";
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
  const title = t("contactTitle");
  const description = t("contactDesc");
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
    alternates: buildLocalizedAlternates(locale, "/contact"),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name:
      locale === "ar"
        ? "تواصل معنا | يُمن للاستثمار"
        : "Contact Us | Yumn Investment",
    url: `${SITE_URL}/${locale}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: locale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
      telephone: "+966112000000",
      email: "info@yumn.sa",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Riyadh",
        addressCountry: "SA",
      },
    },
  };

  return (
    <>
      <JsonLd data={contactJsonLd} />
      <ContactPageView />
    </>
  );
}
