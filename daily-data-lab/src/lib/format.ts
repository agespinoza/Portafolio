// Number and date formatting in the visitor's language (Intl). Spanish is es-MX: decimal point, comma thousands.
// Every formatter returns "—" for a missing value, so pages never print "NaN" or "null".
import { localeFor } from "../../../assets/i18n.js";

type N = number | null | undefined;
const ok = (v: N): v is number => typeof v === "number" && Number.isFinite(v);
export const DASH = "—";

export const num = (v: N, language: string, digits = 0): string =>
  ok(v) ? v.toLocaleString(localeFor(language), { maximumFractionDigits: digits, minimumFractionDigits: digits }) : DASH;
/** A value already in percent: 12.3 → "12%". */
export const pc = (v: N, language: string, digits = 0): string => (ok(v) ? `${num(v, language, digits)}%` : DASH);
/** A share 0–1: 0.123 → "12%". */
export const frac = (v: N, language: string, digits = 0): string => (ok(v) ? pc(v * 100, language, digits) : DASH);
/** With an explicit sign and a true minus: "+1.2", "−0.4", "±0". */
export const signed = (v: N, language: string, digits = 1): string =>
  ok(v) ? `${v > 0 ? "+" : v < 0 ? "−" : "±"}${num(Math.abs(v), language, digits)}` : DASH;
/** Compact: 1.2 thousand → "1.2K", 3.4 million → "3.4 million" (long words from a million up). */
export const compact = (v: N, language: string): string =>
  ok(v) ? v.toLocaleString(localeFor(language), { notation: "compact", compactDisplay: Math.abs(v) >= 1e6 ? "long" : "short", maximumFractionDigits: Math.abs(v) >= 1e9 ? 2 : 1 }) : DASH;
/** US dollars, compact: "US$2.5 billion"; whole dollars below 10,000. */
export const usd = (v: N, language: string): string => (ok(v) ? `US$${Math.abs(v) >= 1e4 ? compact(v, language) : num(v, language)}` : DASH);
/** Tonnes: whole tonnes below a million, compact above. */
export const tonnes = (v: N, language: string): string => (ok(v) ? (v >= 1e6 ? `${compact(v, language)} t` : `${num(Math.round(v), language)} t`) : DASH);
/** A value with a unit, separated by a narrow no-break space: "1,385 m³". */
export const unit = (v: N, u: string, language: string, digits = 0): string => (ok(v) ? `${num(v, language, digits)} ${u}` : DASH);
/** Interval "a–b". */
export const range = (lo: N, hi: N, language: string, digits = 0): string => (ok(lo) && ok(hi) ? `${num(lo, language, digits)}–${num(hi, language, digits)}` : DASH);
/** ISO date (YYYY-MM-DD) in the visitor's language: "Dec 2, 2026", "2 dic 2026". */
export const fmtDate = (iso: string | null | undefined, language: string, style: "short" | "medium" | "long" = "medium"): string =>
  iso ? new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString(localeFor(language), { dateStyle: style }) : DASH;
/** Month name from 1–12. */
export const monthName = (m: number, language: string, width: "short" | "long" = "short"): string =>
  new Date(2000, m - 1, 15).toLocaleDateString(localeFor(language), { month: width });
/** Historical year, negative = BCE (there is no year 0): "3200 BCE", "400 CE", "1824"; Japanese and Chinese put the era first. */
export function year(y: N, language: string, bce = "BCE", ce = "CE"): string {
  if (!ok(y)) return DASH;
  const lang = language.slice(0, 2);
  if (lang === "ja") return y < 0 ? `紀元前${-y}年` : `${y}年`;
  if (lang === "zh") return y < 0 ? `公元前${-y}年` : y < 1000 ? `公元${y}年` : `${y}年`;
  return y < 0 ? `${-y} ${bce}` : y < 1000 ? `${y} ${ce}` : String(y);
}
