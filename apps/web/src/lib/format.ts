import type { Lang } from "./i18n";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Western digits to Bangla digits, leaving everything else alone. */
export function bnDigits(text: string | number): string {
  return String(text).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

/** A count or score in the page's script: "৪,১৮২" in Bangla (lakh grouping), "4,182" in English. */
export function num(value: number, lang: Lang, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US", options).format(value);
}

/** Digits inside a sentence follow the page's script. */
export function digits(text: string, lang: Lang): string {
  return lang === "bn" ? bnDigits(text) : text;
}
