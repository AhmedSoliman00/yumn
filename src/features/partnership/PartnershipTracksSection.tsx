"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  PARTNERSHIP_TRACKS,
  type PartnershipTrack,
} from "@/lib/schemas/partnership";

/**
 * Collaboration tracks grid allowing visitors to pick a partnership path and jump to the form.
 */
export function PartnershipTracksSection() {
  const t = useTranslations("PartnershipPage");

  const handleSelectTrack = (track: PartnershipTrack) => {
    window.dispatchEvent(
      new CustomEvent<PartnershipTrack>("yumn:select-partnership-track", {
        detail: track,
      }),
    );
    document
      .getElementById("partnership-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="bg-white pt-16 lg:pt-[112px]">
      <div className="mx-auto w-full max-w-[1252px] px-6">
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[2px] w-6 shrink-0 bg-[#a2d5c6]"
            />
            <span className="text-[12px] font-normal leading-[21.6px] text-black">
              {t("tracksEyebrow")}
            </span>
          </div>

          <h2 className="mt-2.5 text-[30px] font-medium leading-[1.4] text-black sm:text-[36px] lg:text-[40px] lg:leading-[60px]">
            {t("tracksTitle")}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-[10px]">
          {PARTNERSHIP_TRACKS.map((track) => (
            <article
              key={track}
              className="flex flex-col items-start border-t-[0.8px] border-[#e5e5e1] pt-[25px]"
            >
              <span className="text-[11px] font-normal leading-[16.5px] text-[#777777]">
                {t(`tracks.${track}.number`)}
              </span>

              <h3 className="mt-5 text-[24px] font-normal leading-[42px] text-black">
                {t(`tracks.${track}.title`)}
              </h3>

              <p className="py-[15px] text-[13px] font-normal leading-[26.65px] text-[#60605d]">
                {t(`tracks.${track}.description`)}
              </p>

              <button
                type="button"
                onClick={() => handleSelectTrack(track)}
                className="group mt-auto inline-flex h-[41px] min-h-[41px] items-center justify-center gap-3 border border-[#242725] bg-transparent px-[22px] text-[14px] font-normal leading-[22px] text-[#242725] transition-colors hover:bg-[#242725] hover:text-white cursor-pointer"
              >
                <span>{t("trackCta")}</span>
                <Image
                  src="/icons/arrow-left-outline.svg"
                  alt=""
                  width={18}
                  height={18}
                  aria-hidden="true"
                  className="shrink-0 transition-[filter] ltr:rotate-180 group-hover:invert"
                />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
