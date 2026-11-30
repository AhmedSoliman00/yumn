"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { cn } from "@/lib/utils";

interface StatItem {
  key: "units" | "projects" | "beneficiaries" | "satisfaction";
  iconSrc: string;
  target: number;
  prefix?: string;
  suffix?: string;
}

const ABOUT_STATS: readonly StatItem[] = [
  {
    key: "units",
    iconSrc: "/icons/stat-house.svg",
    target: 2500,
    prefix: "+",
  },
  {
    key: "projects",
    iconSrc: "/icons/stat-building.svg",
    target: 18,
  },
  {
    key: "beneficiaries",
    iconSrc: "/icons/stat-users.svg",
    target: 10000,
    prefix: "+",
  },
  {
    key: "satisfaction",
    iconSrc: "/icons/stat-award.svg",
    target: 98,
    suffix: "%",
  },
] as const;

/**
 * Warm beige company metrics strip reusing AnimatedCounter and downloaded 30x30 SVG icons.
 */
export function AboutStatsStrip() {
  const t = useTranslations("AboutPage.stats");

  return (
    <section className="bg-[#fff9f3] pt-[30px]">
      <div className="flex min-h-[235px] items-center bg-[#faf1e6] py-8">
        <div className="mx-auto grid w-full max-w-[1252px] grid-cols-2 gap-y-8 px-6 lg:grid-cols-4 lg:gap-y-0">
          {ABOUT_STATS.map((stat, index) => (
            <div
              key={stat.key}
              className={cn(
                "flex flex-col items-center justify-center gap-[9px] px-4 py-2 text-center",
                index % 2 === 1 && "border-s border-black/15",
                index === 2 && "lg:border-s lg:border-black/15",
              )}
            >
              <Image
                src={stat.iconSrc}
                alt=""
                width={30}
                height={30}
                aria-hidden="true"
                className="shrink-0"
              />
              <bdi dir="ltr" className="text-[32px] font-light leading-tight text-black sm:text-[36px]">
                <AnimatedCounter
                  target={stat.target}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
              </bdi>
              <span className="text-[15px] font-light text-black sm:text-[16px]">
                {t(stat.key)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
