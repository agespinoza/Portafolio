// Day 017 data: every object of The Met's Department of Musical Instruments (Metropolitan Museum of Art Open Access, CC0),
// placed in a country (ISO3) and World Bank region, sorted into Hornbostel–Sachs families and ways of making sound,
// with materials read from the medium text, dates, makers and acquisition years.
// Writes data/day-017-instruments/day-017.json (bundled with the page) and public/data/instruments/objects.json
// (every instrument, loaded when the reader opens the table). Run from daily-data-lab/:  npm run day -- 17
// Raw files are cached in raw/day-017-instruments/ (not versioned). The API (collectionapi.metmuseum.org) blocks bulk
// downloads after ~90 requests, so the build reads the Open Access CSV (github.com/metmuseum/openaccess) with DuckDB.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, check, download, rawDir, writeSnapshot } from "../lib/data.mjs";

const FOLDER = "day-017-instruments";
const RAW = rawDir(FOLDER);
const CSV = await download("https://media.githubusercontent.com/media/metmuseum/openaccess/master/MetObjects.csv", join(RAW, "MetObjects.csv"));
const JSONL = join(RAW, "instruments.json");
if (!existsSync(JSONL)) {
  execFileSync("duckdb", ["-no-agent", "-c", `COPY (SELECT "Object ID" AS id, "Object Name" AS name, Title AS title, Culture AS culture, Country AS country,
    "Object Date" AS date, "Object Begin Date" AS y0, "Object End Date" AS y1, Medium AS medium, Classification AS cls, "Artist Display Name" AS maker,
    "Is Public Domain" AS pd, "Credit Line" AS credit, AccessionYear AS acc, "Is Highlight" AS hl
    FROM read_csv('${CSV}', all_varchar=true, strict_mode=false, ignore_errors=true) WHERE Department='Musical Instruments') TO '${JSONL}' (FORMAT json, ARRAY true)`]);
}
const RAWROWS = JSON.parse(readFileSync(JSONL, "utf8"));
check(RAWROWS.length > 5000, `expected over 5,000 instruments, got ${RAWROWS.length}`);

/* ---------- image paths from the Collection API records (scripts/day-017/harvest-met.mjs), when downloaded ---------- */
// Stored as the part after https://images.metmuseum.org/CRDImages/ (e.g. "mi/web-large/130410.jpg"); the page swaps the
// size folder (web-large → mobile-large for thumbnails). Only public-domain images exist in the API.
const API_JSONL = join(RAW, "met-api.jsonl");
const IMG_BASE = "https://images.metmuseum.org/CRDImages/";
const IMAGES = new Map();
let apiRecords = 0;
if (existsSync(API_JSONL)) {
  for (const line of readFileSync(API_JSONL, "utf8").split("\n")) {
    if (!line) continue;
    const r = JSON.parse(line);
    if (r.missing) continue;
    apiRecords++;
    if (r.isPublicDomain && r.primaryImageSmall?.startsWith(IMG_BASE)) IMAGES.set(Number(r.objectID), r.primaryImageSmall.slice(IMG_BASE.length));
  }
}

/* ---------- recordings by instrument type (scripts/day-017/sounds.mjs), when built ---------- */
// An object gets the recording of its type when a type name appears as whole words in its name. Generic names (flute, drum,
// bell…) never match: each culture has its own, and a pre-Columbian clay flute must not play a Western concert flute.
const SOUNDS_FILE = join(RAW, "sounds.json");
const SOUND_LIST = existsSync(SOUNDS_FILE) ? JSON.parse(readFileSync(SOUNDS_FILE, "utf8")) : [];
// The Internet Archive is often slow or down, so the hand-checked recordings are served from this site when their first
// minute has been downloaded (raw/day-017-instruments/audio/<key>.mp3, by audio/fetch.sh). Licenses allow it: public domain,
// and CC BY-SA for the didjeridu (the excerpt keeps that license and its credit).
const AUDIO_OUT = join(LAB, "public/data/instruments/audio");
for (const snd of SOUND_LIST) {
  const clip = join(RAW, "audio", `${snd.key}.mp3`);
  if (snd.source !== "Internet Archive" || !existsSync(clip)) continue;
  mkdirSync(AUDIO_OUT, { recursive: true });
  copyFileSync(clip, join(AUDIO_OUT, `${snd.key}.mp3`));
  snd.mp3 = `data/instruments/audio/${snd.key}.mp3`;
  snd.artist += " · excerpt (first minute) hosted on this site";
}
const GENERIC = new Set(["drum", "drums", "flute", "whistle", "bell", "bells", "peal of bells", "rattle", "horn", "trumpet", "pipe", "pipes", "cymbal", "gong", "harp",
  "lute", "zither", "fiddle", "cymbals", "gongs", "rattles", "whistles", "horns", "trumpets", "harps", "frame drum", "musical bow", "wood block", "whip", "african drum", "talking drum", "slit drum"]);
const soundIndexOf = (name) => {
  const n = ` ${name.toLowerCase().replace(/[()[\],.;:"“”]/g, " ").replace(/\s+/g, " ").trim()} `;
  let best = -1, bestLen = 0;
  SOUND_LIST.forEach((snd, i) => {
    // Wikidata aliases cross cultures (xun ← "ocarina", guqin ← "lyre"), so Commons types match by their main name only;
    // the hand-checked recordings list their own names (didjeridu, didgeridoo, yidaki).
    const keys = snd.source === "Wikimedia Commons" ? [snd.label.toLowerCase(), `${snd.label.toLowerCase()}s`] : snd.names;
    for (const k of keys) {
      const ok = !GENERIC.has(k) && n.includes(` ${k} `);
      if (ok && k.length > bestLen) { best = i; bestLen = k.length; }
    }
  });
  return best;
};

/* ---------- countries ---------- */
const WB = JSON.parse(readFileSync(join(LAB, "src/lib/countries.json"), "utf8"));
const WB_BY = new Map(WB.map((c) => [c.iso3, c]));
const byName = new Map(WB.map((c) => [c.name.toLowerCase(), c.iso3]));
// Aliases that do not match World Bank names. Drafted by the local model (qwen, small profile) from the 68 unmatched strings,
// checked by hand: four corrected (border and pair strings take the first country), one ambiguous string set to null.
const ALIAS = {
  "bohemia": "CZE", "bohemia (hungary)": "CZE", "bosnia": "BIH", "bosnia (former yugoslavia)": "BIH", "burma": "MMR", "congo": "COD", "the congo": "COD",
  "croatia (former yugoslavia)": "HRV", "czech republic": "CZE", "czech republic (bohemia)": "CZE", "dem. rep. congo": "COD", "dem. rep. of congo": "COD",
  "democratic republic of the congo": "COD", "egypt": "EGY", "egypt (british repro)": "EGY", "england": "GBR", "scotland": "GBR", "flemish": "BEL", "friesland": "NLD",
  "gemany": "DEU", "holland": "NLD", "india (north)": "IND", "southern india": "IND", "iran": "IRN", "iran (persia)": "IRN", "ivory coast": "CIV", "korea": "KOR",
  "kosova": "XKX", "laos": "LAO", "liberia-côte d'ivoire (ivory coast) border": "LBR", "macedonia": "MKD", "macedonia (former yugoslavia)": "MKD",
  "malaysia (borneo)": "MYS", "sarawak": "MYS", "myanmar (burma)": "MMR", "myanmar (burmah)": "MMR", "new guinea": "PNG", "norfolk island": "AUS",
  "northern serbia": "SRB", "serbia (former yugoslavia)": "SRB", "philippine islands": "PHL", "the philippines": "PHL", "republic of congo": "COG",
  "russia": "RUS", "russia federation": "RUS", "s. mali": "MLI", "slovakia": "SVK", "southern sudan": "SSD", "sulawesi": "IDN", "sumatra": "IDN", "syria": "SYR",
  "taiwan": "TWN", "tibet": "CHN", "trinidad": "TTO", "turkey": "TUR", "turkey (old cat. arabia)": "TUR", "uganda-sudan": "UGA", "venezuela": "VEN",
  "vietnam": "VNM", "the congo & angola": "COD",
};
const EXTRA = { TWN: { name: "Taiwan", region: "East Asia & Pacific", lat: 25.03, lon: 121.56 } }; // not a World Bank economy
// Rows with no country but a culture that names one (the rest stay unplaced: "European", "African", "Asian"…).
const CULTURE = {
  american: "USA", "united states": "USA", french: "FRA", british: "GBR", "united kingdom": "GBR", english: "GBR", german: "DEU", germany: "DEU",
  italian: "ITA", congolese: "COD", "possibly congolese": "COD", "probably congolese": "COD", paraguayan: "PRY", peruvian: "PER", egyptian: "EGY",
  moroccan: "MAR", chinese: "CHN", austrian: "AUT", japanese: "JPN", indian: "IND", mexican: "MEX", spanish: "ESP", dutch: "NLD", russian: "RUS",
};
const norm = (s) => s.replace(/\(\?\)|\?/g, "").replace(/\((formerly|present-day|modern)[^)]*\)/gi, "").replace(/^(possibly|probably|likely|perhaps)\s+/i, "")
  .replace(/^(republic of|the)\s+(?!congo|philippines)/i, "").split(/\s+or\s+|\s+and\s+|,|\/|\||\s+-\s+|:|\s{2,}/)[0].trim().toLowerCase();
const isoOf = (r) => {
  if (r.country) {
    const n = norm(r.country);
    const iso = byName.get(n) ?? ALIAS[n] ?? null;
    if (iso) return { iso, by: "country" };
  }
  if (r.culture) { const c = CULTURE[r.culture.trim().toLowerCase()]; if (c) return { iso: c, by: "culture" }; }
  return { iso: null, by: r.country ? "unmatched" : "none" };
};
const countryInfo = (iso) => WB_BY.get(iso) ?? EXTRA[iso];

/* ---------- Hornbostel–Sachs family and how the sound is made ---------- */
export const FAMILIES = ["idiophone", "membranophone", "chordophone", "aerophone", "unclassified"];
const familyOf = (cls) => {
  const f = (cls || "").split("-")[0].trim().toLowerCase();
  if (f === "aerophone and idiophone") return "aerophone";
  if (FAMILIES.includes(f)) return f;
  if (f === "electrophone") return "unclassified";
  return f === "musical instruments" || f === "(not assigned)" ? "unclassified" : null; // accessories, models, works on paper: left out
};
export const SOUNDS = ["plucked", "bowed", "struckString", "edge", "reed", "lips", "struck", "shaken", "pluckedIdio", "drum", "other"];
const soundOf = (cls, family) => {
  const c = (cls || "").toLowerCase();
  if (family === "chordophone") return /bowed/.test(c) ? "bowed" : /struck|keyboard/.test(c) ? "struckString" : /plucked|harp|musical bow/.test(c) ? "plucked" : "other";
  if (family === "aerophone") return /lip/.test(c) ? "lips" : /reed/.test(c) ? "reed" : /blow hole|whistle|flute|panpipe/.test(c) ? "edge" : "other";
  if (family === "idiophone") return /plucked|depressed/.test(c) ? "pluckedIdio" : /shaken/.test(c) ? "shaken" : /struck|concussion/.test(c) ? "struck" : "other";
  if (family === "membranophone") return "drum";
  return "other";
};

/* ---------- materials, read from the medium text (any mention, including inlays and strings) ---------- */
export const MATERIALS = ["wood", "bamboo", "gourd", "skin", "animalHard", "metal", "earth", "fiber", "synthetic"];
const MAT_RE = {
  wood: /wood|maple|spruce|rosewood|ebony|mahogany|\bpine\b|boxwood|walnut|cedar|teak|\boak\b|beech|cherry|pear|\bfir\b|kapok|chonta|jacaranda|palisander|sycamore|birch|\blime\b|willow|cypress|sandalwood|plywood|palm|bark|tamarind|jackfruit|mulberry|paulownia|kiri/,
  bamboo: /bamboo|\bcane\b|\breed\b|rattan|guad[uú]a/,
  gourd: /gourd|calabash|coconut|pumpkin/,
  skin: /skin|hide|leather|parchment|vellum|membrane|\bgut\b|intestine|horsehair|\bhair\b/,
  animalHard: /\bbone\b|ivory|\bhorns?\b|antler|tooth|teeth|tortoise|turtle|armadillo|\bshells?\b|mother[- ]of[- ]pearl|nacre|abalone|ostri(?:s|c)h|coral|cowrie/,
  metal: /metal|brass|bronze|\biron\b|steel|copper|silver|\bgold\b|\btin\b|pewter|nickel|wire|zinc|alloy|alumin/,
  earth: /clay|ceramic|pottery|terracotta|terra cotta|earthenware|porcelain|stoneware|\bstone\b|glass|jade|marble/,
  fiber: /silk|cotton|cloth|fib(?:er|re)|textile|rope|cord|wool|velvet|feather|bead|string|thread|raffia|grass/,
  synthetic: /plastic|celluloid|nylon|ivoroid|pearloid|bakelite|rubber|synthetic|fiberglass|acrylic|vinyl|resin|polymer|formica|perspex/,
};
const matsOf = (medium) => { const m = (medium || "").toLowerCase(); return MATERIALS.filter((k) => MAT_RE[k].test(m)); };

/* ---------- rows ---------- */
// The Met writes 0 for an unknown date (193 instruments, nearly all with no date text): treated as missing.
const yearOf = (v) => (v == null || v === "" || Number(v) === 0 ? null : Number(v));
// Some 20th-century objects are coded with the century number as the year (begin = end = 20, "early 20th century"):
// moved to the century start, the Met's own convention (1801 = 19th century).
let centuryFixed = 0;
const fixCentury = (y, r) => {
  const m = /\b(\d{1,2})(?:st|nd|rd|th)\s+c/i.exec(r.date || "");
  if (y != null && y >= 2 && y <= 21 && String(r.y1) === String(y) && m && Number(m[1]) === y) { centuryFixed++; return (y - 1) * 100 + 1; }
  return y;
};
const objects = [];
const placed = { country: 0, culture: 0, unmatched: 0, none: 0 };
let leftOut = 0, copies = 0;
for (const r of RAWROWS) {
  const family = familyOf(r.cls);
  if (!family) { leftOut++; continue; }
  const { iso, by } = isoOf(r);
  placed[by]++;
  // Copies and replicas carry the date of the original they reproduce: left undated.
  const copy = /\b(copy|replica|reproduction)\b/i.test(`${r.name} ${r.title}`);
  const y = copy ? null : fixCentury(yearOf(r.y0), r);
  if (copy) copies++;
  objects.push({
    id: Number(r.id), name: (r.name || r.title || "").trim(), culture: (r.culture || "").trim(), iso, region: iso ? countryInfo(iso)?.region ?? null : null,
    year: y != null && Number.isFinite(y) ? y : null, family, sound: soundOf(r.cls, family), mats: matsOf(r.medium), medium: (r.medium || "").trim(),
    named: !!(r.maker && r.maker.trim()), pd: r.pd === "True", img: IMAGES.get(Number(r.id)) ?? "", snd: /accessor/i.test(r.cls || "") || /\bbows?\b|glass harmonica/i.test(r.name || "") ? -1 : soundIndexOf(`${r.name || ""} ${r.title && r.title !== r.name ? `(${r.title})` : ""}`), crosby: /crosby brown/i.test(r.credit || ""), acc: Number(String(r.acc || "").slice(0, 4)) || null,
  });
}
const N = objects.length;
check(N > 4800, `expected about 4,900 instruments after removing accessories, got ${N}`);

const REGIONS = ["East Asia & Pacific", "Europe & Central Asia", "Latin America & Caribbean", "Middle East, North Africa, Afghanistan & Pakistan", "North America", "South Asia", "Sub-Saharan Africa"];
const regionsSeen = new Set(objects.map((o) => o.region).filter(Boolean));
check([...regionsSeen].every((r) => REGIONS.includes(r)), `unexpected region names: ${[...regionsSeen].filter((r) => !REGIONS.includes(r))}`);
const count = (rows, f) => rows.filter(f).length;
const pct = (a, b) => (b ? (100 * a) / b : null);

/* ---------- by region ---------- */
const regions = REGIONS.map((reg) => {
  const rows = objects.filter((o) => o.region === reg);
  const classified = rows.filter((o) => o.family !== "unclassified");
  const dated = rows.map((o) => o.year).filter((y) => y != null).sort((a, b) => a - b);
  return {
    key: reg, n: rows.length, countries: new Set(rows.map((o) => o.iso)).size,
    families: Object.fromEntries(FAMILIES.map((f) => [f, count(rows, (o) => o.family === f)])),
    sounds: Object.fromEntries(SOUNDS.map((s) => [s, count(classified, (o) => o.sound === s)])),
    mats: Object.fromEntries(MATERIALS.map((m) => [m, count(rows, (o) => o.mats.includes(m))])), withMedium: count(rows, (o) => o.medium),
    named: count(rows, (o) => o.named), crosby: count(rows, (o) => o.crosby), pd: count(rows, (o) => o.pd),
    medianYear: dated.length ? dated[Math.floor(dated.length / 2)] : null, oldest: dated[0] ?? null,
  };
});
const unplaced = objects.filter((o) => !o.region);

/* ---------- by country ---------- */
const isoList = [...new Set(objects.map((o) => o.iso).filter(Boolean))];
const oldestOf = (rows) => rows.filter((o) => o.year != null).sort((a, b) => a.year - b.year)[0];
const topNames = (rows, k = 3) => {
  const m = new Map();
  for (const o of rows) { const key = o.name.replace(/\s*\(.*\)$/, ""); m.set(key, (m.get(key) ?? 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k).map(([name, n]) => ({ name, n }));
};
const countries = isoList.map((iso) => {
  const rows = objects.filter((o) => o.iso === iso), info = countryInfo(iso), old = oldestOf(rows);
  return {
    iso, name: info?.name ?? iso, region: info?.region ?? null, n: rows.length,
    families: FAMILIES.map((f) => count(rows, (o) => o.family === f)), mats: MATERIALS.map((m) => count(rows, (o) => o.mats.includes(m))),
    named: count(rows, (o) => o.named), crosby: count(rows, (o) => o.crosby), pd: count(rows, (o) => o.pd),
    oldest: old ? { id: old.id, name: old.name, year: old.year } : null, top: topNames(rows),
  };
}).sort((a, b) => b.n - a.n);

/* ---------- time ---------- */
const ERAS = [[-4000, -1], [0, 999], [1000, 1499], [1500, 1599], [1600, 1699], [1700, 1799], [1800, 1899], [1900, 1999], [2000, 2100]];
const eras = ERAS.map(([lo, hi]) => {
  const rows = objects.filter((o) => o.year != null && o.year >= lo && o.year <= hi);
  return { lo, hi, n: rows.length, western: count(rows, (o) => o.region === "Europe & Central Asia" || o.region === "North America") };
});
const accYears = [];
for (let y = 1870; y <= 2025; y += 5) accYears.push({ y, n: count(objects, (o) => o.acc != null && o.acc >= y && o.acc < y + 5), crosby: count(objects, (o) => o.acc != null && o.acc >= y && o.acc < y + 5 && o.crosby) });
const oldest = objects.filter((o) => o.year != null).sort((a, b) => a.year - b.year || a.id - b.id).slice(0, 12)
  .map((o) => ({ id: o.id, name: o.name, culture: o.culture, iso: o.iso, year: o.year, family: o.family, mats: o.mats }));

/* ---------- featured instruments (the four of the topic plus the Mexico–Sonora–Arizona examples) ---------- */
const FEATURED = [
  { id: 503365, key: "didjeridu" }, { id: 501115, key: "kora" }, { id: 503054, key: "shamisen" }, { id: 504589, key: "charango" },
  { id: 505397, key: "charangoMx" }, { id: 501288, key: "seriRasp" }, { id: 501212, key: "apacheFiddle" }, { id: 501214, key: "gourdBanjo" },
  { id: 633589, key: "colimaFlute" }, { id: 502442, key: "clappers" },
];
const byId = new Map(objects.map((o) => [o.id, o]));
const featured = FEATURED.map(({ id, key }) => {
  const o = byId.get(id); check(o, `featured object ${id} missing`);
  return { key, id, name: o.name, culture: o.culture, iso: o.iso, year: o.year, family: o.family, sound: o.sound, medium: o.medium, pd: o.pd, img: o.img, snd: o.snd, lat: o.iso ? countryInfo(o.iso)?.lat ?? null : null, lon: o.iso ? countryInfo(o.iso)?.lon ?? null : null };
});

/* ---------- totals and checks ---------- */
const meta = {
  records: RAWROWS.length, instruments: N, leftOut, placedCountry: placed.country, placedCulture: placed.culture, unmatched: placed.unmatched, noPlace: placed.none,
  withRegion: N - unplaced.length, copies, centuryFixed, unknownYear: count(RAWROWS, (r) => r.y0 === "0" && familyOf(r.cls)), countries: isoList.length, dated: count(objects, (o) => o.year != null), bce: count(objects, (o) => o.year != null && o.year < 0),
  withMedium: count(objects, (o) => o.medium), named: count(objects, (o) => o.named), pd: count(objects, (o) => o.pd), crosby: count(objects, (o) => o.crosby),
  crosby1889: count(objects, (o) => o.crosby && o.acc === 1889), highlights: count(RAWROWS, (r) => r.hl === "True"),
  families: Object.fromEntries(FAMILIES.map((f) => [f, count(objects, (o) => o.family === f)])),
  sounds: Object.fromEntries(SOUNDS.map((s) => [s, count(objects, (o) => o.family !== "unclassified" && o.sound === s)])),
  mats: Object.fromEntries(MATERIALS.map((m) => [m, count(objects, (o) => o.mats.includes(m))])),
  plantOnly: count(objects, (o) => o.mats.length && o.mats.every((m) => m === "wood" || m === "bamboo" || m === "gourd" || m === "fiber")),
  unplacedNamed: count(unplaced, (o) => o.named), apiRecords, withImage: count(objects, (o) => o.img), withSound: count(objects, (o) => o.snd >= 0),
};
check(RAWROWS.length === 5270, `the Met lists 5,270 objects in the department (API total on 2026-12-04); the CSV has ${RAWROWS.length}`);
check(meta.crosby > 3000, "Crosby Brown share looks wrong");
console.log(`${N} instruments · ${isoList.length} countries · ${meta.withRegion} placed · ${meta.crosby} Crosby Brown · oldest ${oldest[0].year} ${oldest[0].name}`);
console.log("named %", REGIONS.map((r) => { const x = regions.find((g) => g.key === r); return `${r.slice(0, 12)} ${Math.round(pct(x.named, x.n))}`; }).join(" · "));

writeSnapshot(FOLDER, "day-017.json", { meta, families: FAMILIES, sounds: SOUNDS, materials: MATERIALS, regions, countries, eras, accYears, oldest, featured,
  unplaced: { n: unplaced.length, named: meta.unplacedNamed },
  recordings: SOUND_LIST.map(({ names, ...s }) => s) }, { digits: 2 });

/* ---------- every instrument, for the table (fetched on demand) ---------- */
// [id, name, culture, iso3 | "", year | null, family index, sound index, materials bitmask, flags (1 named, 2 public domain, 4 Crosby Brown),
//  image path after CRDImages/ | "", recording index in day-017.json recordings | -1]
const OUT = join(LAB, "public/data/instruments");
mkdirSync(OUT, { recursive: true });
const compact = objects.map((o) => [o.id, o.name, o.culture, o.iso ?? "", o.year, FAMILIES.indexOf(o.family), SOUNDS.indexOf(o.sound),
  o.mats.reduce((a, m) => a | (1 << MATERIALS.indexOf(m)), 0), (o.named ? 1 : 0) | (o.pd ? 2 : 0) | (o.crosby ? 4 : 0), o.img, o.snd]);
const text = JSON.stringify(compact);
writeFileSync(join(OUT, "objects.json"), text + "\n");
console.log(`✓ public/data/instruments/objects.json · ${(text.length / 1024).toFixed(1)} KB`);
