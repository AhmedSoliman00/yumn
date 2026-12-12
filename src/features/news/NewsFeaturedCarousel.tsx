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

const AUTOPLAY_MS = 6000;

/**
 * Full-width featured article spotlight banner matching the Figma News hero carousel,
 * with automatic slide advancement and filling progress-bar tabs.
 */
export function NewsFeaturedCarousel({
  articles,
  locale,
}: NewsFeaturedCarouselProps) {
  const t = useTranslations("NewsPage");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  const count = articles.length;

  React.useEffect(() => {
    if (count <= 1 || isPaused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [count, isPaused, activeIndex]);

  if (count === 0) return null;

  const safeIndex = activeIndex % count;
  const current = articles[safeIndex];
  const isAr = locale === "ar";
  const title = isAr ? current.titleAr : current.titleEn;
  const excerpt = isAr ? current.excerptAr : current.excerptEn;
  const dateLabel = isAr ? current.dateAr : current.dateEn;
  const categoryLabel = t(`categories.${current.category}`);

  return (
    <section
      aria-label={t("featuredBadge")}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      className="relative w-full overflow-hidden bg-black text-white"
    >
      <div className="relative min-h-[480px] w-full lg:min-h-[540px]">
        {articles.map((item, idx) => {
          const isSlideActive = idx === safeIndex;
          const slideTitle = isAr ? item.titleAr : item.titleEn;
          return (
            <Image
              key={item.slug}
              src={ASSETS[item.img].src}
              alt={isSlideActive ? slideTitle : ""}
              fill
              priority={idx === 0}
              sizes="100vw"
              aria-hidden={!isSlideActive}
              className={cn(
                "object-cover object-center transition-all duration-700",
                isSlideActive
                  ? "opacity-100 scale-100"
                  : "pointer-events-none opacity-0 scale-[1.03]",
              )}
            />
          );
        })}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/35"
        />

        <div className="relative z-10 mx-auto flex min-h-[480px] w-full max-w-[1252px] flex-col justify-between px-6 py-12 lg:min-h-[540px] lg:py-16">
          <div key={current.slug} className="max-w-[440px] text-start animate-fade">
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
                className="inline-flex min-h-[52px] min-w-[210px] items-center justify-center bg-black px-6 py-3.5 text-[14px] font-normal text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-accent hover:shadow-[0_10px_24px_rgba(0,0,0,0.22)] active:scale-[0.98]"
              >
                <span>{t("readArticle")}</span>
              </Link>
            </div>
          </div>

          {count > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2.5">
              {articles.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={t("slideAria", { index: idx + 1 })}
                    aria-pressed={isActive}
                    className="group relative flex h-5 items-center cursor-pointer"
                  >
                    <span
                      className={cn(
                        "relative block h-[3px] overflow-hidden rounded-none transition-all duration-300",
                        isActive
                          ? "w-14 bg-white/30 sm:w-16"
                          : "w-6 bg-white/35 group-hover:bg-white/65 sm:w-8",
                      )}
                    >
                      {isActive && (
                        <span
                          key={`${safeIndex}-${item.slug}`}
                          style={{
                            animationPlayState: isPaused ? "paused" : "running",
                          }}
                          className="block h-full w-full bg-white animate-tab-fill"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
