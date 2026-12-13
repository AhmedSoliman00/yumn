"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { MessageSquare, SendHorizontal, X } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { getUnits } from "@/lib/data/repository";
import { cn } from "@/lib/utils";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Input } from "@/components/ui/input";

interface QuickReply {
  key: string;
  label: string;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  content: React.ReactNode;
}

const MENU_KEYS = [
  "find",
  "visit",
  "status",
  "finance",
  "maint",
  "handover",
  "broker",
  "human",
] as const;

const MAINT_TYPES = ["plumb", "elec", "ac", "fin", "other"] as const;

export function ChatAssistant() {
  const t = useTranslations("Chat");
  const router = useRouter();
  const {
    user,
    bookings,
    unitStatusOverrides,
    openRegister,
    openAuth,
    setChatOpen,
    saleelTheme,
  } = useAppState();

  const buildMainMenu = React.useCallback(
    (): QuickReply[] =>
      MENU_KEYS.map((key) => ({
        key,
        label: t(`menu.${key}`),
      })),
    [t],
  );

  const [messages, setMessages] = React.useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      sender: "bot",
      content: t("welcome"),
    },
  ]);
  const [quickReplies, setQuickReplies] = React.useState<QuickReply[]>(() =>
    buildMainMenu(),
  );
  const [inputValue, setInputValue] = React.useState("");
  const [maintStep, setMaintStep] = React.useState<0 | 1 | 2 | 3>(0);
  const [maintCategory, setMaintCategory] = React.useState("");
  const [maintUnit, setMaintUnit] = React.useState("");

  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const msgCounterRef = React.useRef(1);

  const nextId = React.useCallback(() => {
    msgCounterRef.current += 1;
    return `msg-${msgCounterRef.current}`;
  }, []);

  React.useEffect(() => {
    inputRef.current?.focus();
  }, []);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, quickReplies]);

  const appendMessage = React.useCallback(
    (sender: "bot" | "user", content: React.ReactNode) => {
      setMessages((prev) => [...prev, { id: nextId(), sender, content }]);
    },
    [nextId],
  );

  const backChip = React.useMemo<QuickReply[]>(
    () => [{ key: "menu", label: t("mainMenu") }],
    [t],
  );

  const handleAction = React.useCallback(
    (key: string, userLabel?: string) => {
      setQuickReplies([]);
      if (userLabel) {
        appendMessage("user", userLabel);
      }

      if (key === "menu") {
        setMaintStep(0);
        appendMessage("bot", t("whatCanIHelp"));
        setQuickReplies(buildMainMenu());
        return;
      }

      if (key === "find") {
        setMaintStep(0);
        appendMessage("bot", t("findAsk"));
        setQuickReplies([
          { key: "b1", label: "1" },
          { key: "b2", label: "2" },
          { key: "b3", label: "3" },
          { key: "b4", label: "4+" },
          { key: "b0", label: t("anyBedrooms") },
        ]);
        return;
      }

      if (/^b[0-4]$/.test(key)) {
        const beds = key === "b0" ? "any" : key.slice(1);
        const availableUnits = getUnits(unitStatusOverrides).filter((unit) => {
          if (unit.status !== "available") return false;
          if (beds === "any") return true;
          if (beds === "4") return unit.beds >= 4;
          return unit.beds === Number(beds);
        });

        const target =
          beds === "any"
            ? "/units?status=available"
            : `/units?beds=${beds}&status=available`;
        router.push(target);

        appendMessage("bot", t("findFound", { count: availableUnits.length }));
        setQuickReplies(backChip);
        return;
      }

      if (key === "visit") {
        appendMessage("bot", t("visitOpening"));
        setQuickReplies(backChip);
        setTimeout(() => {
          openRegister("interest");
        }, 450);
        return;
      }

      if (key === "status") {
        if (!user) {
          appendMessage("bot", t("statusSignInPrompt"));
          setQuickReplies([{ key: "signin", label: t("signIn") }, ...backChip]);
          return;
        }

        if (bookings.length > 0) {
          appendMessage(
            "bot",
            <span>
              {t("statusBookingsFound", { count: bookings.length })}
              {bookings.map((booking, idx) => (
                <React.Fragment key={booking.ref}>
                  {idx > 0 && "، "}
                  <b dir="ltr">{booking.ref}</b>
                </React.Fragment>
              ))}
              {". "}
              {t("statusBookingsTail")}
            </span>,
          );
        } else {
          appendMessage("bot", t("statusNoBookings"));
        }
        setQuickReplies(backChip);
        return;
      }

      if (key === "signin") {
        openAuth();
        appendMessage("bot", t("statusAfterSignIn"));
        setQuickReplies(backChip);
        return;
      }

      if (key === "finance") {
        appendMessage("bot", t("financeReply"));
        setQuickReplies([
          { key: "human", label: t("requestCall") },
          ...backChip,
        ]);
        return;
      }

      if (key === "maint") {
        setMaintStep(1);
        appendMessage("bot", t("maintAskType"));
        setQuickReplies(
          MAINT_TYPES.map((typeKey) => ({
            key: `m_${typeKey}`,
            label: t(`maintTypes.${typeKey}`),
          })),
        );
        return;
      }

      if (key.startsWith("m_")) {
        setMaintCategory(userLabel || key.slice(2));
        setMaintStep(2);
        appendMessage("bot", t("maintAskUnit"));
        return;
      }

      if (key === "handover") {
        appendMessage("bot", t("handoverReply"));
        setQuickReplies([
          { key: "human", label: t("talkToAdvisor") },
          ...backChip,
        ]);
        return;
      }

      if (key === "broker") {
        appendMessage("bot", t("brokerReply"));
        setQuickReplies(backChip);
        return;
      }

      if (key === "human") {
        appendMessage(
          "bot",
          <span>
            {t("humanReply")}
            <a
              href="https://wa.me/966506093838"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {t("whatsapp")}
            </a>
            {" · "}
            <a href="tel:+966506093838" dir="ltr" className="underline">
              +966 50 609 3838
            </a>
          </span>,
        );
        setQuickReplies(backChip);
        return;
      }

      appendMessage("bot", t("notUnderstood"));
      setQuickReplies(buildMainMenu());
    },
    [
      appendMessage,
      backChip,
      bookings,
      buildMainMenu,
      openAuth,
      openRegister,
      router,
      t,
      unitStatusOverrides,
      user,
    ],
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text) return;
    setInputValue("");
    setQuickReplies([]);

    if (maintStep === 2) {
      appendMessage("user", text);
      setMaintUnit(text);
      setMaintStep(3);
      appendMessage("bot", t("maintAskDesc"));
      return;
    }

    if (maintStep === 3) {
      appendMessage("user", text);
      setMaintStep(0);
      const ref = `MNT-${String(Date.now()).slice(-5)}`;
      appendMessage(
        "bot",
        t("maintLogged", {
          ref,
          type: maintCategory,
          unit: maintUnit,
        }),
      );
      setQuickReplies(backChip);
      return;
    }

    const s = text.toLowerCase();
    const matchedKey = /صيان|maint|repair|تسريب|عطل/.test(s)
      ? "maint"
      : /زيار|visit|معاين/.test(s)
        ? "visit"
        : /حجز|booking|status|حال/.test(s)
          ? "status"
          : /تمويل|سداد|قسط|finance|payment|mortgage/.test(s)
            ? "finance"
            : /استلام|وثائق|صك|handover|document/.test(s)
              ? "handover"
              : /وسيط|broker/.test(s)
                ? "broker"
                : /وحد|شق|unit|apartment|غرف|bed/.test(s)
                  ? "find"
                  : /مستشار|اتصال|advisor|call|human/.test(s)
                    ? "human"
                    : "unknown";

    handleAction(matchedKey, text);
  };

  return (
    <section
      aria-label={t("panelAria")}
      className={cn(
        "fixed bottom-[22px] z-[70] flex h-[min(560px,calc(100vh-44px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-none bg-white shadow-[0_24px_70px_rgba(0,0,0,0.32)] animate-up",
        saleelTheme
          ? "start-[92px] max-sm:start-4 max-md:bottom-[78px]"
          : "end-[92px] max-sm:end-4 max-sm:bottom-4",
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 bg-[var(--ink)] px-4 py-3.5 text-white">
        <MessageSquare className="size-6 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <b className="block text-sm font-semibold leading-snug">
            {t("title")}
          </b>
          <small className="block text-xs text-[#cfc7ba]">
            {t("subtitle")}
          </small>
        </div>
        <button
          type="button"
          onClick={() => setChatOpen(false)}
          aria-label={t("closeAria")}
          className="ms-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Message stream */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-[var(--sand)] p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "max-w-[86%] rounded-none px-3.5 py-2.5 text-sm leading-relaxed animate-pop",
              msg.sender === "bot"
                ? "self-start border border-[var(--line)] bg-white text-[var(--ink)]"
                : "self-end bg-[var(--ink)] text-white",
            )}
          >
            {msg.content}
          </div>
        ))}

        {quickReplies.length > 0 && (
          <div className="flex max-w-full flex-wrap gap-1.5 self-start pt-1">
            {quickReplies.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => handleAction(chip.key, chip.label)}
                className="min-h-[40px] rounded-none border border-[var(--ink)] bg-white px-3.5 text-[13px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[var(--line)] bg-white p-3"
      >
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t("inputPlaceholder")}
          autoComplete="off"
          className="min-h-[46px] flex-1 py-2 leading-[2.1] placeholder:leading-[2.1]"
        />
        <button
          type="submit"
          aria-label={t("sendAria")}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--r)] bg-[var(--ink)] text-white transition-colors hover:bg-[var(--accent)] cursor-pointer"
        >
          <SendHorizontal
            className="size-[18px] rtl:rotate-180"
            aria-hidden="true"
          />
        </button>
      </form>
    </section>
  );
}
