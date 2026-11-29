"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useAppState } from "@/features/app-state/AppStateProvider";

interface ContactDetailRowProps {
  iconSrc: string;
  label: string;
  children: React.ReactNode;
}

function ContactDetailRow({ iconSrc, label, children }: ContactDetailRowProps) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="pt-0.5 shrink-0">
        <Image
          src={iconSrc}
          alt=""
          width={19}
          height={19}
          aria-hidden="true"
          className="shrink-0"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-normal leading-[16.5px] text-[#777777]">
          {label}
        </span>
        {children}
      </div>
    </div>
  );
}

/**
 * Reusable contact details column and dark project-visit CTA card.
 */
export function ContactInfoPanel() {
  const t = useTranslations("ContactPage");
  const { openRegister } = useAppState();

  return (
    <div className="flex w-full flex-col lg:max-w-[440px]">
      <h2 className="text-[30px] font-normal leading-[1.45] text-black sm:text-[36px] lg:leading-[64.8px]">
        {t("infoTitle")}
      </h2>

      <p className="mt-4 max-w-[386px] text-[14px] font-normal leading-[28.7px] text-[#60605d]">
        {t("infoSubtitle")}
      </p>

      <div className="mt-8 flex flex-col gap-7">
        <ContactDetailRow iconSrc="/icons/phone.svg" label={t("callUsLabel")}>
          <a
            href="tel:+966112000000"
            dir="ltr"
            className="inline-block text-[14px] font-normal leading-[21px] text-black transition-colors hover:text-accent text-start"
          >
            {t("callUsValue")}
          </a>
        </ContactDetailRow>

        <ContactDetailRow iconSrc="/icons/mail.svg" label={t("emailUsLabel")}>
          <a
            href="mailto:info@yumn.sa"
            dir="ltr"
            className="inline-block text-[14px] font-normal leading-[21px] text-black transition-colors hover:text-accent text-start"
          >
            {t("emailUsValue")}
          </a>
        </ContactDetailRow>

        <ContactDetailRow
          iconSrc="/icons/map-pin.svg"
          label={t("locationLabel")}
        >
          <p className="text-[14px] font-normal leading-[28.7px] text-black">
            {t("locationValue")}
          </p>
        </ContactDetailRow>
      </div>

      {/* Visit Request CTA Card */}
      <div className="mt-10 w-full max-w-[335px] bg-black p-[28px] text-white">
        <h3 className="text-[18px] font-medium leading-[27px] text-white">
          {t("visitCardTitle")}
        </h3>
        <p className="mt-3.5 text-[14px] font-light leading-[26.6px] text-white">
          {t("visitCardLine1")}
          <br />
          {t("visitCardLine2")}
        </p>
        <button
          type="button"
          onClick={() => openRegister("visit")}
          className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-3 border border-white bg-white px-4 py-3 text-[14px] font-normal leading-[22px] text-black transition-colors hover:bg-neutral-200 cursor-pointer"
        >
          <span>{t("visitCardCta")}</span>
          <Image
            src="/icons/arrow-left-dark.svg"
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className="shrink-0 ltr:rotate-180"
          />
        </button>
      </div>
    </div>
  );
}
