"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { MessageCircle, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppState } from "@/features/app-state/AppStateProvider";

const ChatAssistant = dynamic(
  () => import("@/features/chat/ChatAssistant").then((m) => m.ChatAssistant),
  { ssr: false },
);

export function FloatingActions() {
  const tChat = useTranslations("Chat");
  const { chatOpen, setChatOpen, saleelTheme } = useAppState();
  const [hasOpened, setHasOpened] = React.useState(false);

  const handleOpenChat = () => {
    setHasOpened(true);
    setChatOpen(true);
  };

  const sideClass = saleelTheme ? "start-[22px]" : "end-[22px]";

  return (
    <>
      {/* Floating Phone Call Button */}
      <a
        href="tel:+966506093838"
        aria-label={tChat("callAria")}
        className={cn(
          "fixed bottom-[92px] z-[60] flex h-[58px] w-[58px] items-center justify-center rounded-full bg-white text-[var(--ink)] shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-[transform,background-color,color] duration-300 hover:-translate-y-0.5 hover:scale-110 hover:bg-[var(--accent)] hover:text-white",
          sideClass,
          saleelTheme && "max-md:bottom-[148px]",
        )}
      >
        <Phone className="size-6" strokeWidth={1.8} aria-hidden="true" />
      </a>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/966506093838"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tChat("whatsapp")}
        className={cn(
          "fixed bottom-[22px] z-[60] flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#1fa855] text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:scale-110 hover:shadow-[0_16px_36px_rgba(0,0,0,0.34)]",
          sideClass,
          saleelTheme && "max-md:bottom-[78px]",
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#1fa855] animate-ping-ring"
        />
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 24l1.6-5.2A10.5 10.5 0 1110 22.4L4 24z" />
          <path
            d="M10.5 9.5c0 4 3.5 7.5 7.5 7.5l1.2-2-2.4-1.2-1 1c-1.4-.6-2.5-1.7-3.1-3.1l1-1-1.2-2.4-2 1.2z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </a>

      {/* Floating Chat Toggle Button */}
      {!chatOpen && (
        <button
          type="button"
          onClick={handleOpenChat}
          aria-label={tChat("bubbleAria")}
          className={cn(
            "fixed bottom-[162px] z-[60] flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[var(--ink)] text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:scale-110 hover:bg-[var(--accent)] cursor-pointer",
            sideClass,
            saleelTheme && "max-md:bottom-[218px]",
          )}
        >
          <MessageCircle
            className="size-[26px]"
            strokeWidth={1.7}
            aria-hidden="true"
          />
          {!hasOpened && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 end-0.5 size-3.5 rounded-full border-2 border-white bg-[#e2483d]"
            />
          )}
        </button>
      )}

      {chatOpen && <ChatAssistant />}
    </>
  );
}
