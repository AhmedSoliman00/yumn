"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NEWS_CATEGORIES,
  type NewsArticle,
  type NewsCategory,
} from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";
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
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [query, setQuery] = React.useState("");
  const [view, setView] = React.useState<NewsViewMode>("grid");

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
      <div className="flex flex-col gap-5 border-b border-[#e6e6e6] pb-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label={t("allCategories")}
          className="flex flex-wrap items-center gap-2"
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
        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
          <div className="flex h-[44px] w-full items-center gap-2 border-b border-black/20 pe-2 sm:w-[280px] lg:w-[300px] focus-within:border-black">
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchAria")}
              className="h-full min-h-0 flex-1 border-0 bg-transparent px-1 text-[15px] font-light text-black placeholder:text-[#a1a1a1] focus-visible:ring-0"
            />
            <Image
              src="/icons/search.svg"
              alt=""
              width={17}
              height={17}
              aria-hidden="true"
              className="shrink-0 opacity-75"
            />
          </div>

          {/* Grid / List View Controls */}
          <div className="flex shrink-0 items-center gap-2">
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
      ) : view === "list" ? (
        <div className="mt-10 flex flex-col gap-6">
          {filteredArticles.map((article) => (
            <NewsCard
              key={article.slug}
              article={article}
              locale={locale}
              categoryLabel={t(`categories.${article.category}`)}
              readArticleLabel={t("readArticle")}
              layout="list"
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <NewsCard
              key={article.slug}
              article={article}
              locale={locale}
              categoryLabel={t(`categories.${article.category}`)}
              readArticleLabel={t("readArticle")}
              layout="grid"
            />
          ))}
        </div>
      )}
    </section>
  );
}
