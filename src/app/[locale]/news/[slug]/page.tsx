import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsDetailView } from "@/features/news/NewsDetailView";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { getAllNews, getNewsBySlug, getRelatedNews } from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";
import {
  SITE_URL,
  buildLocalizedAlternates,
  buildSocialMetadata,
} from "@/lib/seo";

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
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const article = getNewsBySlug(slug);
  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const siteName = tMeta("siteName");

  if (!article) {
    return { title: tMeta("newsTitle") };
  }

  const isAr = locale === "ar";
  const articleTitle = isAr ? article.titleAr : article.titleEn;
  const description = isAr ? article.excerptAr : article.excerptEn;
  const title = `${articleTitle} | ${siteName}`;

  return {
    title,
    description,
    ...buildSocialMetadata({
      locale,
      title,
      description,
      siteName,
      ogImagePath: `/${locale}/news/${slug}/opengraph-image`,
      imageAlt: articleTitle,
      type: "article",
      publishedTime: article.dateIso,
    }),
    alternates: buildLocalizedAlternates(locale, `/news/${slug}`),
  };
}

export default async function NewsDetailPage({
  params,
}: NewsDetailPageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  const validLocale: Locale = locale;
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
    image: `${SITE_URL}${ASSETS[article.img].src}`,
    url: `${SITE_URL}/${validLocale}/news/${slug}`,
    author: {
      "@type": "Organization",
      name: isAr ? article.authorAr : article.authorEn,
    },
    publisher: {
      "@type": "Organization",
      name: isAr ? "يُمن للاستثمار" : "Yumn Investment",
      url: SITE_URL,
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
