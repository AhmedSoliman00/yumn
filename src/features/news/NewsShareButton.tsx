"use client";

import * as React from "react";
import Image from "next/image";
import { toast } from "sonner";

export interface NewsShareButtonProps {
  label: string;
  copiedMessage: string;
  title: string;
}

/**
 * Interactive article share button using Web Share API with clipboard fallback.
 */
export function NewsShareButton({
  label,
  copiedMessage,
  title,
}: NewsShareButtonProps) {
  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled native share or fallback to clipboard
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        toast.success(copiedMessage);
      } catch {
        toast.success(copiedMessage);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex min-h-[44px] items-center justify-center gap-2 text-[12px] font-normal text-[#777777] transition-colors hover:text-black cursor-pointer"
    >
      <span>{label}</span>
      <Image
        src="/icons/share.svg"
        alt=""
        width={15}
        height={15}
        aria-hidden="true"
        className="shrink-0"
      />
    </button>
  );
}
