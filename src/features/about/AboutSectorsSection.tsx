import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ASSETS, type AssetKey } from "@/lib/data/assets";

const SECTOR_CARDS: readonly {
  key: "residential" | "commercial" | "hospitality" | "mixed";
  img: AssetKey;
}[] = [
  { key: "residential", img: "sector_residential" },
  { key: "commercial", img: "sector_commercial" },
  { key: "hospitality", img: "sector_hospitality" },
  { key: "mixed", img: "sector_mixed" },
] as const;

/**
 * 4-card real estate development pathways showcase linking to category-filtered projects.
 */
export function AboutSectorsSection() {
  const t = useTranslations("AboutPage.sectors");

  return (
    <section className="bg-white py-12 lg:py-16">
      <div className="mx-auto flex w-full max-w-[1252px] flex-col gap-8 px-6">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:justify-between sm:text-start">
          <div className="flex flex-col gap-2.5">
            <span className="text-[14px] font-normal leading-[22px] text-black">
              {t("eyebrow")}
            </span>

            <h2 className="text-[26px] font-normal leading-tight text-black sm:text-[28px]">
              <span>{t("titleStart")} </span>
              <span className="text-[#777777]">{t("titleMuted")}</span>
            </h2>

            <p className="text-[14px] font-normal leading-[22px] text-black">
              {t("subtitle")}
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex h-[54px] w-fit shrink-0 items-center justify-center rounded-none border border-[#777777] bg-white px-[26px] text-[15px] font-normal leading-[22px] text-[#242725] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] active:scale-[0.98]"
          >
            <span>{t("viewAll")}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SECTOR_CARDS.map((sector) => {
            const title = t(`items.${sector.key}.title`);
            const tagline = t(`items.${sector.key}.tagline`);
            return (
              <Link
                key={sector.key}
                href={`/projects?cat=${sector.key}`}
                className="group relative flex h-[355px] items-end overflow-hidden bg-ink"
              >
                <Image
                  src={ASSETS[sector.img].src}
                  alt={title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/5"
                />
                <div className="relative z-10 flex w-full items-center justify-between gap-3 px-[22px] pb-6">
                  <div className="flex flex-col text-start">
                    <h3 className="text-[20px] font-normal leading-[34px] text-white">
                      {title}
                    </h3>
                    <p className="mt-1 text-[11px] font-light leading-[20.5px] text-white/75">
                      {tagline}
                    </p>
                  </div>

                  <Image
                    src="/icons/sector-arrow.svg"
                    alt=""
                    width={19}
                    height={19}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-300 ltr:rotate-180 group-hover:-translate-x-1 ltr:group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
