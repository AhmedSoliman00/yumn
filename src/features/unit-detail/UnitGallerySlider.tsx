"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import type { UnitStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const UNIT_STATUS_BADGE: Record<UnitStatus, "ok" | "warn" | "off"> = {
  available: "ok",
  reserved: "warn",
  sold: "off",
};

export interface UnitGallerySliderProps {
  unitId: string;
  unitName: string;
  primaryPhotoKey: AssetKey;
  effectiveStatus: UnitStatus;
  statusLabel: string;
}

/**
 * Interactive crossfading photo gallery with thumbnails for the unit details view.
 */
export function UnitGallerySlider({
  unitId,
  unitName,
  primaryPhotoKey,
  effectiveStatus,
  statusLabel,
}: UnitGallerySliderProps) {
  const tCommon = useTranslations("Common");

  const galleryKeys = React.useMemo(() => {
    const candidates: AssetKey[] = [
      primaryPhotoKey,
      "plan",
      "bed2",
      "bath",
      "dining",
      "living2",
    ];
    return Array.from(new Set(candidates)).slice(0, 5);
  }, [primaryPhotoKey]);

  const [selection, setSelection] = React.useState<{
    unitId: string;
    key: AssetKey;
    manual: boolean;
  } | null>(null);
  const [galleryPaused, setGalleryPaused] = React.useState(false);

  const activeImageKey =
    selection &&
    selection.unitId === unitId &&
    galleryKeys.includes(selection.key)
      ? selection.key
      : galleryKeys[0];

  const activeGalleryIndex = Math.max(0, galleryKeys.indexOf(activeImageKey));

  React.useEffect(() => {
    if (galleryPaused || (selection?.unitId === unitId && selection.manual)) {
      return;
    }
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || galleryKeys.length <= 1) return;

    const timer = window.setInterval(() => {
      setSelection((prev) => {
        const curIdx =
          prev && prev.unitId === unitId
            ? Math.max(0, galleryKeys.indexOf(prev.key))
            : 0;
        const nextKey = galleryKeys[(curIdx + 1) % galleryKeys.length];
        return { unitId, key: nextKey, manual: false };
      });
    }, 5500);

    return () => window.clearInterval(timer);
  }, [galleryPaused, selection, unitId, galleryKeys]);

  const stepGallery = (delta: number) => {
    const nextIdx =
      (activeGalleryIndex + delta + galleryKeys.length) % galleryKeys.length;
    setSelection({ unitId, key: galleryKeys[nextIdx], manual: true });
  };

  return (
    <RevealOnScroll>
      <div
        onMouseEnter={() => setGalleryPaused(true)}
        onMouseLeave={() => setGalleryPaused(false)}
        className="group relative aspect-[4/3] overflow-hidden rounded-none border border-line bg-white"
      >
        <Badge
          variant={UNIT_STATUS_BADGE[effectiveStatus]}
          className="absolute start-3.5 top-3.5 z-10"
        >
          {statusLabel}
        </Badge>
        {galleryKeys.map((key, idx) => {
          const isCurrent = key === activeImageKey;
          const slideAsset = ASSETS[key];
          const isSlidePlan = key === "plan";
          return (
            <Image
              key={key}
              src={slideAsset.src}
              alt={isCurrent ? unitName : ""}
              fill
              priority={idx === 0}
              sizes="(max-width: 1024px) 100vw, 680px"
              aria-hidden={!isCurrent}
              className={cn(
                "transition-all duration-700",
                isSlidePlan ? "bg-white object-contain p-5" : "object-cover",
                isCurrent
                  ? "opacity-100 scale-100"
                  : "pointer-events-none opacity-0 scale-[1.03]",
              )}
            />
          );
        })}

        {galleryKeys.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => stepGallery(-1)}
              aria-label={tCommon("aria.previous")}
              className="absolute start-3 top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md opacity-100 transition-all hover:bg-ink hover:text-white md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="size-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => stepGallery(1)}
              aria-label={tCommon("aria.next")}
              className="absolute end-3 top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md opacity-100 transition-all hover:bg-ink hover:text-white md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="size-5 rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-5 gap-2">
        {galleryKeys.map((key, idx) => {
          const isSelected = key === activeImageKey;
          const thumbAsset = ASSETS[key];
          const isThumbPlan = key === "plan";
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelection({ unitId, key, manual: true })}
              aria-label={`${unitName} (${idx + 1})`}
              aria-pressed={isSelected}
              className={cn(
                "aspect-[4/3] cursor-pointer overflow-hidden rounded-none border-2 bg-white p-0 transition-all duration-200",
                isSelected
                  ? "border-accent opacity-100"
                  : "border-transparent opacity-70 hover:-translate-y-0.5 hover:opacity-100",
              )}
            >
              <Image
                src={thumbAsset.src}
                alt=""
                width={240}
                height={180}
                sizes="(max-width: 1024px) 20vw, 130px"
                className={cn(
                  "size-full",
                  isThumbPlan ? "object-contain p-1" : "object-cover",
                )}
              />
            </button>
          );
        })}
      </div>
    </RevealOnScroll>
  );
}
