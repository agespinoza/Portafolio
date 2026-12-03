// Data pipeline helpers for scripts/day-NNN (Node 22, no dependencies):
//   import { download, getJSON, worldBank, wikidata, crossref, writeSnapshot, rawDir } from "../lib/data.mjs";
// Downloads are cached in raw/<day folder>/ (not versioned); pass { force: true } to fetch again.
// Requests send a generic User-Agent with no personal details.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const LAB = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const UA = "DailyDataLab/1.0 (open-data portfolio project)";
/** raw/<folder>/ for a day folder name such as "day-016-salt-flats". */
export const rawDir = (folder) => { const d = join(LAB, "raw", folder); mkdirSync(d, { recursive: true }); return d; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** GET with retries (429/5xx/network errors, exponential back-off). Returns the Response. */
export async function fetchRetry(url, { retries = 4, headers = {}, method = "GET", body } = {}) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { method, body, headers: { "User-Agent": UA, ...headers } });
      if (res.ok) return res;
      if (i >= retries || (res.status < 500 && res.status !== 429)) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    } catch (e) {
      if (i >= retries || String(e.message).match(/^\d{3} /)) throw e;
    }
    await sleep(1000 * 2 ** i);
  }
}
/** Download to a file once (cached); returns the path. */
export async function download(url, file, { force = false, ...opts } = {}) {
  if (!force && existsSync(file)) return file;
  mkdirSync(dirname(file), { recursive: true });
  const res = await fetchRetry(url, opts);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log(`↓ ${url.length > 90 ? url.slice(0, 87) + "…" : url}`);
  return file;
}
/** JSON from a URL, cached in `file` when given. */
export async function getJSON(url, file, opts = {}) {
  if (file) return JSON.parse(readFileSync(await download(url, file, opts), "utf8"));
  return (await fetchRetry(url, opts)).json();
}

/* ---------- World Bank (CC BY 4.0) ---------- */
/** ISO3 codes the World Bank spells differently from ISO 3166 / Natural Earth. */
const ISO3_FIX = { KSV: "XKX", XKX: "XKX", CHI: "CHI" };
export const iso3Fix = (code) => ISO3_FIX[code] ?? code;
/** Latest non-null value per country from World Bank indicator rows: Map(iso3 → { value, year }). */
export function latestByCountry(rows) {
  const m = new Map();
  for (const r of rows) {
    if (r.value == null || !r.countryiso3code) continue;
    const iso = iso3Fix(r.countryiso3code), y = Number(r.date), prev = m.get(iso);
    if (!prev || y > prev.year) m.set(iso, { value: r.value, year: y });
  }
  return m;
}
export const worldBank = {
  /** Countries only (aggregates removed): Map(iso3 → { iso2, name, region, income, capital, lat, lon }). */
  async countries(cacheDir) {
    const [, list] = await getJSON("https://api.worldbank.org/v2/country?format=json&per_page=400", cacheDir && join(cacheDir, "wb_countries.json"));
    return new Map(list.filter((c) => c.region.value !== "Aggregates").map((c) => [iso3Fix(c.id), {
      iso2: c.iso2Code, name: c.name, region: c.region.value, income: c.incomeLevel.value, capital: c.capitalCity || null,
      lat: c.latitude ? Number(c.latitude) : null, lon: c.longitude ? Number(c.longitude) : null,
    }]));
  },
  /** All rows of an indicator for a year range ("2015:2024"). */
  async indicator(code, years, cacheDir) {
    const [, rows] = await getJSON(`https://api.worldbank.org/v2/country/all/indicator/${code}?format=json&per_page=20000&date=${years}`,
      cacheDir && join(cacheDir, `wb_${code}_${years.replace(":", "-")}.json`));
    return rows ?? [];
  },
  /** Latest value per country of an indicator within a year range. */
  async latest(code, years, cacheDir) { return latestByCountry(await this.indicator(code, years, cacheDir)); },
};

/* ---------- Wikidata (CC0) ---------- */
/** Run a SPARQL query; returns rows of plain values ({ item: "Q42", itemLabel: "…" }). Entity URIs become Q-ids. */
export async function wikidata(sparql, file) {
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
  const json = await getJSON(url, file, { headers: { Accept: "application/sparql-results+json" } });
  return json.results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) =>
    [k, v.type === "uri" && v.value.startsWith("http://www.wikidata.org/entity/") ? v.value.slice(31) : v.datatype?.endsWith("#decimal") || v.datatype?.endsWith("#integer") || v.datatype?.endsWith("#double") ? Number(v.value) : v.value])));
}

/* ---------- references ---------- */
/** Crossref metadata for a DOI: { title, authors: [family…], year, container, type } or null when not found. */
export async function crossref(doi) {
  try {
    const { message: m } = await (await fetchRetry(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, { retries: 2 })).json();
    const date = m.issued?.["date-parts"]?.[0]?.[0] ?? m.published?.["date-parts"]?.[0]?.[0] ?? null;
    return { title: (m.title?.[0] ?? "").replace(/<[^>]+>/g, ""), authors: (m.author ?? []).map((a) => a.family ?? a.name ?? ""), year: date, container: m["container-title"]?.[0] ?? "", type: m.type };
  } catch { return null; }
}

/* ---------- output ---------- */
export const round = (v, d = 2) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10 ** d) / 10 ** d : v);
/** Round every number in a nested object or array (smaller JSON for the page). */
export const roundDeep = (o, d = 2) => (Array.isArray(o) ? o.map((v) => roundDeep(v, d)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, roundDeep(v, d)])) : round(o, d));
/** Write data/<folder>/<file>.json with capturedAt (today) and rounded numbers; prints its size. */
export function writeSnapshot(folder, file, data, { digits = 3, capturedAt = new Date().toISOString().slice(0, 10) } = {}) {
  const path = join(LAB, "data", folder, file);
  mkdirSync(dirname(path), { recursive: true });
  const text = JSON.stringify({ capturedAt, ...roundDeep(data, digits) });
  writeFileSync(path, text + "\n");
  console.log(`✓ ${path.replace(LAB + "/", "")} · ${(text.length / 1024).toFixed(1)} KB`);
  return path;
}
/** Stop the build with a message when a check fails (e.g. totals that must match a published figure). */
export function check(condition, message) {
  if (!condition) { console.error(`✗ check failed: ${message}`); process.exit(1); }
}
