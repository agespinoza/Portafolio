import { localeFor } from "../../../../assets/i18n.js";
import { makeTr } from "../tr.js";
import { MESSAGES } from "./messages";

type Values = Record<string, string | number>;
const translate = makeTr("cablesOsm", MESSAGES) as (language: string, key: string, fallback: string, values?: Values) => string;

/** Day 015 strings: English fallback written at each call, translations in messages.ts. */
export const tr = (language: string, key: string, fallback: string, values?: Values): string =>
  translate(language, key, fallback, values);

export const num = (v: number, language: string, digits = 0) =>
  v.toLocaleString(localeFor(language), { maximumFractionDigits: digits, minimumFractionDigits: digits });
export const pc = (v: number, language: string, digits = 0) => `${num(v, language, digits)}%`;
export const fmtDate = (iso: string, language: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(localeFor(language), { dateStyle: "medium" });
