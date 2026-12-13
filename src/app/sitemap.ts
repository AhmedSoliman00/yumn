import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getAllNews } from "@/lib/data/news";
import { getProjects, getUnits } from "@/lib/data/repository";
import { SITE_URL } from "@/lib/seo";

const BASE_URL = SITE_URL;
const STATIC_LAST_MODIFIED = new Date("2026-12-03T00:00:00Z");

function buildAlternates(path: string) {
  return {
    languages: {
      ar: `${BASE_URL}/ar${path}`,
      en: `${BASE_URL}/en${path}`,
      "x-default": `${BASE_URL}/ar${path}`,
    },
  };
}

function createLocalizedEntries(
  path: string,
  lastModified: Date,
  changeFrequency: NonNullable<
    MetadataRoute.Sitemap[number]["changeFrequency"]
  >,
  priority: number,
): MetadataRoute.Sitemap {
  const alternates = buildAlternates(path);

  return routing.locales.map((locale) => ({
    url: `${BASE_URL}/${locale}${path}`,
    lastModified,
    changeFrequency,
    priority,
    alternates,
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getProjects();
  const units = getUnits();
  const newsArticles = getAllNews();

  const staticEntries: MetadataRoute.Sitemap = [
    ...createLocalizedEntries("", STATIC_LAST_MODIFIED, "weekly", 1.0),
    ...createLocalizedEntries("/projects", STATIC_LAST_MODIFIED, "weekly", 0.9),
    ...createLocalizedEntries("/units", STATIC_LAST_MODIFIED, "daily", 0.9),
    ...createLocalizedEntries("/news", STATIC_LAST_MODIFIED, "weekly", 0.8),
    ...createLocalizedEntries("/about", STATIC_LAST_MODIFIED, "monthly", 0.8),
    ...createLocalizedEntries("/partnership", STATIC_LAST_MODIFIED, "monthly", 0.8),
    ...createLocalizedEntries("/contact", STATIC_LAST_MODIFIED, "monthly", 0.8),
    ...createLocalizedEntries("/privacy", STATIC_LAST_MODIFIED, "yearly", 0.4),
  ];

  const newsEntries: MetadataRoute.Sitemap = newsArticles.flatMap((article) =>
    createLocalizedEntries(
      `/news/${article.slug}`,
      new Date(article.dateIso),
      "monthly",
      0.7,
    ),
  );

  const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
    createLocalizedEntries(
      `/projects/${project.slug}`,
      STATIC_LAST_MODIFIED,
      "weekly",
      project.id === "saleel" ? 0.9 : 0.8,
    ),
  );

  const unitEntries: MetadataRoute.Sitemap = units.flatMap((unit) =>
    createLocalizedEntries(`/units/${unit.id}`, STATIC_LAST_MODIFIED, "daily", 0.7),
  );

  return [...staticEntries, ...newsEntries, ...projectEntries, ...unitEntries];
}
