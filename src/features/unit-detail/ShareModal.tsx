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

  const handleCopy = async () => {
    if (!shareUrl) return;
    const copied = await copyToClipboard(shareUrl);
    toast(copied ? tCommon("toasts.linkCopied") : shareUrl);
  };

  const shareCircleClass =
    "inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white cursor-pointer";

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
              <div className="flex items-center justify-between gap-2">
                <span
                  dir="ltr"
                  className="break-all text-start text-xs text-mute"
                >
                  {shareUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={tShare("copyLink")}
                  title={tShare("copyLink")}
                  className="inline-flex size-8 shrink-0 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
                >
                  <Copy className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void handleCopy();
                }}
                aria-label={tShare("instagram")}
                title={tShare("instagram")}
                className={shareCircleClass}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 17 17"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 7.66667C1 4.52417 1 2.9525 1.97667 1.97667C2.95334 1.00084 4.52417 1 7.66667 1H9.33334C12.4758 1 14.0475 1 15.0233 1.97667C15.9992 2.95334 16 4.52417 16 7.66667V9.33334C16 12.4758 16 14.0475 15.0233 15.0233C14.0467 15.9992 12.4758 16 9.33334 16H7.66667C4.52417 16 2.9525 16 1.97667 15.0233C1.00084 14.0467 1 12.4758 1 9.33334V7.66667Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M12.25 6C12.9404 6 13.5 5.44036 13.5 4.75C13.5 4.05965 12.9404 3.5 12.25 3.5C11.5596 3.5 11 4.05965 11 4.75C11 5.44036 11.5596 6 12.25 6Z"
                    fill="currentColor"
                  />
                  <path
                    d="M11 8.5C11 9.88071 9.88071 11 8.5 11C7.11929 11 6 9.88071 6 8.5C6 7.11929 7.11929 6 8.5 6C9.88071 6 11 7.11929 11 8.5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                </svg>
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tShare("linkedin")}
                title={tShare("linkedin")}
                className={shareCircleClass}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M7.8575 7.47417H10.9525V9.01583C11.3983 8.12917 12.5417 7.3325 14.2592 7.3325C17.5517 7.3325 18.3333 9.0975 18.3333 12.3358V18.3333H15V13.0733C15 11.2292 14.5542 10.1892 13.4192 10.1892C11.845 10.1892 11.1908 11.31 11.1908 13.0725V18.3333H7.8575V7.47417ZM2.14167 18.1917H5.475V7.3325H2.14167V18.1917ZM5.9525 3.79167C5.95262 4.07106 5.89721 4.3477 5.78949 4.60549C5.68177 4.86328 5.52388 5.09709 5.325 5.29333C5.12553 5.49176 4.88892 5.64895 4.62869 5.7559C4.36845 5.86286 4.08969 5.91748 3.80833 5.91667C3.24134 5.91539 2.69743 5.69191 2.29333 5.29417C2.09525 5.0972 1.93794 4.86312 1.83041 4.60531C1.72288 4.34749 1.66724 4.07101 1.66667 3.79167C1.66667 3.2275 1.89167 2.6875 2.29417 2.28917C2.69725 1.8899 3.24181 1.66615 3.80917 1.66667C4.3775 1.66667 4.9225 1.89083 5.325 2.28917C5.7275 2.6875 5.9525 3.2275 5.9525 3.79167Z"
                    fillRule="evenodd"
                    clipRule="evenodd"
                    fill="currentColor"
                  />
                </svg>
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tShare("x")}
                title={tShare("x")}
                className={shareCircleClass}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M11.5463 8.755L17.5962 1.87375H16.1625L10.9088 7.85L6.71375 1.875H1.875L8.21875 10.91L1.875 18.1237H3.30875L8.855 11.815L13.2862 18.1237H18.125L11.5463 8.755ZM9.5825 10.9888L8.94 10.0888L3.825 2.93H6.0275L10.155 8.7075L10.7975 9.6075L16.1625 17.1163H13.9612L9.5825 10.9888Z"
                    fill="currentColor"
                  />
                </svg>
              </a>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
