"use client";

import * as React from "react";
import { Copy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { getProjectBySlug, getUnitById } from "@/lib/data/repository";
import { formatNumber, localized } from "@/lib/utils";

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function ShareModal() {
  const locale = useLocale();
  const tShare = useTranslations("Share");
  const tCommon = useTranslations("Common");
  const { shareTarget, unitStatusOverrides, closeAllModals } = useAppState();

  const unit = React.useMemo(
    () =>
      shareTarget?.kind === "unit"
        ? getUnitById(shareTarget.id, unitStatusOverrides)
        : undefined,
    [shareTarget, unitStatusOverrides],
  );

  const project = React.useMemo(
    () =>
      shareTarget?.kind === "project"
        ? getProjectBySlug(shareTarget.id, unitStatusOverrides)
        : unit
          ? getProjectBySlug(unit.p)
          : undefined,
    [shareTarget, unit, unitStatusOverrides],
  );

  const isProjectShare = shareTarget?.kind === "project" && Boolean(project);
  const unitName = unit
    ? `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`
    : "";
  const projectName = project ? localized(project, locale) : unit?.p ?? "";
  const shareTitle = isProjectShare ? projectName : unitName;
  const shareUrl = isProjectShare && project
    ? `https://yumn.sa/projects/${project.slug}`
    : unit
      ? `https://yumn.sa/units/${unit.p}/${unit.id}`
      : "";
  const shareText = isProjectShare && project
    ? `${projectName} · ${tCommon(`districts.${project.d}`)}, ${tCommon(`cities.${project.city}`)}${
        project.from !== null
          ? ` · ${formatNumber(project.from)} ${tCommon("units.currencyCode")}`
          : ""
      }`
    : unit
      ? `${unitName} · ${projectName} · ${formatNumber(unit.price)} ${tCommon("units.currencyCode")}`
      : "";

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedFull = encodeURIComponent(`${shareText} ${shareUrl}`);

  const handleCopy = async () => {
    if (!shareUrl) return;
    const copied = await copyToClipboard(shareUrl);
    toast(copied ? tCommon("toasts.linkCopied") : shareUrl);
  };

  const shareCircleClass =
    "inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-xs font-semibold text-ink transition-all hover:border-ink hover:bg-ink hover:text-white cursor-pointer";

  return (
    <Dialog
      open={Boolean(unit || isProjectShare)}
      onOpenChange={(open) => {
        if (!open) closeAllModals();
      }}
    >
      <DialogContent closeLabel={tCommon("aria.close")}>
        <DialogHeader>
          <DialogTitle>
            {isProjectShare ? tShare("projectTitle") : tShare("title")}
          </DialogTitle>
        </DialogHeader>
        {(unit || isProjectShare) && (
          <div className="flex flex-col gap-4 p-5.5">
            <div className="flex flex-col gap-1.5 rounded-none bg-sand px-4 py-3.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <b className="font-semibold text-ink">{shareTitle}</b>
                {unit ? (
                  <CurrencyDisplay amount={unit.price} className="font-semibold" />
                ) : (
                  project?.from !== null &&
                  project?.from !== undefined && (
                    <CurrencyDisplay amount={project.from} className="font-semibold" />
                  )
                )}
              </div>
              <span
                dir="ltr"
                className="break-all text-start text-xs text-mute"
              >
                {shareUrl}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodedFull}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tShare("whatsapp")}
                title={tShare("whatsapp")}
                className={shareCircleClass}
              >
                WA
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tShare("x")}
                title={tShare("x")}
                className={shareCircleClass}
              >
                X
              </a>
              <a
                href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tShare("telegram")}
                title={tShare("telegram")}
                className={shareCircleClass}
              >
                TG
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tShare("linkedin")}
                title={tShare("linkedin")}
                className={shareCircleClass}
              >
                in
              </a>
              <a
                href={`mailto:?subject=${encodedText}&body=${encodedUrl}`}
                aria-label={tShare("email")}
                title={tShare("email")}
                className={shareCircleClass}
              >
                @
              </a>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={tShare("copyLink")}
                title={tShare("copyLink")}
                className={shareCircleClass}
              >
                <Copy className="size-4" />
              </button>
            </div>

            <small className="text-xs text-mute">
              {tShare("placeholderNote")}
            </small>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
