"use client";

import * as React from "react";
import { Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn, copyToClipboard } from "@/lib/utils";

export interface SocialShareButtonsProps {
  url: string;
  text: string;
  className?: string;
}

/**
 * Reusable row of circular social share actions (WhatsApp, X, Telegram, LinkedIn, Email, Copy link).
 */
export function SocialShareButtons({
  url,
  text,
  className,
}: SocialShareButtonsProps) {
  const tShare = useTranslations("Share");
  const tCommon = useTranslations("Common");

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  const encodedFull = encodeURIComponent(`${text} ${url}`);

  const handleCopy = async () => {
    if (!url) return;
    const copied = await copyToClipboard(url);
    toast(copied ? tCommon("toasts.linkCopied") : url);
  };

  const circleClass =
    "inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-xs font-semibold ltr:tracking-wide rtl:tracking-normal text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white cursor-pointer";

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <a
        href={`https://wa.me/?text=${encodedFull}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tShare("whatsapp")}
        title={tShare("whatsapp")}
        className={circleClass}
      >
        WA
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tShare("x")}
        title={tShare("x")}
        className={circleClass}
      >
        X
      </a>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tShare("telegram")}
        title={tShare("telegram")}
        className={circleClass}
      >
        TG
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tShare("linkedin")}
        title={tShare("linkedin")}
        className={circleClass}
      >
        in
      </a>
      <a
        href={`mailto:?subject=${encodedText}&body=${encodedUrl}`}
        aria-label={tShare("email")}
        title={tShare("email")}
        className={circleClass}
      >
        @
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={tShare("copyLink")}
        title={tShare("copyLink")}
        className={circleClass}
      >
        <Copy className="size-4" />
      </button>
    </div>
  );
}
