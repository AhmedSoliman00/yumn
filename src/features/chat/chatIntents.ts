import type * as React from "react";

export interface QuickReply {
  key: string;
  label: string;
}

export interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  content: React.ReactNode;
}

export const MENU_KEYS = [
  "find",
  "visit",
  "status",
  "finance",
  "maint",
  "handover",
  "broker",
  "human",
] as const;

export const MAINT_TYPES = ["plumb", "elec", "ac", "fin", "other"] as const;

const INTENT_RULES: ReadonlyArray<{ pattern: RegExp; key: string }> = [
  { pattern: /صيان|maint|repair|تسريب|عطل/, key: "maint" },
  { pattern: /زيار|visit|معاين/, key: "visit" },
  { pattern: /حجز|booking|status|حال/, key: "status" },
  { pattern: /تمويل|سداد|قسط|finance|payment|mortgage/, key: "finance" },
  { pattern: /استلام|وثائق|صك|handover|document/, key: "handover" },
  { pattern: /وسيط|broker/, key: "broker" },
  { pattern: /وحد|شق|unit|apartment|غرف|bed/, key: "find" },
  { pattern: /مستشار|اتصال|advisor|call|human/, key: "human" },
];

/**
 * Matches free-form Arabic or English user input to a known Yumn assistant intent key.
 */
export function matchChatIntent(text: string): string {
  const lower = text.toLowerCase();
  return INTENT_RULES.find((rule) => rule.pattern.test(lower))?.key ?? "unknown";
}
