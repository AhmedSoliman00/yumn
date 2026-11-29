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

