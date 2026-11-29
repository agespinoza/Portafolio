// Day 012 data: bird migration flyways. Built with DuckDB (scripts/day-012/snapshot.mjs) from GBIF aggregates for 25
// migratory species (monthly facets and map-tile squares re-binned to H3 resolution 3; CC0 and CC BY 4.0 records only),
// the GBIF-hosted IUCN Red List category, USFWS administrative flyways, and literature values with the part of each
// source that was read (scripts/day-012/literature.json). One JSON bundled with the page: no raw occurrence rows and no
// network calls in the browser.
import SNAPSHOT from "../../../data/day-012-birds/day-012.json";

export type RegionId = "americas" | "afroeurasia" | "asiapacific";
export type Iucn = "LC" | "NT" | "VU" | "EN" | "CR" | "DD";
export interface Species {
  id: string; speciesKey: number; sciName: string; nameEn: string; nameEs: string | null; nameEnSource: string; nameEsSource: string | null;
  family: string; order: string; why: string;
  iucnStatus: Iucn; iucnYear: number | null; iucnSource: string | null; iucnTaxonId: string | null; trend: null;
  flywayIds: RegionId[]; migratoryType: "trans-equatorial" | "within-hemisphere" | "unknown";
  total: number; noMonth: number; monthly: number[]; sonora: number[]; arizona: number[]; sonAz: number[];
  regionPct: Record<RegionId, number>; medLat: (number | null)[]; shiftDeg: number | null; shiftKm: number | null; peakMonth: number;
}
export interface Flyway { id: string; name: string; rings: number[][] }
export interface Dataset { key: string; records: number; title: string; doi: string | null; license: string; publisher: string }
interface Lit {
  kirby2008: {
    doi: string; migratorySpecies: number; threatenedOrNT: number; threatenedOrNTPct: number;
    table2: { region: RegionId; label: string; landbirds: [number, number]; waterbirds: [number, number]; soaring: [number, number]; total: [number, number] }[];
    declines: { id: string; region: RegionId; pct: number; label: string; kind?: string }[];
    figure2: { method: string; unit: string; threats: [string, string, number][] };
  };
  rosenberg2019: { doi: string; lostBirds: number; lostPct: number; since: number };
  egevang2010: { doi: string; tracked: number; km: number };
  fijn2013: { doi: string; tracked: number; km: number; kmSd: number; daysAway: number };
  runge2015: { doi: string; adequatelyProtectedPct: number; species: number; nonMigratoryPct: number };
}
interface Snapshot {
  capturedAt: string; squareDeg: number; res: number; filters: [string, string][];
  species: Species[];
  effort: { total: number; monthly: number[]; sonora: number[]; arizona: number[] };
  /** H3 cells: vertices in tenths of a degree, the first absolute and the rest relative to the previous vertex. */
  cells: number[][];
  /** One letter per cell: the USFWS flyway (p, c, m, a) or "-". */
  cellFlyway: string;
  /** Per species, per month: [cellIndex gap, count, …], sorted by cell index. */
  occ: Record<string, number[][]>;
  /** All bird records per month in the same cells: [cellIndex gap, count, …]. */
  eff: number[][];
  fwRecords: Record<string, Record<string, number>>;
  /** All bird records in each USFWS flyway, all months. */
  fwEffort: Record<string, number>;
  excluded: { datasets: number; speciesRecords: number; birdRecords: number };
  flyways: Flyway[]; datasets: Dataset[]; lit: Lit;
}
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt.slice(0, 10);
export const SQUARE_DEG = S.squareDeg;
export const SPECIES = S.species;
export const BY_ID = new Map(SPECIES.map((s) => [s.id, s]));
export const EFFORT = S.effort;
/** Undo the delta encoding of the bundle: absolute vertices and absolute cell indices. */
const undelta = (a: number[]) => { const out = a.slice(); for (let i = 2; i < out.length; i += 2) out[i] += out[i - 2]; return out; };
const unvertex = (a: number[]) => { const out = a.slice(); for (let i = 2; i < out.length; i++) out[i] += out[i - 2]; return out; };
export const CELLS = S.cells.map(unvertex);
const FW_CODE: Record<string, string> = { p: "pacific", c: "central", m: "mississippi", a: "atlantic" };
export const CELL_FLYWAY: (string | null)[] = [...S.cellFlyway].map((c) => FW_CODE[c] ?? null);
export const OCC: Record<string, number[][]> = Object.fromEntries(Object.entries(S.occ).map(([k, ms]) => [k, ms.map(undelta)]));
export const EFF = S.eff.map(undelta);
export const FW_RECORDS = S.fwRecords;
export const FW_EFFORT = S.fwEffort;
export const EXCLUDED = S.excluded;
export const FLYWAYS = S.flyways;
export const DATASETS = S.datasets;
export const LIT = S.lit;
export const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
export const IUCN_ORDER: Iucn[] = ["CR", "EN", "VU", "NT", "LC", "DD"];
export const IUCN_COLOR: Record<Iucn, string> = { CR: "var(--bd-cr)", EN: "var(--bd-en)", VU: "var(--bd-vu)", NT: "var(--bd-nt)", LC: "var(--bd-lc)", DD: "var(--bd-dd)" };
export const REGIONS: RegionId[] = ["americas", "afroeurasia", "asiapacific"];
export const isThreatened = (c: Iucn) => c === "CR" || c === "EN" || c === "VU";
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Wilson 95% interval for k of n. */
export function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 0];
  const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - h) / d), Math.min(1, (c + h) / d)];
}

/** Cells recorded for a species in a month, with counts and the all-bird count of the same cell and month. */
export interface CellRow { idx: number; n: number; eff: number }
const effCache = new Map<number, Map<number, number>>();
function effMap(month: number) {
  if (!effCache.has(month)) {
    const m = new Map<number, number>(), a = EFF[month - 1] ?? [];
    for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]);
    effCache.set(month, m);
  }
  return effCache.get(month)!;
}
export function cellsFor(id: string, month: number): CellRow[] {
  const a = OCC[id]?.[month - 1] ?? [], e = effMap(month), out: CellRow[] = [];
  for (let i = 0; i < a.length; i += 2) out.push({ idx: a[i], n: a[i + 1], eff: e.get(a[i]) ?? 0 });
  return out;
}
/** All months of one cell for a species: counts and all-bird counts. */
export function cellYear(id: string, idx: number): { n: number; eff: number }[] {
  return MONTHS.map((m) => {
    const a = OCC[id]?.[m - 1] ?? [];
    let n = 0;
    for (let i = 0; i < a.length; i += 2) if (a[i] === idx) { n = a[i + 1]; break; }
    return { n, eff: effMap(m).get(idx) ?? 0 };
  });
}
export const cellCentre = (idx: number): [number, number] => {
  const v = CELLS[idx];
  let x = 0, y = 0;
  for (let i = 0; i < v.length; i += 2) { x += v[i]; y += v[i + 1]; }
  const k = v.length / 2;
  return [x / k / 10, y / k / 10];
};
/** Sonora + Arizona records per 10,000 bird records of the same month (observer effort). */
export const sonAzRate = (s: Species) => s.sonAz.map((v, i) => {
  const e = EFFORT.sonora[i] + EFFORT.arizona[i];
  return e ? (1e4 * v) / e : 0;
});
/** Seasonality corrected for effort: the species' share of all bird records each month, per 10,000. */
export const globalRate = (s: Species) => s.monthly.map((v, i) => (EFFORT.monthly[i] ? (1e4 * v) / EFFORT.monthly[i] : 0));
export const peakOf = (v: number[]) => v.indexOf(Math.max(...v)) + 1;
