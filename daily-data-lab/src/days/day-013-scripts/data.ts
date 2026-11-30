// Day 013 data: the world's writing systems. Built with DuckDB (scripts/day-013/snapshot.mjs) from the Unicode
// Character Database 18.0 (scripts, characters, the version that added each one), UAX #31 (which scripts are in modern
// use), CLDR 49 (language populations by territory and the script each language is written in), the ISO 15924 registry
// and Wikidata (type, origin year and place). One JSON bundled with the page: no network calls in the browser.
import SNAPSHOT from "../../../data/day-013-scripts/day-013.json";

export type ScriptType = "alphabet" | "abjad" | "abugida" | "syllabary" | "logographic" | "featural" | "undeciphered" | "unclassified";
export type Status = "living" | "historic" | "unrated";
export type Region = "Europe" | "Western Asia" | "Central Asia" | "South Asia" | "East Asia" | "Southeast Asia" | "Africa" | "Americas" | "Oceania";
export interface Script {
  code: string; name: string; type: ScriptType; typeSource: "wikidata" | "wikidata-path" | "editorial" | null;
  status: Status; uax31: "recommended" | "limited" | "excluded" | null; encoded: boolean;
  originYear: number | null; originPrecision: string | null; endYear: number | null;
  region: Region | null; originTerritory: string | null;
  charCount: number; unicodeVersion: string | null; unicodeYear: number | null;
  /** CLDR-based estimate of readers and writers (people counted once per language they read). */
  users: number | null; usersPrimary: number | null; langs: number | null; territories: number | null;
  sample: string | null; rtl: boolean; webRank: number | null; undeciphered: boolean; qid: string | null;
}
export interface VersionRow { version: string; year: number | null; added: number; codes: string[]; cumulative: number; chars: number; cumulativeChars: number }
interface Snapshot {
  capturedAt: string;
  versions: { unicode: string; unicodeDate: string; cldr: string; uax31Revision: number; ucdDate: string };
  checks: Record<string, number>;
  kpis: { unicodeScripts: number; encodedChars: number; pctLatinHanArabicUsers: number; historicScripts: number; historicEncoded: number; oldestScriptYear: number; oldestScript: string; usersTotal: number; living: number };
  scripts: Script[];
  byUnicodeVersion: VersionRow[];
  highlight: string[];
  cldrTop: [string, string, number][];
}
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt;
export const VERSIONS = S.versions;
export const CHECKS = S.checks;
export const KPIS = S.kpis;
export const SCRIPTS = S.scripts;
export const ENCODED = SCRIPTS.filter((s) => s.encoded);
export const UNENCODED = SCRIPTS.filter((s) => !s.encoded);
export const BY_CODE = new Map(SCRIPTS.map((s) => [s.code, s]));
export const BY_VERSION = S.byUnicodeVersion;
export const HIGHLIGHT = S.highlight;
export const CLDR_TOP = S.cldrTop;
export const TYPES: ScriptType[] = ["alphabet", "abjad", "abugida", "syllabary", "logographic", "featural", "undeciphered"];
export const REGIONS: Region[] = ["Europe", "Western Asia", "Central Asia", "South Asia", "East Asia", "Southeast Asia", "Africa", "Americas", "Oceania"];
export const TYPE_COLOR: Record<ScriptType, string> = {
  alphabet: "var(--ws-alphabet)", abjad: "var(--ws-abjad)", abugida: "var(--ws-abugida)", syllabary: "var(--ws-syllabary)",
  logographic: "var(--ws-logo)", featural: "var(--ws-featural)", undeciphered: "var(--ws-undec)", unclassified: "var(--ws-undec)",
};
export const STATUS_COLOR: Record<Status, string> = { living: "var(--ws-living)", historic: "var(--ws-historic)", unrated: "var(--ws-undec)" };
/** Users of all scripts, one script per language and territory (Jpan → Han, Kore → Hangul), so shares add up. */
export const USERS_TOTAL = KPIS.usersTotal;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** The sample character from CLDR scriptMetadata, as text. */
export const glyph = (s: Script) => (s.sample ? String.fromCodePoint(parseInt(s.sample, 16)) : "");
