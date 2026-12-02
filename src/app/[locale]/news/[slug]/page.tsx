import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsDetailView } from "@/features/news/NewsDetailView";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { getAllNews, getNewsBySlug, getRelatedNews } from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";

interface NewsDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const articles = getAllNews();
  return routing.locales.flatMap((locale) =>
    articles.map((article) => ({ locale, slug: article.slug })),
  );
}

export async function generateMetadata({
  params,
}: NewsDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const validLocale: Locale = locale === "en" ? "en" : "ar";
  const article = getNewsBySlug(slug);
  const tMeta = await getTranslations({
    locale: validLocale,
    namespace: "Metadata",
  });

  if (!article) {
    return { title: tMeta("newsTitle") };
  }

  const isAr = validLocale === "ar";
  const articleTitle = isAr ? article.titleAr : article.titleEn;
  const description = isAr ? article.excerptAr : article.excerptEn;
  const title = `${articleTitle} | ${tMeta("siteName")}`;
  const imageSrc = ASSETS[article.img].src;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      locale: isAr ? "ar_SA" : "en_US",
      alternateLocale: isAr ? "en_US" : "ar_SA",
      type: "article",
      publishedTime: article.dateIso,
      images: [imageSrc],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageSrc],
    },
    alternates: {
      canonical: `/${validLocale}/news/${slug}`,
      languages: {
        ar: `/ar/news/${slug}`,
        en: `/en/news/${slug}`,
        "x-default": `/ar/news/${slug}`,
      },
    },
  };
}

export default async function NewsDetailPage({
  params,
}: NewsDetailPageProps) {
  const { locale, slug } = await params;
  const validLocale: Locale = locale === "en" ? "en" : "ar";
  setRequestLocale(validLocale);

  const article = getNewsBySlug(slug);
  if (!article) {
    notFound();
  }

  const related = getRelatedNews(slug, 2);
  const isAr = validLocale === "ar";
  const title = isAr ? article.titleAr : article.titleEn;
  const description = isAr ? article.excerptAr : article.excerptEn;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title,
    description,
    datePublished: article.dateIso,
    image: `https://yumn.sa${ASSETS[article.img].src}`,
    url: `https://yumn.sa/${validLocale}/news/${slug}`,
    author: {
      "@type": "Organization",
      name: isAr ? article.authorAr : article.authorEn,
    },
    publisher: {
      "@type": "Organization",
      name: isAr ? "يُمن للاستثمار" : "Yumn Investment",
      url: "https://yumn.sa",
    },
  };

  return (
    <>
      <JsonLd data={articleSchema} />
      <NewsDetailView
        article={article}
        related={related}
        locale={validLocale}
      />
    </>
  );
}
