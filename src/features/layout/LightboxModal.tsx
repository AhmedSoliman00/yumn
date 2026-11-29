"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppState } from "@/features/app-state/AppStateProvider";

export function LightboxModal() {
  const tCommon = useTranslations("Common");
  const { lightboxModal, closeAllModals, openLightbox } = useAppState();

  const items = React.useMemo(
    () => lightboxModal?.items ?? [],
    [lightboxModal?.items],
  );
  const total = items.length;
  const solo = Boolean(lightboxModal?.solo) || total <= 1;
  const currentIndex =
    total > 0 ? ((lightboxModal?.index ?? 0) % total + total) % total : 0;
  const currentItem = total > 0 ? items[currentIndex] : null;

  const goPrev = React.useCallback(() => {
    if (!lightboxModal || solo || total === 0) return;
    openLightbox(items, (currentIndex - 1 + total) % total, lightboxModal.solo);
  }, [lightboxModal, solo, total, items, currentIndex, openLightbox]);

  const goNext = React.useCallback(() => {
    if (!lightboxModal || solo || total === 0) return;
    openLightbox(items, (currentIndex + 1) % total, lightboxModal.solo);
  }, [lightboxModal, solo, total, items, currentIndex, openLightbox]);

  React.useEffect(() => {
    if (!lightboxModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllModals();
        return;
      }
      if (solo) return;
      const isRtl = document.documentElement.dir === "rtl";
      if (e.key === "ArrowLeft") {
        if (isRtl) goNext();
        else goPrev();
      } else if (e.key === "ArrowRight") {
        if (isRtl) goPrev();
        else goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxModal, solo, closeAllModals, goPrev, goNext]);

  if (!lightboxModal || !currentItem) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tCommon("aria.lightbox")}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAllModals();
      }}
      className="fixed inset-0 z-110 flex flex-col items-center justify-center bg-black/90 p-5 animate-fade"
    >
      <button
        type="button"
        onClick={closeAllModals}
        aria-label={tCommon("aria.close")}
        className="absolute end-4 top-4 z-10 inline-flex size-11 items-center justify-center rounded-full text-white transition-all hover:rotate-90 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
      >
        <X className="size-6" />
      </button>

      {!solo && (
        <button
          type="button"
          onClick={goPrev}
          aria-label={tCommon("aria.previous")}
          className="absolute start-4 top-1/2 z-10 inline-flex size-13 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
        >
          <ChevronLeft className="size-6 rtl:rotate-180" />
        </button>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-w-[92vw] flex-col items-center justify-center animate-up"
      >
        <Image
          key={currentItem.src}
          src={currentItem.src}
          alt={currentItem.alt}
          width={1400}
          height={1000}
          sizes="92vw"
          className="max-h-[82vh] w-auto max-w-[92vw] rounded-[4px] object-contain"
          priority
        />
        {currentItem.caption && (
          <p className="mt-3 text-center text-sm text-white/90">
            {currentItem.caption}
          </p>
        )}
      </div>

      {!solo && (
        <button
          type="button"
          onClick={goNext}
          aria-label={tCommon("aria.next")}
          className="absolute end-4 top-1/2 z-10 inline-flex size-13 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
        >
          <ChevronRight className="size-6 rtl:rotate-180" />
        </button>
      )}
    </div>
  );
}
