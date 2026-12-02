import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getAllNews } from "@/lib/data/news";
import { getProjects, getUnits } from "@/lib/data/repository";

const BASE_URL = "https://yumn.sa";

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
  const now = new Date();
  const projects = getProjects();
  const units = getUnits();
  const newsArticles = getAllNews();

  const staticEntries: MetadataRoute.Sitemap = [
    ...createLocalizedEntries("", now, "weekly", 1.0),
    ...createLocalizedEntries("/projects", now, "weekly", 0.9),
    ...createLocalizedEntries("/units", now, "daily", 0.9),
    ...createLocalizedEntries("/news", now, "weekly", 0.8),
    ...createLocalizedEntries("/about", now, "monthly", 0.8),
    ...createLocalizedEntries("/partnership", now, "monthly", 0.8),
    ...createLocalizedEntries("/contact", now, "monthly", 0.8),
  ];

  const newsEntries: MetadataRoute.Sitemap = newsArticles.flatMap((article) =>
    createLocalizedEntries(`/news/${article.slug}`, now, "monthly", 0.7),
  );

  const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
    createLocalizedEntries(
      `/projects/${project.slug}`,
      now,
      "weekly",
      project.id === "saleel" ? 0.9 : 0.8,
    ),
  );

  const unitEntries: MetadataRoute.Sitemap = units.flatMap((unit) =>
    createLocalizedEntries(`/units/${unit.id}`, now, "daily", 0.7),
  );

  return [...staticEntries, ...newsEntries, ...projectEntries, ...unitEntries];
}
