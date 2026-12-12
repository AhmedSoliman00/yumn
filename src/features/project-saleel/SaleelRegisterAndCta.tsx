"use client";

import { Building2, Calendar, Compass, Download, Mail, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { RegistrationForm } from "@/features/registration/RegistrationForm";

export interface SaleelRegisterAndCtaProps {
  onScrollToSection: (id: string) => void;
  onOpenRegister: (interest?: string, projectId?: string) => void;
  onOpenContact: () => void;
}

export function SaleelRegisterAndCta({
  onScrollToSection,
  onOpenRegister,
  onOpenContact,
}: SaleelRegisterAndCtaProps) {
  const tSaleel = useTranslations("Saleel");
  const tChat = useTranslations("Chat");

  return (
    <>
      {/* 4-Action CTA Band (#p-cta) */}
      <section id="p-cta" className="relative z-10 bg-white py-14">
        <div className="wrap">
          <RevealOnScroll>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-none border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => onOpenRegister("brochure", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Download
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.downloadBrochureTitle")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.downloadBrochureDesc")}
                </small>
              </button>

              <button
                type="button"
                onClick={() => onOpenRegister("interest", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Calendar
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.bookVisitTitle")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.bookVisitDesc")}
                </small>
              </button>

              <button
                type="button"
                onClick={() => onOpenRegister("tour", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Compass
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.tour360Title")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.tour360Desc")}
                </small>
              </button>

              <button
                type="button"
                onClick={() => onOpenRegister("call", "saleel")}
                className="group flex cursor-pointer flex-col items-start gap-1.5 bg-white px-5.5 py-6.5 text-start text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
              >
                <Phone
                  className="mb-1.5 size-6 text-accent transition-all duration-300 group-hover:-translate-y-1 group-hover:text-hl"
                  strokeWidth={1.7}
                />
                <b className="text-base font-semibold">
                  {tSaleel("ctaBand.callbackTitle")}
                </b>
                <small className="text-[13px] text-mute transition-colors duration-300 group-hover:text-[#cfc7ba]">
                  {tSaleel("ctaBand.callbackDesc")}
                </small>
              </button>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Dark Registration Section (#p-register) */}
      <section
        id="p-register"
        className="relative z-10 scroll-mt-[126px] bg-ink py-22 text-white"
      >
        <div className="wrap grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <RevealOnScroll>
              <div className="kicker text-hl">
                {tSaleel("register.kicker")}
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <h2 className="mt-2.5 mb-3.5 text-[clamp(26px,3vw,38px)] font-medium text-white">
                {tSaleel("register.title")}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={200}>
              <p className="max-w-[52ch] text-base text-[#cfc7ba]">
                {tSaleel("register.description")}
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delay={150}>
            <RegistrationForm defaultProjectId="saleel" variant="dark" />
          </RevealOnScroll>
        </div>
      </section>

      {/* Floating Project Rail */}
      <aside
        aria-label={tChat("railAria")}
        className="fixed inset-x-0 bottom-0 z-55 flex flex-row overflow-hidden bg-[rgba(40,28,14,0.86)] shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md md:inset-x-auto md:top-1/2 md:bottom-auto md:end-0 md:-translate-y-1/2 md:flex-col md:rounded-none"
      >
        <a
          href="https://wa.me/966506093838"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-[62px] flex-1 flex-col items-center justify-center gap-1.5 border-e border-white/15 px-1 py-2 text-center text-[9px] leading-tight uppercase ltr:tracking-wider rtl:tracking-normal text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-e-0 md:border-b md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 28 28"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5"
          >
            <path d="M4 24l1.6-5.2A10.5 10.5 0 1110 22.4L4 24z" />
            <path
              d="M10.5 9.5c0 4 3.5 7.5 7.5 7.5l1.2-2-2.4-1.2-1 1c-1.4-.6-2.5-1.7-3.1-3.1l1-1-1.2-2.4-2 1.2z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span>{tChat("whatsapp")}</span>
        </a>

        <button
          type="button"
          onClick={() => onOpenRegister("brochure", "saleel")}
          className="group flex min-h-[62px] flex-1 cursor-pointer flex-col items-center justify-center gap-1.5 border-e border-white/15 px-1 py-2 text-center text-[9px] leading-tight uppercase ltr:tracking-wider rtl:tracking-normal text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-e-0 md:border-b md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <Download
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("railBrochure")}</span>
        </button>

        <a
          href="tel:+966506093838"
          className="group flex min-h-[62px] flex-1 flex-col items-center justify-center gap-1.5 border-e border-white/15 px-1 py-2 text-center text-[9px] leading-tight uppercase ltr:tracking-wider rtl:tracking-normal text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-e-0 md:border-b md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <Phone
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("callUs")}</span>
        </a>

        <button
          type="button"
          onClick={() => onOpenRegister("interest", "saleel")}
          className="group flex min-h-[62px] flex-1 cursor-pointer flex-col items-center justify-center gap-1.5 px-1 py-2 text-center text-[9px] leading-tight uppercase ltr:tracking-wider rtl:tracking-normal text-white transition-colors hover:bg-white hover:text-ink md:min-h-[76px] md:w-[86px] md:flex-none md:border-b md:border-white/15 md:px-1.5 md:py-2.5 md:text-[10.5px]"
        >
          <Calendar
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tSaleel("hero.bookVisit")}</span>
        </button>

        <a
          href="#p-units"
          onClick={(e) => {
            e.preventDefault();
            onScrollToSection("p-units");
          }}
          className="group hidden min-h-[76px] w-[86px] flex-col items-center justify-center gap-1.5 border-b border-white/15 px-1.5 py-2.5 text-center text-[10.5px] leading-tight uppercase ltr:tracking-wider rtl:tracking-normal text-white transition-colors hover:bg-white hover:text-ink md:flex"
        >
          <Building2
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("railAvailableUnits")}</span>
        </a>

        <button
          type="button"
          onClick={onOpenContact}
          className="group hidden min-h-[76px] w-[86px] cursor-pointer flex-col items-center justify-center gap-1.5 px-1.5 py-2.5 text-center text-[10.5px] leading-tight uppercase ltr:tracking-wider rtl:tracking-normal text-white transition-colors hover:bg-white hover:text-ink md:flex"
        >
          <Mail
            className="size-[22px] transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.7}
          />
          <span>{tChat("railGetInTouch")}</span>
        </button>
      </aside>
    </>
  );
}
