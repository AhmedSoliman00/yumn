import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsExplorer } from "@/features/news/NewsExplorer";
import { NewsFeaturedCarousel } from "@/features/news/NewsFeaturedCarousel";
import { getAllNews, getFeaturedNews } from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";

interface NewsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: NewsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const validLocale: Locale = locale === "en" ? "en" : "ar";
  const t = await getTranslations({
    locale: validLocale,
    namespace: "Metadata",
  });

  const title = t("newsTitle");
  const description = t("newsDesc");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      locale: validLocale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: validLocale === "ar" ? "en_US" : "ar_SA",
      type: "website",
      images: ["/images/news_featured.webp"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/news_featured.webp"],
    },
    alternates: {
      canonical: `/${validLocale}/news`,
      languages: {
        ar: "/ar/news",
        en: "/en/news",
        "x-default": "/ar/news",
      },
    },
  };
}

export default async function NewsPage({ params }: NewsPageProps) {
  const { locale } = await params;
  const validLocale: Locale = locale === "en" ? "en" : "ar";
  setRequestLocale(validLocale);

  const t = await getTranslations({ locale: validLocale, namespace: "NewsPage" });

  const allArticles = getAllNews();
  const featuredArticles = getFeaturedNews();

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: t("heroTitle"),
    url: `https://yumn.sa/${validLocale}/news`,
    publisher: {
      "@type": "Organization",
      name: validLocale === "ar" ? "يُمن للاستثمار" : "Yumn Investment",
      url: "https://yumn.sa",
    },
  };

  return (
    <main className="bg-white">
      <JsonLd data={blogSchema} />

      {/* PageIntro Header */}
      <div className="mx-auto w-full max-w-[1252px] px-6 pb-8 pt-6 text-start">
        <Breadcrumbs
          separator="slash"
          ariaLabel={t("breadcrumbAria")}
          className="py-2"
          items={[
            { label: t("breadcrumbHome"), href: "/" },
            { label: t("breadcrumbCurrent") },
          ]}
        />

        <h1 className="mt-4 text-[36px] font-normal leading-[1.4] text-black sm:text-[48px] lg:text-[54px] lg:leading-[1.65]">
          {t("heroTitle")}
        </h1>
      </div>

      {/* Featured Article Spotlight */}
      <div className="pb-16">
        <NewsFeaturedCarousel
          articles={featuredArticles}
          locale={validLocale}
        />
      </div>

      {/* Filter Tabs, Search, Grid/List View & Articles */}
      <NewsExplorer articles={allArticles} locale={validLocale} />
    </main>
  );
}
