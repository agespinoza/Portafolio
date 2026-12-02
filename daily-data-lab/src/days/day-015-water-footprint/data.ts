// Day 015 data: the water footprint of everyday products and of national consumption. One JSON built at build time
// (scripts/day-015: fetch.sh → parse.py → build.py with DuckDB), no network calls in the browser.
// Mekonnen & Hoekstra (Reports 47, 48 and 50, period 1996–2005) via 4TU.ResearchData (attribution, non-commercial);
// World Bank WDI (CC BY 4.0) for regions, water stress and withdrawals.
import SNAPSHOT from "../../../data/day-015-water-footprint/day-015.json";

export type Colour = "green" | "blue" | "grey";
export type Category = "staples" | "produce" | "treats" | "animal" | "fibre";
export type Place = "World" | "Mexico" | "USA" | "Sonora" | "Arizona";
/** [green, blue, grey] in litres per kg (m3/ton). */
export type WF = [number, number, number];
export interface Product { id: string; label: string; category: Category; sheet: "crop" | "animal"; code: string; sourceName: string; byPlace: Partial<Record<Place, WF>> }
export interface SystemRow { product: string; system: "Grazing" | "Mixed" | "Industrial" | "Weighted average"; wf: WF }
export interface Country {
  name: string; sourceName: string; iso: string; region: string | null; income: string | null; pop9605: number;
  /** m3 per person per year, consumption perspective, 1996–2005. */
  green: number; blue: number; grey: number; total: number; agri: number; industrial: number; domestic: number; externalPct: number;
  waterStress: number | null; waterStressYear: number | null; agriWithdrawalPct: number | null; withdrawalBm3: number | null; renewablePerCap: number | null; population: number | null;
}
interface Snapshot {
  capturedAt: string; period: string; products: Product[]; systems: SystemRow[];
  world: { green: number; blue: number; grey: number; total: number; agri: number; industrial: number; domestic: number; externalPct: number; pop9605: number };
  pnas: Record<string, number>; countries: Country[]; checks: Record<string, number>;
}
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt;
export const PERIOD = S.period;
export const PRODUCTS = S.products;
export const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const SYSTEMS = S.systems;
export const WORLD = S.world;
export const PNAS = S.pnas;
export const COUNTRIES = S.countries;
export const BY_ISO = new Map(COUNTRIES.map((c) => [c.iso, c]));
export const CHECKS = S.checks;
export const CATEGORIES: Category[] = ["staples", "produce", "treats", "animal", "fibre"];
export const PLACES: Place[] = ["World", "Mexico", "USA", "Sonora", "Arizona"];
export const REGIONS = [...new Set(COUNTRIES.map((c) => c.region).filter((r): r is string => !!r))].sort();
export const COLOUR: Record<Colour, string> = { green: "var(--wf-green)", blue: "var(--wf-blue)", grey: "var(--wf-grey)" };
export const COLOURS = [COLOUR.green, COLOUR.blue, COLOUR.grey];
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const total = (wf: WF | undefined) => (wf ? wf[0] + wf[1] + wf[2] : 0);
/** Litres per person per day from m3 per person per year. */
export const perDay = (m3PerYear: number) => (m3PerYear * 1000) / 365;
/** Product chains drawn in chart B, from raw to processed. */
export const CHAINS: { key: string; ids: string[] }[] = [
  { key: "coffee", ids: ["coffeegreen", "coffee"] },
  { key: "cocoa", ids: ["cocoa", "chocolate"] },
  { key: "cotton", ids: ["seedcotton", "cottonlint", "cottonfabric"] },
  { key: "soy", ids: ["soybeans", "soymilk"] },
  { key: "orange", ids: ["oranges", "orangejuice"] },
];
/** Products compared across places in chart D (crops with Sonora and Arizona values). */
export const PLACE_PRODUCTS = ["cottonlint", "maize", "bread", "tomatoes", "oranges", "almonds"];
export { binCounts } from "../day-014-submarine-cables/data";
