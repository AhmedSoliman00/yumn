import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { ContactPageView } from "@/features/contact/ContactPageView";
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
  const title = t("contactTitle");
  const description = t("contactDesc");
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
          url: "/images/contact_map.webp",
          width: 995,
          height: 781,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/contact_map.webp"],
    },
    alternates: {
      canonical: `/${locale}/contact`,
      languages: {
        ar: "/ar/contact",
        en: "/en/contact",
        "x-default": "/ar/contact",
      },
    },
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
    url: `https://yumn.sa/${locale}/contact`,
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
