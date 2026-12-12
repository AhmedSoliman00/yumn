"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppState } from "@/features/app-state/AppStateProvider";

export function ContactModal() {
  const tContact = useTranslations("Contact");
  const tFooter = useTranslations("Footer");
  const tCommon = useTranslations("Common");
  const { contactOpen, closeAllModals, openRegister } = useAppState();

  const handleSocialClick = () => {
    toast(tCommon("toasts.accountSoon"));
  };

  return (
    <Dialog
      open={contactOpen}
      onOpenChange={(open) => {
        if (!open) closeAllModals();
      }}
    >
      <DialogContent closeLabel={tCommon("aria.close")}>
        <DialogHeader>
          <DialogTitle>{tContact("title")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-5.5">
          <div className="flex flex-col gap-0.5 text-sm">
            <a
              href="tel:+966506093838"
              className="flex items-center gap-3 border-b border-line py-3 transition-[padding,color] duration-200 hover:ps-2 hover:text-accent"
            >
              <b className="min-w-[76px] font-semibold text-ink">
                {tContact("phone")}
              </b>
              <span dir="ltr">{tFooter("phone")}</span>
            </a>

            <a
              href="https://wa.me/966506093838"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 border-b border-line py-3 transition-[padding,color] duration-200 hover:ps-2 hover:text-accent"
            >
              <b className="min-w-[76px] font-semibold text-ink">
                {tContact("whatsapp")}
              </b>
              <span dir="ltr">+966 50 609 3838</span>
            </a>

            <a
              href="mailto:info@yumn.sa"
              className="flex items-center gap-3 border-b border-line py-3 transition-[padding,color] duration-200 hover:ps-2 hover:text-accent"
            >
              <b className="min-w-[76px] font-semibold text-ink">
                {tContact("email")}
              </b>
              <span dir="ltr">{tFooter("email")}</span>
            </a>

            <div className="flex items-center gap-3 border-b border-line py-3">
              <b className="min-w-[76px] shrink-0 font-semibold text-ink">
                {tContact("addressLabel")}
              </b>
              <span className="text-ink2">{tContact("addressValue")}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSocialClick}
              aria-label="X"
              title="X"
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-all hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3.5 3.5l11 11M14.5 3.5l-11 11" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleSocialClick}
              aria-label="Instagram"
              title="Instagram"
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-all hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="14" height="14" rx="4" />
                <circle cx="10" cy="10" r="3.3" />
                <circle
                  cx="14.2"
                  cy="5.8"
                  r="0.9"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleSocialClick}
              aria-label="LinkedIn"
              title="LinkedIn"
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-all hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="3.5" y="8" width="2.6" height="8.5" />
                <circle cx="4.8" cy="4.9" r="1.6" />
                <path d="M8.6 8h2.5v1.2c.5-.9 1.5-1.5 2.8-1.5 2.1 0 3.1 1.3 3.1 3.6v5.2h-2.6v-4.7c0-1.2-.4-1.9-1.4-1.9-1.1 0-1.8.8-1.8 2v4.6H8.6z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleSocialClick}
              aria-label="YouTube"
              title="YouTube"
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-all hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2.5" y="5.5" width="17" height="11" rx="3.2" />
                <path d="M9.3 8.7l4 2.3-4 2.3z" fill="currentColor" />
              </svg>
            </button>
          </div>

          <Button type="button" onClick={() => openRegister("interest")}>
            {tContact("registerInterest")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
