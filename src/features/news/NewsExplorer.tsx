"use client";

import * as React from "react";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/EmptyState";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NEWS_CATEGORIES,
  type NewsArticle,
  type NewsCategory,
} from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { cn } from "@/lib/utils";
import { NewsCard } from "./NewsCard";

export interface NewsExplorerProps {
  articles: NewsArticle[];
  locale: Locale;
}

type CategoryFilter = "all" | NewsCategory;
type NewsViewMode = "grid" | "list";

/**
 * Interactive News & Insights explorer with category tabs, search input, and Grid/List views.
 */
export function NewsExplorer({ articles, locale }: NewsExplorerProps) {
  const t = useTranslations("NewsPage");
  const isMobile = useIsMobile();
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [query, setQuery] = React.useState("");
  const [view, setView] = React.useState<NewsViewMode>("grid");
  const effectiveView: NewsViewMode = isMobile ? "grid" : view;

  const filteredArticles = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      if (category !== "all" && article.category !== category) return false;
      if (!q) return true;
      const haystack = [
        article.titleAr,
        article.titleEn,
        article.excerptAr,
        article.excerptEn,
        t(`categories.${article.category}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, category, query, t]);

  const handleReset = () => {
    setCategory("all");
    setQuery("");
  };

  return (
    <section className="mx-auto w-full max-w-[1252px] px-6 pb-20">
      {/* Toolbar: Category Tabs + Search + Grid/List Controls */}
      <div className="flex flex-col items-center gap-5 border-b border-[#e6e6e6] pb-6 sm:items-stretch lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label={t("allCategories")}
          className="flex flex-wrap items-center justify-center gap-2 sm:justify-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => setCategory("all")}
            className={cn(
              "inline-flex h-[40px] items-center justify-center px-4 text-[13.5px] font-light transition-colors cursor-pointer",
              category === "all"
                ? "bg-black text-white"
                : "border border-[#e6e6e6] bg-white text-black hover:border-black/40",
            )}
          >
            {t("allCategories")}
          </button>

          {NEWS_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={cn(
                  "inline-flex h-[40px] items-center justify-center px-4 text-[13.5px] font-light transition-colors cursor-pointer",
                  active
                    ? "bg-black text-white"
                    : "border border-[#e6e6e6] bg-white text-black hover:border-black/40",
                )}
              >
                {t(`categories.${cat}`)}
              </button>
            );
          })}
        </div>

        {/* Search + View Switcher */}
        <div className="flex w-full flex-wrap items-center justify-center gap-4 sm:w-auto sm:justify-end">
          <div className="relative flex min-h-[52px] w-full items-center gap-2.5 border-b border-black/25 bg-transparent pb-1.5 pt-1 sm:w-[280px] lg:w-[300px] focus-within:border-black">
            <Search
              className="size-4 shrink-0 text-[#555555]"
              aria-hidden="true"
            />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchAria")}
              className="block h-auto min-h-[44px] flex-1 border-0 bg-transparent px-0 py-2.5 text-start text-[14.5px] leading-[2.2] font-normal text-black placeholder:leading-[2.2] placeholder:text-[#666666] focus-visible:ring-0"
            />
            {query.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("resetFilters")}
                className="inline-flex size-7 shrink-0 items-center justify-center text-[#555555] transition-colors hover:text-black cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Grid / List View Controls (Desktop / Tablet only) */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label={t("viewGridAria")}
              aria-pressed={view === "grid"}
              className={cn(
                "inline-flex size-[54px] items-center justify-center border transition-colors cursor-pointer",
                view === "grid"
                  ? "border-black bg-black text-white"
                  : "border-[#d8dbd8] bg-white text-ink hover:border-black/50",
              )}
            >
              <Image
                src="/icons/view-grid.svg"
                alt=""
                width={20}
                height={20}
                aria-hidden="true"
                className={cn(view === "grid" && "invert")}
              />
            </button>

            <button
              type="button"
              onClick={() => setView("list")}
              aria-label={t("viewListAria")}
              aria-pressed={view === "list"}
              className={cn(
                "inline-flex size-[54px] items-center justify-center border transition-colors cursor-pointer",
                view === "list"
                  ? "border-black bg-black text-white"
                  : "border-[#d8dbd8] bg-white text-ink hover:border-black/50",
              )}
            >
              <Image
                src="/icons/view-list.svg"
                alt=""
                width={20}
                height={20}
                aria-hidden="true"
                className={cn(view === "list" && "invert")}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Articles Grid or List */}
      {filteredArticles.length === 0 ? (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDesc")}
          actions={
            <Button type="button" onClick={handleReset}>
              {t("resetFilters")}
            </Button>
          }
          className="mt-10"
        />
      ) : effectiveView === "list" ? (
        <div className="mt-10 flex flex-col gap-6">
          {filteredArticles.map((article, idx) => (
            <RevealOnScroll key={article.slug} delay={idx * 60}>
              <NewsCard
                article={article}
                locale={locale}
                categoryLabel={t(`categories.${article.category}`)}
                readArticleLabel={t("readArticle")}
                layout="list"
              />
            </RevealOnScroll>
          ))}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article, idx) => (
            <RevealOnScroll key={article.slug} delay={idx * 60} className="h-full">
              <NewsCard
                article={article}
                locale={locale}
                categoryLabel={t(`categories.${article.category}`)}
                readArticleLabel={t("readArticle")}
                layout="grid"
              />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </section>
  );
}
