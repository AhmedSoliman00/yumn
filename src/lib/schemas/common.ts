export const SAUDI_MOBILE_REGEX = /^(05\d{8}|\+?9665\d{8})$/;

export type TranslationFn = (key: string) => string;

const ARABIC_INDIC_ZERO = 0x0660;
const EXTENDED_ARABIC_INDIC_ZERO = 0x06f0;

export function normalizeArabicDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (char) => {
    const code = char.charCodeAt(0);
    if (code >= ARABIC_INDIC_ZERO && code <= ARABIC_INDIC_ZERO + 9) {
      return String(code - ARABIC_INDIC_ZERO);
    }
    if (
      code >= EXTENDED_ARABIC_INDIC_ZERO &&
      code <= EXTENDED_ARABIC_INDIC_ZERO + 9
    ) {
      return String(code - EXTENDED_ARABIC_INDIC_ZERO);
    }
    return char;
  });
}

export function normalizeSaudiMobile(raw: string): string {
  return normalizeArabicDigits(raw).replace(/\s+/g, "").trim();
}

