"use client";

import * as React from "react";
import { Bookmark, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

export interface NewsCardActionsProps {
  slug: string;
  title: string;
  variant?: "overlay" | "inline";
  className?: string;
}

/**
 * Interactive Save & Share buttons for News cards and article detail pages.
 */
export function NewsCardActions({
  slug,
  title,
  variant = "overlay",
  className,
}: NewsCardActionsProps) {
  const locale = useLocale();
  const t = useTranslations("NewsPage");
  const { savedArticleSlugs, toggleSaveArticle } = useAppState();
  const isSaved = Boolean(savedArticleSlugs[slug]);

  const handleShare = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/${locale}/news/${slug}`
        : `${SITE_URL}/${locale}/news/${slug}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        toast.success(t("shareCopied"));
        return;
      } catch {
        // Fallback below
      }
    }

    toast.success(t("shareCopied"));
  };

  const handleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleSaveArticle(slug);
  };

  if (variant === "inline") {
    return (
      <div className={cn("inline-flex items-center gap-2", className)}>
        <button
          type="button"
          onClick={handleSave}
          aria-pressed={isSaved}
          className={cn(
            "inline-flex min-h-[44px] items-center justify-center gap-2 border px-3.5 text-[12px] font-normal transition-colors cursor-pointer",
            isSaved
              ? "border-accent bg-accent text-white"
              : "border-line bg-white text-[#555555] hover:border-black hover:text-black",
          )}
        >
          <Bookmark
            className={cn("size-3.5", isSaved && "fill-current")}
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <span>{isSaved ? t("savedArticle") : t("saveArticle")}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-line bg-white px-3.5 text-[12px] font-normal text-[#555555] transition-colors hover:border-black hover:text-black cursor-pointer"
        >
          <Share2 className="size-3.5" strokeWidth={1.7} aria-hidden="true" />
          <span>{t("shareArticle")}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "absolute bottom-3 end-3 z-20 flex gap-1.5 transition-all duration-300",
        isSaved
          ? "opacity-100 translate-y-0"
          : "opacity-100 md:translate-y-1.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-within:translate-y-0 md:focus-within:opacity-100",
        className,
      )}
    >
      <button
        type="button"
        onClick={handleSave}
        aria-label={isSaved ? t("savedArticle") : t("saveArticle")}
        aria-pressed={isSaved}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
          isSaved
            ? "bg-accent text-white"
            : "bg-white/95 text-ink hover:bg-ink hover:text-white",
        )}
      >
        <Bookmark
          className={cn("size-[17px]", isSaved && "fill-current")}
          strokeWidth={1.7}
        />
      </button>

      <button
        type="button"
        onClick={handleShare}
        aria-label={t("shareArticle")}
        className="inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
      >
        <Share2 className="size-[17px]" strokeWidth={1.7} />
      </button>
    </div>
  );
}
