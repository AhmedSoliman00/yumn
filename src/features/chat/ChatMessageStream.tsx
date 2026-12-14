"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { ChatMessage, QuickReply } from "./chatIntents";

export interface ChatMessageStreamProps {
  messages: ChatMessage[];
  quickReplies: QuickReply[];
  onQuickReply: (key: string, label: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Scrollable conversation stream and quick-reply buttons for the assistant drawer.
 */
export function ChatMessageStream({
  messages,
  quickReplies,
  onQuickReply,
  messagesEndRef,
}: ChatMessageStreamProps) {
  return (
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
              onClick={() => onQuickReply(chip.key, chip.label)}
              className="min-h-[40px] rounded-none border border-[var(--ink)] bg-white px-3.5 text-[13px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
