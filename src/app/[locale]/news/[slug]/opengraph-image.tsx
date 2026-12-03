import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { getAllNews, getNewsBySlug } from "@/lib/data/news";
import { renderBrandedOgImage } from "@/lib/og";
import { OG_IMAGE_SIZE } from "@/lib/seo";

export const runtime = "nodejs";
export const alt = "Yumn Investment News";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

const CATEGORY_LABEL: Record<string, string> = {
  projects: "PROJECTS",
  press: "PRESS RELEASE",
  insights: "MARKET INSIGHTS",
};

export function generateStaticParams() {
  const articles = getAllNews();
  return routing.locales.flatMap((locale) =>
    articles.map((article) => ({
      locale,
      slug: article.slug,
    })),
  );
}

export default async function NewsOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const article = getNewsBySlug(slug);
  if (!article) {
    notFound();
  }

  const category = CATEGORY_LABEL[article.category] ?? "NEWS";

  return renderBrandedOgImage({
    imagePublicPath: ASSETS[article.img].src,
    eyebrow: `YUMN JOURNAL · ${category}`,
    title: article.titleEn,
    subtitle: `${article.dateEn} · ${article.readTimeMinutes} min read`,
    badge: category,
    badgeTone: "neutral",
  });
}
