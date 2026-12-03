// One call gives a day its translator and number formatters (replaces the per-day text.ts boilerplate):
//   export const { tr, num, pc, fmtDate } = dayText("water", MESSAGES);
// Spanish is es-MX through Intl: decimal point and comma thousands.
import { localeFor } from "../../../../assets/i18n.js";
import { makeTr } from "../tr.js";

type Values = Record<string, string | number>;
export interface DayText {
  /** Translated string: shared site translations, then the day's messages, then the English written at the call. */
  tr: (language: string, key: string, fallback: string, values?: Values) => string;
  num: (v: number, language: string, digits?: number) => string;
  pc: (v: number, language: string, digits?: number) => string;
  fmtDate: (iso: string, language: string) => string;
}

export function dayText(namespace: string, messages: Record<string, Record<string, string>>): DayText {
  const translate = makeTr(namespace, messages) as DayText["tr"];
  const num = (v: number, language: string, digits = 0) =>
    v.toLocaleString(localeFor(language), { maximumFractionDigits: digits, minimumFractionDigits: digits });
  return {
    tr: (language, key, fallback, values) => translate(language, key, fallback, values),
    num,
    pc: (v, language, digits = 0) => `${num(v, language, digits)}%`,
    fmtDate: (iso, language) => new Date(`${iso}T12:00:00`).toLocaleDateString(localeFor(language), { dateStyle: "medium" }),
  };
}
