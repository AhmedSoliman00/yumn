"use client";

import * as React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import type { LightboxItem } from "@/features/app-state/AppStateProvider";
import { ASSETS } from "@/lib/data/assets";
import { getSaleelGallery } from "@/lib/data/repository";
import { cn, localized } from "@/lib/utils";

export interface SaleelGalleryAndMasterplanProps {
  onOpenLightbox: (items: LightboxItem[], index: number, solo?: boolean) => void;
}

/**
 * Saleel bento design gallery (#p-design) and zoomable masterplan diagram (#p-master).
 */
export function SaleelGalleryAndMasterplan({
  onOpenLightbox,
}: SaleelGalleryAndMasterplanProps) {
  const locale = useLocale();
  const tSaleel = useTranslations("Saleel");

  const gallery = React.useMemo(() => getSaleelGallery(), []);

  const galleryItems: LightboxItem[] = React.useMemo(
    () =>
      gallery.map((item) => {
        const label = localized(item, locale);
        return {
          src: ASSETS[item.img].src,
          alt: label,
          caption: label,
        };
      }),
    [gallery, locale],
  );

  return (
    <>
      <section
        id="p-design"
        className="relative z-10 scroll-mt-[126px] bg-white py-22"
      >
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("design.kicker")}
              title={tSaleel("design.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <div className="grid grid-cols-2 auto-rows-[160px] gap-3 md:grid-cols-4 md:auto-rows-[210px]">
              {gallery.map((item, idx) => {
                const label = localized(item, locale);
                const spanClass =
                  idx === 0
                    ? "col-span-2 row-span-2"
                    : idx === 5
                      ? "col-span-2"
                      : "";

                return (
                  <button
                    key={item.img}
                    type="button"
                    onClick={() => onOpenLightbox(galleryItems, idx)}
                    aria-label={label}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-none bg-stone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      spanClass,
                    )}
                  >
                    <Image
                      src={ASSETS[item.img].src}
                      alt={label}
                      fill
                      sizes={
                        idx === 0 || idx === 5
                          ? "(max-width: 768px) 100vw, 600px"
                          : "(max-width: 768px) 50vw, 300px"
                      }
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.08]"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[rgba(20,17,13,0.75)] to-transparent px-3.5 pt-7 pb-3 text-start text-[13px] text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section
        id="p-master"
        className="relative z-10 scroll-mt-[126px] bg-sand py-22"
      >
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("masterplan.kicker")}
              title={tSaleel("masterplan.title")}
            />
          </RevealOnScroll>

          <RevealOnScroll variant="curtain" delay={100}>
            <button
              type="button"
              onClick={() =>
                onOpenLightbox(
                  [
                    {
                      src: ASSETS.master.src,
                      alt: tSaleel("masterplan.title"),
                    },
                  ],
                  0,
                  true,
                )
              }
              aria-label={tSaleel("masterplan.enlargeAria")}
              className="group block w-full cursor-zoom-in overflow-hidden rounded-none border border-line bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image
                src={ASSETS.master.src}
                alt={tSaleel("masterplan.title")}
                width={ASSETS.master.width}
                height={ASSETS.master.height}
                sizes="(max-width: 1240px) 100vw, 1200px"
                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </button>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
