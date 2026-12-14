"use client";

import * as React from "react";
import Image from "next/image";
import { KeyRound, Leaf, ShieldCheck, Sparkles, Sun, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ASSETS } from "@/lib/data/assets";
import { getSaleelAmenities } from "@/lib/data/repository";
import type { AmenityIcon } from "@/lib/data/types";
import { localized } from "@/lib/utils";

const AMENITY_ICON_MAP: Record<
  AmenityIcon,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  leaf: Leaf,
  sun: Sun,
  shield: ShieldCheck,
  key: KeyRound,
  users: Users,
  spark: Sparkles,
};

export interface SaleelAmenitiesAndTourProps {
  onOpenRegister: (interest?: string, projectId?: string) => void;
}

/**
 * Saleel community amenities grid (#p-amen) and 360° virtual tour CTA (#p-tour).
 */
export function SaleelAmenitiesAndTour({
  onOpenRegister,
}: SaleelAmenitiesAndTourProps) {
  const locale = useLocale();
  const tSaleel = useTranslations("Saleel");
  const amenities = React.useMemo(() => getSaleelAmenities(), []);

  return (
    <>
      <section
        id="p-amen"
        className="relative z-10 scroll-mt-[126px] bg-white py-22"
      >
        <div className="wrap">
          <RevealOnScroll>
            <SectionHeader
              kicker={tSaleel("amenities.kicker")}
              title={tSaleel("amenities.title")}
            />
          </RevealOnScroll>

          <div className="grid grid-cols-1 gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
            {amenities.map((amenity, idx) => {
              const Icon = AMENITY_ICON_MAP[amenity.icon];
              return (
                <RevealOnScroll
                  key={amenity.id}
                  delay={idx * 70}
                  className="bg-white"
                >
                  <div className="group h-full bg-white px-6 py-7 transition-colors duration-300 hover:bg-ink hover:text-white">
                    <Icon
                      className="mb-3 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                      strokeWidth={1.6}
                    />
                    <h3 className="mb-1 text-base font-semibold">
                      {localized(amenity, locale)}
                    </h3>
                    <p className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                      {locale === "ar" ? amenity.descAr : amenity.descEn}
                    </p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="p-tour"
        className="relative z-10 scroll-mt-[126px] bg-white py-14"
      >
        <div className="wrap">
          <RevealOnScroll>
            <div className="group relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-none bg-ink text-center text-white">
              <Image
                src={ASSETS.living2.src}
                alt={tSaleel("tour360.title")}
                fill
                sizes="(max-width: 1240px) 100vw, 1200px"
                className="object-cover opacity-55 transition-all duration-700 group-hover:scale-105 group-hover:opacity-45"
              />
              <div className="relative z-10 flex flex-col items-center gap-4.5 px-5 py-10">
                <div className="kicker text-white">
                  {tSaleel("tour360.kicker")}
                </div>
                <h2 className="text-[clamp(28px,3.6vw,46px)] font-normal">
                  {tSaleel("tour360.title")}
                </h2>
                <Button
                  variant="light"
                  onClick={() => onOpenRegister("tour", "saleel")}
                >
                  {tSaleel("tour360.cta")}
                </Button>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
