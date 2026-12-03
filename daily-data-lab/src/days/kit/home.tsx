// "Your country": one choice remembered across the whole lab (localStorage "ae-home-country"). The first visit guesses
// it from the browser's language region (es-MX → Mexico); the visitor can change it anywhere with <HomeCountryPicker>.
// Days highlight and pin the chosen country next to their own highlights: `export const HIGHLIGHT = highlightSet([...])`.
import { useEffect, useState } from "react";
import { getLanguage, localeFor } from "../../../../assets/i18n.js";
import COUNTRIES from "../../lib/countries.json";

export interface HomeCountry { iso3: string; iso2: string; name: string; region: string; lat: number | null; lon: number | null }
export const HOME_COUNTRIES = COUNTRIES as HomeCountry[];
const BY_ISO2 = new Map(HOME_COUNTRIES.map((c) => [c.iso2, c]));
const BY_ISO3 = new Map(HOME_COUNTRIES.map((c) => [c.iso3, c]));
const KEY = "ae-home-country", EVENT = "ae-home-country";

/** The browser's region (navigator.languages "es-MX" → MEX), or "" when no language names a known country. */
export function guessHome(): string {
  try {
    for (const tag of navigator.languages ?? [navigator.language]) {
      const region = new Intl.Locale(tag).maximize().region;
      const c = region && BY_ISO2.get(region);
      if (c) return c.iso3;
    }
  } catch { /* old browser */ }
  return "";
}
let home = (() => {
  try { const v = localStorage.getItem(KEY); if (v !== null && (v === "" || BY_ISO3.has(v))) return v; } catch { /* private mode */ }
  return typeof navigator === "undefined" ? "" : guessHome();
})();

export const getHome = () => home;
export const homeCountry = () => BY_ISO3.get(home) ?? null;
export function setHome(iso3: string) {
  home = BY_ISO3.has(iso3) ? iso3 : "";
  try { localStorage.setItem(KEY, home); } catch { /* not saved, still used for this visit */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: home }));
}
/** Re-render when the visitor changes their country (in any component or tab). */
export function useHome(): string {
  const [v, setV] = useState(home);
  useEffect(() => {
    const on = () => setV(home);
    const storage = (e: StorageEvent) => { if (e.key === KEY) { home = e.newValue ?? ""; setV(home); } };
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", storage);
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener("storage", storage); };
  }, []);
  return v;
}
/** A day's highlighted countries plus the visitor's own; read at render time, so it follows the picker. */
export function highlightSet(base: string[]): { has: (iso3: string) => boolean } {
  const set = new Set(base);
  return { has: (iso3: string) => set.has(iso3) || (home !== "" && iso3 === home) };
}
/** Country name in the visitor's language (Intl.DisplayNames), falling back to the World Bank name. */
export function homeName(iso3: string, language: string): string {
  const c = BY_ISO3.get(iso3);
  if (!c) return iso3;
  try { const n = new Intl.DisplayNames([localeFor(language)], { type: "region" }).of(c.iso2); return n && n !== c.iso2 ? n : c.name; } catch { return c.name; }
}

const LABEL: Record<string, { label: string; none: string; hint: string }> = {
  en: { label: "Your country", none: "Not set", hint: "Highlighted in every study" },
  es: { label: "Tu país", none: "Sin elegir", hint: "Se resalta en todos los estudios" },
  pt: { label: "Seu país", none: "Não definido", hint: "Destacado em todos os estudos" },
  fr: { label: "Votre pays", none: "Non choisi", hint: "Mis en avant dans toutes les études" },
  it: { label: "Il tuo paese", none: "Non scelto", hint: "Evidenziato in tutti gli studi" },
  ja: { label: "あなたの国", none: "未選択", hint: "すべての研究で強調表示" },
  zh: { label: "你的国家", none: "未选择", hint: "在所有研究中突出显示" },
};
/** Select for the visitor's country, names sorted in their language. */
export function HomeCountryPicker({ language, className = "" }: { language: string; className?: string }) {
  const value = useHome();
  const L = LABEL[getLanguage(language)] ?? LABEL.en;
  const options = HOME_COUNTRIES.map((c) => ({ iso3: c.iso3, name: homeName(c.iso3, language) }))
    .sort((a, b) => a.name.localeCompare(b.name, localeFor(language)));
  return (
    <label className={`home-picker ${className}`} title={L.hint}>
      <span className="mono">{L.label}</span>
      <select value={value} onChange={(e) => setHome(e.target.value)}>
        <option value="">{L.none}</option>
        {options.map((o) => <option key={o.iso3} value={o.iso3}>{o.name}</option>)}
      </select>
    </label>
  );
}
