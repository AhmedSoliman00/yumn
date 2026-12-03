import type { Metadata } from "next";
import type { Locale } from "@/lib/data/types";
import type { RawSearchParams } from "@/lib/schemas/filters";

function resolveSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    "https://yumn.sa";

  return raw.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export function buildLocalizedAlternates(
  locale: Locale | string,
  path = "",
): NonNullable<Metadata["alternates"]> {
  const normalizedPath = path.startsWith("/") || path === "" ? path : `/${path}`;
  return {
    canonical: `/${locale}${normalizedPath}`,
    languages: {
      ar: `/ar${normalizedPath}`,
      en: `/en${normalizedPath}`,
      "x-default": `/ar${normalizedPath}`,
    },
  };
}

export function buildSocialMetadata({
  locale,
  title,
  description,
  siteName,
  ogImagePath,
  imageAlt,
  type = "website",
  publishedTime,
}: {
  locale: Locale | string;
  title: string;
  description: string;
  siteName: string;
  ogImagePath: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const isAr = locale === "ar";
  return {
    openGraph: {
      title,
      description,
      siteName,
      locale: isAr ? "ar_SA" : "en_US",
      alternateLocale: isAr ? ["en_US"] : ["ar_SA"],
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: ogImagePath,
          width: OG_IMAGE_SIZE.width,
          height: OG_IMAGE_SIZE.height,
          alt: imageAlt ?? title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImagePath],
    },
  };
}

const EPHEMERAL_FILTER_KEYS = [
  "q",
  "sel",
  "view",
  "pmin",
  "pmax",
  "amin",
  "amax",
  "area",
  "sort",
  "hasAvail",
] as const;

/**
 * Ephemeral query combinations (search text, map selection, price/area sliders, sort)
 * should not bloat search engine indexes while keeping canonical and category pages indexable.
 */
export function hasEphemeralFilterParams(searchParams: RawSearchParams): boolean {
  return EPHEMERAL_FILTER_KEYS.some((key) => {
    const val = searchParams[key];
    if (Array.isArray(val)) return val.some((v) => v.trim() !== "");
    return typeof val === "string" && val.trim() !== "";
  });
}
