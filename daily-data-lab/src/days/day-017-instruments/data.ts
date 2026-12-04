// Day 017 data: one JSON built by scripts/day-017/build.mjs from The Metropolitan Museum of Art's Open Access CSV
// (Department of Musical Instruments, CC0), with World Bank regions (CC BY 4.0). Every single instrument is in
// public/data/instruments/objects.json, fetched when the page opens; photos and full records come live from the Met API.
import SNAPSHOT from "../../../data/day-017-instruments/day-017.json";
import { highlightSet } from "../kit";

export type Family = "idiophone" | "membranophone" | "chordophone" | "aerophone" | "unclassified";
export type Sound = "plucked" | "bowed" | "struckString" | "edge" | "reed" | "lips" | "struck" | "shaken" | "pluckedIdio" | "drum" | "other";
export type Material = "wood" | "bamboo" | "gourd" | "skin" | "animalHard" | "metal" | "earth" | "fiber" | "synthetic";
export interface Region {
  key: string; n: number; countries: number; families: Record<Family, number>; sounds: Record<Sound, number>; mats: Record<Material, number>;
  withMedium: number; named: number; crosby: number; pd: number; medianYear: number | null; oldest: number | null;
}
export interface Country {
  iso: string; name: string; region: string | null; n: number; families: number[]; mats: number[]; named: number; crosby: number; pd: number;
  oldest: { id: number; name: string; year: number } | null; top: { name: string; n: number }[];
}
export interface Featured {
  key: string; id: number; name: string; culture: string; iso: string | null; year: number | null; family: Family; sound: Sound; medium: string; pd: boolean;
  lat: number | null; lon: number | null;
}
export interface Old { id: number; name: string; culture: string; iso: string | null; year: number; family: Family; mats: Material[] }
interface Snapshot {
  capturedAt: string;
  meta: {
    records: number; instruments: number; leftOut: number; placedCountry: number; placedCulture: number; unmatched: number; noPlace: number; withRegion: number; copies: number; centuryFixed: number; unknownYear: number;
    countries: number; dated: number; bce: number; withMedium: number; named: number; pd: number; crosby: number; crosby1889: number; highlights: number;
    families: Record<Family, number>; sounds: Record<Sound, number>; mats: Record<Material, number>; plantOnly: number; unplacedNamed: number;
  };
  families: Family[]; sounds: Sound[]; materials: Material[]; regions: Region[]; countries: Country[];
  eras: { lo: number; hi: number; n: number; western: number }[]; accYears: { y: number; n: number; crosby: number }[];
  oldest: Old[]; featured: Featured[]; unplaced: { n: number; named: number };
}
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt;
export const META = S.meta;
export const FAMILIES = S.families;
export const SOUNDS = S.sounds;
export const MATERIALS = S.materials;
export const REGIONS = S.regions;
export const REGION_KEYS = REGIONS.map((r) => r.key);
export const COUNTRIES = S.countries;
export const BY_ISO = new Map(COUNTRIES.map((c) => [c.iso, c]));
export const ERAS = S.eras;
export const ACC_YEARS = S.accYears;
export const OLDEST = S.oldest;
export const FEATURED = S.featured;
export const UNPLACED = S.unplaced;
/** Mexico, the United States and the visitor's own country, highlighted everywhere. */
export const HIGHLIGHT = highlightSet(["MEX", "USA"]);
/** Europe and North America: where the museum's makers are named most often. */
export const WESTERN = new Set(["Europe & Central Asia", "North America"]);

export const FAMILY_COLOR: Record<Family, string> = {
  idiophone: "var(--ws-abugida)", membranophone: "var(--copper)", chordophone: "var(--ws-alphabet)", aerophone: "var(--ws-abjad)", unclassified: "var(--ws-undec)",
};
export const MATERIAL_COLOR: Record<Material, string> = {
  wood: "var(--ws-historic)", bamboo: "var(--ws-abjad)", gourd: "var(--ws-abugida)", skin: "var(--copper)", animalHard: "var(--ws-featural)",
  metal: "var(--ws-alphabet)", earth: "var(--ws-syllabary)", fiber: "var(--ws-logo)", synthetic: "var(--ws-undec)",
};

/** One instrument of public/data/instruments/objects.json. */
export interface Instrument { id: number; name: string; culture: string; iso: string; year: number | null; family: Family; sound: Sound; mats: Material[]; named: boolean; pd: boolean; crosby: boolean }
type Packed = [number, string, string, string, number | null, number, number, number, number];
export async function loadInstruments(): Promise<Instrument[]> {
  const res = await fetch("data/instruments/objects.json");
  if (!res.ok) throw new Error(String(res.status));
  const rows = (await res.json()) as Packed[];
  return rows.map(([id, name, culture, iso, year, f, s, m, flags]) => ({
    id, name, culture, iso, year, family: FAMILIES[f], sound: SOUNDS[s], mats: MATERIALS.filter((_, i) => m & (1 << i)),
    named: !!(flags & 1), pd: !!(flags & 2), crosby: !!(flags & 4),
  }));
}

/** Live record from The Met Collection API (CORS open; called only when a reader asks for one object). */
export interface MetObject { title: string; objectDate: string; culture: string; medium: string; dimensions: string; primaryImageSmall: string; isPublicDomain: boolean; objectURL: string; creditLine: string }
export async function fetchMet(id: number, signal?: AbortSignal): Promise<MetObject> {
  const res = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`, { signal });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}
export const metPage = (id: number) => `https://www.metmuseum.org/art/collection/search/${id}`;

/** Small photo URL of one instrument (The Met's "mobile-large" size, about 15 KB), or null when it has no public-domain
 *  image. Requests are cached and at most four run at once, so a page of the table stays polite to the API. */
const THUMBS = new Map<number, Promise<string | null>>();
let active = 0;
const waiting: (() => void)[] = [];
function limited<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => { active++; task().then(resolve, reject).finally(() => { active--; waiting.shift()?.(); }); };
    if (active < 4) run(); else waiting.push(run);
  });
}
export function thumbOf(id: number): Promise<string | null> {
  if (!THUMBS.has(id)) {
    THUMBS.set(id, limited(() => fetchMet(id)).then(
      (o) => (o.isPublicDomain && o.primaryImageSmall ? o.primaryImageSmall.replace("/web-large/", "/mobile-large/") : null),
      () => { THUMBS.delete(id); return null; },
    ));
  }
  return THUMBS.get(id)!;
}
