import { localeFor } from "../../../../assets/i18n.js";
import { makeTr } from "../tr.js";
import { MESSAGES } from "./messages";

type Values = Record<string, string | number>;
const translate = makeTr("birds", MESSAGES) as (language: string, key: string, fallback: string, values?: Values) => string;

/** Day 012 strings: English fallback written at each call, translations in messages.ts. */
export const tr = (language: string, key: string, fallback: string, values?: Values): string =>
  translate(language, key, fallback, values);

const locale = (language: string): string => localeFor(language);
export const num = (v: number, language: string, digits = 0) =>
  v.toLocaleString(locale(language), { maximumFractionDigits: digits, minimumFractionDigits: digits });
/** A percentage given as 0–100. */
export const pc = (v: number | null, language: string, digits = 0) => (v == null ? "—" : `${num(v, language, digits)}%`);
/** Large numbers in words in the visitor's language (Intl compact notation). */
export const big = (v: number | null, language: string) =>
  v == null ? "—" : v.toLocaleString(locale(language), { notation: "compact", compactDisplay: v >= 1e6 ? "long" : "short", maximumFractionDigits: v >= 1e9 ? 1 : 1 });
export const fmtDate = (iso: string, language: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale(language), { dateStyle: "medium" });
export const monthName = (m: number, language: string, style: "long" | "short" = "long") =>
  new Date(2001, m - 1, 15).toLocaleDateString(locale(language), { month: style });
