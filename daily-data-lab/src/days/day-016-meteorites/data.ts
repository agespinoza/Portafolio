// Day 016 data: one JSON built by scripts/day-016/build.mjs (no network calls in the browser).
// NASA "Meteorite Landings" (data.nasa.gov, compiled from The Meteoritical Society's Meteoritical Bulletin; public access,
// license not specified), placed in countries with Natural Earth outlines (public domain); World Bank names, regions,
// land area and population (CC BY 4.0).
import SNAPSHOT from "../../../data/day-016-meteorites/day-016.json";
import { highlightSet } from "../kit";

export type Setting = "antarctica" | "desert" | "elsewhere" | "unknown";
export type Group = "ordinary" | "carbonaceous" | "otherChondrite" | "achondrite" | "moonMars" | "stonyIron" | "iron" | "unclassified";
export interface GroupRow { key: Group; falls: number; finds: number; kgFalls: number; kgFinds: number; withMass: number; antarctica: number; desert: number; elsewhere: number }
export interface Country {
  iso: string; name: string; region: string | null; setting: Exclude<Setting, "unknown">; falls: number; finds: number; kg: number;
  heaviest: { name: string; kg: number; group: Group; fell: boolean; year: number | null } | null;
  groups: Record<Group, number>; areaKm2: number | null; pop: number | null; density: number | null; fallsPerMkm2: number | null; firstYear: number | null;
}
export interface Named { name: string; iso: string | null; kg: number | null; cls: string; group: Group; fell: boolean; year: number | null; lat: number | null; lon: number | null; setting: Setting }
/** [lon, lat, falls, finds, setting index, iso3, heaviest name] for a 2° cell. */
export type Cell = [number, number, number, number, number, string, string];
interface Snapshot {
  capturedAt: string;
  meta: { records: number; valid: number; relict: number; falls: number; finds: number; withCoords: number; placedByPrefix: number; placedByArea: number;
    noPlace: number; withMass: number; withYear: number; badYears: number; lastYear: number; fallsRecent: number; totalKg: number; worldLandKm2: number; worldLandYear: number };
  settings: { key: Setting; falls: number; finds: number }[];
  groups: GroupRow[];
  hShare: Record<"falls" | "antarctica" | "desert" | "elsewhere", { h: number; n: number }>;
  topClasses: { cls: string; n: number; group: Group }[];
  massEdges: number[];
  massBins: { lo: number; falls: number; finds: number; antarctica: number }[];
  medianMass: Record<"falls" | "finds" | "antarctica" | "desert" | "elsewhere", number>;
  fallsByDecade: { decade: number; n: number }[];
  findsByYear: { year: number; antarctica: number; desert: number; elsewhere: number }[];
  countries: Country[]; cells: Cell[]; heaviest: Named[]; showcase: Named[]; sonoraArizona: Named[];
}
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt;
export const META = S.meta;
export const SETTINGS = S.settings;
export const GROUPS = S.groups;
export const H_SHARE = S.hShare;
export const TOP_CLASSES = S.topClasses;
export const MASS_EDGES = S.massEdges;
export const MASS_BINS = S.massBins;
export const MEDIAN_MASS = S.medianMass;
export const FALLS_BY_DECADE = S.fallsByDecade;
export const FINDS_BY_YEAR = S.findsByYear;
export const COUNTRIES = S.countries;
export const BY_ISO = new Map(COUNTRIES.map((c) => [c.iso, c]));
export const CELLS = S.cells;
export const HEAVIEST = S.heaviest;
export const SHOWCASE = S.showcase;
export const SONORA_ARIZONA = S.sonoraArizona;
export const SETTING_KEYS: Setting[] = ["antarctica", "desert", "elsewhere", "unknown"];
export const REGIONS = [...new Set(COUNTRIES.map((c) => c.region).filter((r): r is string => !!r))].sort();
/** Mexico, the United States and the visitor's own country, highlighted everywhere. */
export const HIGHLIGHT = highlightSet(["MEX", "USA"]);
export const SETTING_COLOR: Record<Setting, string> = { antarctica: "var(--ws-alphabet)", desert: "var(--ws-abugida)", elsewhere: "var(--ws-abjad)", unknown: "var(--ws-undec)" };
export const GROUP_COLOR: Record<Group, string> = {
  ordinary: "var(--ws-bar)", carbonaceous: "var(--ws-logo)", otherChondrite: "var(--ws-featural)", achondrite: "var(--ws-syllabary)",
  moonMars: "var(--ws-abjad)", stonyIron: "var(--ws-historic)", iron: "var(--copper)", unclassified: "var(--ws-undec)",
};
export const FALL_COLOR = "var(--copper)", FIND_COLOR = "var(--ws-bar)";


