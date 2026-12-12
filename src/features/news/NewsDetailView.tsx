import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ASSETS } from "@/lib/data/assets";
import type { NewsArticle } from "@/lib/data/news";
import type { Locale } from "@/lib/data/types";
import { NewsAuthorByline } from "./NewsAuthorByline";
import { NewsCard } from "./NewsCard";
import { NewsCardActions } from "./NewsCardActions";

export interface NewsDetailViewProps {
  article: NewsArticle;
  related: NewsArticle[];
  locale: Locale;
}

/**
 * Editorial article detail layout matching the Yumn Figma blog detail design.
 */
export async function NewsDetailView({
  article,
  related,
  locale,
}: NewsDetailViewProps) {
  const t = await getTranslations({ locale, namespace: "NewsPage" });

  const isAr = locale === "ar";
  const title = isAr ? article.titleAr : article.titleEn;
  const excerpt = isAr ? article.excerptAr : article.excerptEn;
  const intro = isAr
    ? (article.introAr ?? article.excerptAr)
    : (article.introEn ?? article.excerptEn);
  const dateLabel = isAr ? article.dateAr : article.dateEn;
  const authorName = isAr ? article.authorAr : article.authorEn;
  const authorRole = isAr ? article.authorRoleAr : article.authorRoleEn;
  const avatarSrc = article.authorAvatar
    ? ASSETS[article.authorAvatar].src
    : undefined;
  const quote = isAr ? article.quoteAr : article.quoteEn;
  const categoryLabel = t(`categories.${article.category}`);
  const coverAsset = ASSETS[article.img];
  const inlineAsset = ASSETS[article.inlineImg ?? "news_detail_inline"];
  const inlineCaption = isAr
    ? (article.inlineCaptionAr ?? "مساحات مدروسة، وتفاصيل تمنح الحياة اتزانها.")
    : (article.inlineCaptionEn ?? "Thoughtful spaces and details that bring balance to everyday life.");

  const primarySection = article.sections[0];
  const closingSections = article.sections.slice(1);

  return (
    <main className="bg-white pb-20">
      {/* Breadcrumbs */}
      <div className="mx-auto w-full max-w-[1252px] px-6 pt-6">
        <Breadcrumbs
          separator="slash"
          ariaLabel={t("breadcrumbAria")}
          items={[
            { label: t("breadcrumbHome"), href: "/" },
            { label: t("breadcrumbCurrent"), href: "/news" },
            { label: t("breadcrumbArticle") },
          ]}
        />
      </div>

      {/* Centered Article Header */}
      <header className="mx-auto mt-2 w-full max-w-[820px] px-6 text-center">
        <p className="text-[11px] font-normal leading-[18px] text-[#1f3b34]">
          {categoryLabel}
        </p>

        <h1 className="mt-3 text-[30px] font-medium leading-[1.45] ltr:tracking-[-0.02em] rtl:tracking-normal text-black sm:text-[40px] lg:text-[44px] lg:leading-[1.8]">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-[690px] text-[13px] font-normal leading-[28.6px] text-[#777777] sm:text-[14px]">
          {excerpt}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-[11px] font-normal text-[#777777]">
          <NewsAuthorByline
            authorName={authorName}
            authorRole={authorRole}
            avatarSrc={avatarSrc}
            size="md"
          />
          <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:inline-block" />
          <time dateTime={article.dateIso}>{dateLabel}</time>
          <span>{t("minRead", { minutes: article.readTimeMinutes })}</span>
          <NewsCardActions slug={article.slug} title={title} variant="inline" />
        </div>
      </header>

      {/* Wide Hero Figure */}
      <figure className="mx-auto mt-6 w-full max-w-[1252px] px-6">
        <div className="relative h-[280px] w-full overflow-hidden bg-stone sm:h-[420px] lg:h-[530px]">
          <Image
            src={coverAsset.src}
            alt={title}
            fill
            priority
            sizes="(max-width: 1252px) 100vw, 1204px"
            className="object-cover"
          />
        </div>
      </figure>

      {/* Centered Editorial Body Column */}
      <article className="mx-auto mt-8 w-full max-w-[968px] px-6">
        <div className="flex flex-col gap-6 border-b border-black/33 pb-12 text-start">
          {/* Lead / Intro Paragraph */}
          <p className="max-w-[760px] text-[15px] font-normal leading-[2.2] text-[#777777] sm:text-[16px]">
            {intro}
          </p>

          {/* First Section */}
          {primarySection && (
            <section className="flex max-w-[760px] flex-col gap-3 pt-2">
              <h2 className="text-[24px] font-medium leading-[1.7] ltr:tracking-[-0.02em] rtl:tracking-normal text-black sm:text-[29px]">
                {isAr ? primarySection.headingAr : primarySection.headingEn}
              </h2>
              {(isAr
                ? primarySection.paragraphsAr
                : primarySection.paragraphsEn
              ).map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-[15px] font-normal leading-[2.2] text-[#777777] sm:text-[16px]"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          )}

          {/* Editorial Pull Quote */}
          <blockquote className="py-4 text-[21px] font-normal leading-[1.85] text-black sm:text-[25px] sm:leading-[52.5px]">
            {quote}
          </blockquote>

          {/* Inline Article Photo & Figcaption */}
          <figure className="w-full">
            <div className="relative h-[240px] w-full overflow-hidden bg-stone sm:h-[360px] lg:h-[435px]">
              <Image
                src={inlineAsset.src}
                alt={inlineCaption}
                fill
                sizes="(max-width: 968px) 100vw, 920px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 max-w-[760px] text-[11px] font-normal leading-[18px] text-[#777777] sm:text-[12px]">
              {inlineCaption}
            </figcaption>
          </figure>

          {/* Closing Section(s) */}
          {closingSections.map((section, idx) => (
            <section key={idx} className="flex max-w-[760px] flex-col gap-3 pt-4">
              <h2 className="text-[24px] font-medium leading-[1.7] ltr:tracking-[-0.02em] rtl:tracking-normal text-black sm:text-[29px]">
                {isAr ? section.headingAr : section.headingEn}
              </h2>
              {(isAr ? section.paragraphsAr : section.paragraphsEn).map(
                (paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-[15px] font-normal leading-[2.2] text-[#777777] sm:text-[16px]"
                  >
                    {paragraph}
                  </p>
                ),
              )}
            </section>
          ))}
        </div>
      </article>

      {/* Related Section: Horizons Worth Reading */}
      {related.length > 0 && (
        <section className="mx-auto mt-16 w-full max-w-[1252px] px-6 text-start">
          <h2 className="text-[24px] font-medium leading-[1.65] ltr:tracking-[-0.02em] rtl:tracking-normal text-black sm:text-[28px]">
            {t("horizonsTitle")}
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {related.map((item) => (
              <NewsCard
                key={item.slug}
                article={item}
                locale={locale}
                categoryLabel={t(`categories.${item.category}`)}
                readArticleLabel={t("readArticle")}
                layout="grid"
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
