// Day 015 data: submarine cables. One JSON built at build time (scripts/day-015/fetch.sh + build.py), no network calls in
// the browser. TeleGeography: published map totals only (its dataset is licensed). OpenStreetMap (ODbL, © OpenStreetMap
// contributors): cables and landing points as volunteers have mapped them, not an official inventory. World Bank (CC BY
// 4.0): internet users and population. Natural Earth (public domain): country shapes. Wikidata (CC0): service years.
// Carter et al. (2009): fault causes. Events: two disruptions, each with its source.
import SNAPSHOT from "../../../data/day-015-submarine-cables-osm/day-015.json";

export interface Country {
  iso: string; country: string; region: string | null;
  internetUsers: number | null; usersYear: number | null; population: number | null; popYear: number | null;
  /** Landing points and cables as mapped in OSM (all, and international = cable lands in 2+ countries). */
  osmLandings: number; osmCables: number; osmLandingsIntl: number; osmCablesIntl: number;
}
export interface Cable {
  id: string; name: string | null; lengthKm: number; ways: number; countries: string[]; landings: number;
  year: number | null; yearSource: "wikidata-P729" | "wikidata-P571" | "osm-start_date" | null;
  wikidata: string | null; wikidataLengthKm: number | null; disused: boolean; international: boolean;
}
export interface Event {
  date: string; event: string; cause: string; countries: string[]; cables: string[]; detail: string; source: string; sourceLabel: string;
}
interface Snapshot {
  capturedAt: string; osmBase: string;
  telegeography: { url: string; url2026: string; rows: [number, number, number | null][] };
  faultCauses: { records: number; span: string; page: number; rows: [string, number][] };
  checks: Record<string, number>;
  countries: Country[]; cables: Cable[]; shapes: Record<string, number[][][]>;
}
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt;
export const OSM_BASE = S.osmBase;
export const TG = S.telegeography;
export const TG_ROWS = TG.rows.map(([year, systems, stations]) => ({ year, systems, stations }));
export const TG_FIRST = TG_ROWS.find((r) => r.year === 2018)!;
export const TG_LAST = TG_ROWS[TG_ROWS.length - 1];
export const FAULTS = S.faultCauses;
export const CHECKS = S.checks;
export const COUNTRIES = S.countries;
export const BY_ISO = new Map(COUNTRIES.map((c) => [c.iso, c]));
export const CABLES = S.cables;
export const SHAPES = S.shapes;
/** World Bank regions in a fixed order; OSM places without World Bank data are grouped as "Other". */
export const REGIONS = [...new Set(COUNTRIES.map((c) => c.region).filter((r): r is string => !!r))].sort();
export const regionOf = (iso: string) => BY_ISO.get(iso)?.region ?? null;

// Major documented events (each with a checked, resolving source; events without a citation are left out).
export const EVENTS: Event[] = [
  {
    date: "2022-01-15", event: "Tonga cut off after the Hunga Tonga–Hunga Haʻapai eruption", cause: "Volcanic eruption",
    countries: ["TON"], cables: ["Tonga Cable (international)", "Tonga Domestic Cable Extension"],
    detail: "The international link was down for about five weeks; the domestic cable was still down in March 2022.",
    source: "https://blog.apnic.net/2022/03/01/when-volcanoes-go-bang-submarine-cables-do-what/", sourceLabel: "APNIC Blog (Speidel, 2022)",
  },
  {
    date: "2024-02-24", event: "Three Red Sea cables damaged", cause: "Anchor drag (believed: the Rubymar, hit by a missile on 18 February)",
    countries: ["TZA", "KEN", "UGA", "MOZ"], cables: ["Seacom/Tata TGN-EA", "AAE-1", "EIG"],
    detail: "Impact reported in East Africa; Cloudflare Radar saw no clear loss of traffic.",
    source: "https://blog.cloudflare.com/q1-2024-internet-disruption-summary/", sourceLabel: "Cloudflare Radar, Q1 2024 summary",
  },
];

export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Count values into half-open bins [edges[i], edges[i+1]); the last bin is [edges[n-1], Infinity).
 *  First drafted by a local model (qualified small profile); reviewed and tested before use. */
export function binCounts(values: number[], edges: number[]): number[] {
  const n = edges.length;
  if (n === 0) return [];
  const result: number[] = new Array(n).fill(0);
  for (const v of values) {
    if (!Number.isFinite(v) || v < edges[0]) continue;
    let left = 0, right = n - 1, best = -1;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (edges[mid] <= v) { best = mid; left = mid + 1; } else right = mid - 1;
    }
    if (best !== -1) result[best]++;
  }
  return result;
}
export const LENGTH_EDGES = [0, 10, 50, 100, 500, 1000, 5000];
