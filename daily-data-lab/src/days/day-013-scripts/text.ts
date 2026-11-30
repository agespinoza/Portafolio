import { localeFor } from "../../../../assets/i18n.js";
import { makeTr } from "../tr.js";
import { MESSAGES } from "./messages";

type Values = Record<string, string | number>;
const translate = makeTr("scripts", MESSAGES) as (language: string, key: string, fallback: string, values?: Values) => string;

/** Day 013 strings: English fallback written at each call, translations in messages.ts. */
export const tr = (language: string, key: string, fallback: string, values?: Values): string =>
  translate(language, key, fallback, values);

const locale = (language: string): string => localeFor(language);
export const num = (v: number, language: string, digits = 0) =>
  v.toLocaleString(locale(language), { maximumFractionDigits: digits, minimumFractionDigits: digits });
export const pc = (v: number | null, language: string, digits = 0) => (v == null ? "—" : `${num(v, language, digits)}%`);
/** Large numbers in words in the visitor's language (Intl compact notation). */
export const big = (v: number | null, language: string) =>
  v == null ? "—" : v.toLocaleString(locale(language), { notation: "compact", compactDisplay: v >= 1e6 ? "long" : "short", maximumFractionDigits: 1 });
export const fmtDate = (iso: string, language: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale(language), { dateStyle: "medium" });

// Format a signed historical year (negative = BCE, there is no year 0) for display.
// First drafted by a local model; reviewed and tested before use.
export function yearLabel(y: number, bce: string, ce: string, fmt: (n: number) => string): string {
  if (y < 0) return fmt(-y) + " " + bce;
  if (y < 1000) return fmt(y) + " " + ce;
  return String(y);
}
/** "3200 BCE", "400 CE", "1824", in the visitor's language. */
export const year = (y: number | null, language: string): string => {
  if (y == null) return "—";
  const lang = language.slice(0, 2);
  // Japanese and Chinese put the era first and end with 年: 紀元前3200年, 公元前3200年, 公元400年.
  if (lang === "ja") return y < 0 ? `紀元前${-y}年` : `${y}年`;
  if (lang === "zh") return y < 0 ? `公元前${-y}年` : y < 1000 ? `公元${y}年` : `${y}年`;
  return yearLabel(y, tr(language, "bce", "BCE"), tr(language, "ce", "CE"), (n) => String(n));
};
