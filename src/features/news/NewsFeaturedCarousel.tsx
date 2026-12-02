"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import type { NewsArticle } from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export interface NewsFeaturedCarouselProps {
  articles: NewsArticle[];
  locale: Locale;
}

/**
 * Full-width featured article spotlight banner matching the Figma News hero carousel.
 */
export function NewsFeaturedCarousel({
  articles,
  locale,
}: NewsFeaturedCarouselProps) {
  const t = useTranslations("NewsPage");
  const [activeIndex, setActiveIndex] = React.useState(0);

  if (articles.length === 0) return null;

  const safeIndex = activeIndex % articles.length;
  const current = articles[safeIndex];
  const isAr = locale === "ar";
  const title = isAr ? current.titleAr : current.titleEn;
  const excerpt = isAr ? current.excerptAr : current.excerptEn;
  const dateLabel = isAr ? current.dateAr : current.dateEn;
  const categoryLabel = t(`categories.${current.category}`);
  const asset = ASSETS[current.img];

  return (
    <section
      aria-label={t("featuredBadge")}
      className="relative w-full overflow-hidden bg-black text-white"
    >
      <div className="relative min-h-[480px] w-full lg:min-h-[540px]">
        <Image
          src={asset.src}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center transition-opacity duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/40 to-black/35"
        />

        <div className="relative z-10 mx-auto flex min-h-[480px] w-full max-w-[1252px] flex-col justify-between px-6 py-12 lg:min-h-[540px] lg:py-16">
          <div className="max-w-[440px] text-start">
            <Badge
              variant="default"
              className="rounded-none bg-black px-2.5 py-1.5 text-[13px] font-light text-white"
            >
              {t("featuredBadge")}
            </Badge>

            <h2 className="mt-5 text-[32px] font-normal leading-[1.45] text-white sm:text-[42px] lg:text-[48px] lg:leading-[1.55]">
              {title}
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-[16px] text-white/85 sm:text-[18px]">
              <time dateTime={current.dateIso}>{dateLabel}</time>
              <span
                aria-hidden="true"
                className="inline-block size-1 shrink-0 bg-[#dbc9ad]"
              />
              <span>{categoryLabel}</span>
            </div>

            <p className="mt-4 max-w-[38ch] text-[15px] font-normal leading-[1.7] text-white/85 sm:text-[16px]">
              {excerpt}
            </p>

            <div className="mt-6">
              <Link
                href={`/news/${current.slug}`}
                className="inline-flex min-h-[52px] min-w-[210px] items-center justify-center gap-3 bg-black px-6 py-3.5 text-[14px] font-normal text-white transition-colors hover:bg-neutral-900"
              >
                <span>{t("readArticle")}</span>
                <Image
                  src="/icons/arrow-left-white.svg"
                  alt=""
                  width={18}
                  height={18}
                  aria-hidden="true"
                  className="shrink-0 ltr:rotate-180"
                />
              </Link>
            </div>
          </div>

          {articles.length > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {articles.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={t("slideAria", { index: idx + 1 })}
                    aria-pressed={isActive}
                    className={cn(
                      "h-1 rounded-full transition-all cursor-pointer",
                      isActive
                        ? "w-8 bg-white"
                        : "w-4 bg-white/45 hover:bg-white/75",
                    )}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
