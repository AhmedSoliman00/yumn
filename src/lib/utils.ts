import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "./data/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number): string {
  return Number(value).toLocaleString("en-US");
}

export function shortMoney(value: number): string {
  const millions = value / 1_000_000;
  return `${millions % 1 ? millions.toFixed(1) : millions.toFixed(0)}M`;
}

export function localized<T extends { ar: string; en: string }>(
  item: T,
  locale: Locale | string,
): string {
  return locale === "ar" ? item.ar : item.en;
}

/**
 * Computes total net area (m²) from `"W × H"` room dimension strings.
 */
export function computeRoomsTotalArea(
  rooms: readonly { dimensions: string }[],
): number {
  return rooms.reduce((sum, room) => {
    const parts = room.dimensions
      .split("×")
      .map((s) => Number.parseFloat(s.trim()));
    if (
      parts.length === 2 &&
      Number.isFinite(parts[0]) &&
      Number.isFinite(parts[1])
    ) {
      return sum + parts[0] * parts[1];
    }
    return sum;
  }, 0);
}

/**
 * Copies text to clipboard using the modern API with a textarea fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === "undefined") return false;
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

