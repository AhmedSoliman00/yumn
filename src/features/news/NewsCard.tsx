import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import type { NewsArticle } from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { NewsAuthorByline } from "./NewsAuthorByline";
import { NewsCardActions } from "./NewsCardActions";

export interface NewsCardProps {
  article: NewsArticle;
  locale: Locale;
  categoryLabel: string;
  readArticleLabel: string;
  layout?: "grid" | "list";
  className?: string;
}

/**
 * Reusable article card supporting Grid and List views across the News & Insights pages.
 */
export function NewsCard({
  article,
  locale,
  categoryLabel,
  readArticleLabel,
  layout = "grid",
  className,
}: NewsCardProps) {
  const isAr = locale === "ar";
  const title = isAr ? article.titleAr : article.titleEn;
  const excerpt = isAr ? article.excerptAr : article.excerptEn;
  const dateLabel = isAr ? article.dateAr : article.dateEn;
  const authorName = isAr ? article.authorAr : article.authorEn;
  const authorRole = isAr ? article.authorRoleAr : article.authorRoleEn;
  const avatarSrc = article.authorAvatar
    ? ASSETS[article.authorAvatar].src
    : undefined;
  const asset = ASSETS[article.img];
  const href = `/news/${article.slug}`;

  if (layout === "list") {
    return (
      <article
        className={cn(
          "group flex flex-col gap-5 border-b border-black/15 pb-6 transition-colors sm:flex-row sm:items-stretch",
          className,
        )}
      >
        <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-stone sm:h-auto sm:min-h-[200px] sm:w-[290px] md:w-[340px]">
          <Link href={href} className="relative block size-full">
            <Image
              src={asset.src}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, 340px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 to-black/25"
            />
          </Link>
          <NewsCardActions slug={article.slug} title={title} variant="overlay" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between py-1 text-start">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-[12px] font-normal text-[#60605d]">
              <span>{categoryLabel}</span>
              <span
                aria-hidden="true"
                className="inline-block size-1 bg-[#dbc9ad]"
              />
              <time dateTime={article.dateIso} className="text-[#777777]">
                {dateLabel}
              </time>
            </div>

            <h3 className="mt-2.5 text-[20px] font-normal leading-[1.6] text-black sm:text-[22px]">
              <Link
                href={href}
                className="transition-colors hover:text-[#477d69]"
              >
                {title}
              </Link>
            </h3>

            <p className="mt-2 line-clamp-2 max-w-[68ch] text-[14px] font-light leading-[1.8] text-[#60605d]">
              {excerpt}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#858582]/38 pt-3">
            <NewsAuthorByline
              authorName={authorName}
              authorRole={authorRole}
              avatarSrc={avatarSrc}
              size="sm"
            />
            <Link
              href={href}
              className="inline-flex min-h-[40px] items-center gap-2.5 text-[14px] font-normal text-[#242725] transition-colors hover:text-[#477d69]"
            >
              <span>{readArticleLabel}</span>
              <Image
                src="/icons/arrow-left-outline.svg"
                alt=""
                width={18}
                height={18}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group flex h-full flex-col", className)}>
      <div className="relative h-[246px] w-full shrink-0 overflow-hidden bg-stone">
        <Link href={href} className="relative block size-full">
          <Image
            src={asset.src}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 390px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/20"
          />
        </Link>
        <NewsCardActions slug={article.slug} title={title} variant="overlay" />
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 text-[11px] font-normal leading-[16px]">
        <span className="text-[#60605d]">{categoryLabel}</span>
        <time dateTime={article.dateIso} className="text-[#777777]">
          {dateLabel}
        </time>
      </div>

      <h3 className="mt-2.5 flex-1 text-start text-[19px] font-normal leading-[1.7] text-black">
        <Link href={href} className="transition-colors hover:text-[#477d69]">
          {title}
        </Link>
      </h3>

      <div className="mt-3 pt-1">
        <NewsAuthorByline
          authorName={authorName}
          authorRole={authorRole}
          avatarSrc={avatarSrc}
          size="sm"
        />
      </div>

      <div className="mt-4 border-t border-[#858582]/38">
        <Link
          href={href}
          className="inline-flex h-[52px] w-full items-center justify-between gap-2.5 text-[14px] font-normal text-[#242725] transition-colors hover:text-[#477d69]"
        >
          <span>{readArticleLabel}</span>
          <Image
            src="/icons/arrow-left-outline.svg"
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  );
}
