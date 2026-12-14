"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { GoogleMapEmbed } from "@/components/shared/GoogleMapEmbed";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { getSaleelDistances } from "@/lib/data/repository";
import type { ProjectComputed } from "@/lib/data/types";
import { localized } from "@/lib/utils";

export interface SaleelLocationSectionProps {
  project: ProjectComputed;
}

/**
 * Saleel interactive Google Maps coordinate embed and nearby Riyadh distances (#p-loc).
 */
export function SaleelLocationSection({ project }: SaleelLocationSectionProps) {
  const locale = useLocale();
  const tSaleel = useTranslations("Saleel");
  const tListings = useTranslations("Listings");

  const distances = React.useMemo(() => getSaleelDistances(), []);

  const formatMinutesLabel = React.useCallback(
    (minutes: number) => {
      const unitWord =
        minutes >= 3 && minutes <= 10
          ? tSaleel("location.minPlural")
          : tSaleel("location.minSingular");
      return `${minutes} ${unitWord}`;
    },
    [tSaleel],
  );

  return (
    <section
      id="p-loc"
      className="relative z-10 scroll-mt-[126px] bg-sand py-22"
    >
      <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <RevealOnScroll>
          <GoogleMapEmbed
            lat={project.lat}
            lon={project.lon}
            locale={locale}
            title={localized(project, locale)}
            openInMapsLabel={tListings("map.openInGoogleMaps")}
          />
        </RevealOnScroll>

        <div>
          <RevealOnScroll>
            <div className="kicker">{tSaleel("location.kicker")}</div>
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <h2 className="mt-2.5 mb-1.5 text-[clamp(26px,3vw,38px)] font-medium text-ink">
              {tSaleel("location.title")}
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={200}>
            <ul className="mt-6 divide-y divide-line">
              {distances.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-4 py-3.5 transition-all duration-300 hover:px-2.5 hover:text-accent-d"
                >
                  <span className="text-ink2">{localized(item, locale)}</span>
                  <b className="whitespace-nowrap font-semibold text-ink">
                    {formatMinutesLabel(item.minutes)}
                  </b>
                </li>
              ))}
            </ul>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
