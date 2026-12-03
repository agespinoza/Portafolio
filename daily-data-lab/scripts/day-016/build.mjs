// Day 016 data: every known meteorite in the NASA "Meteorite Landings" table (The Meteoritical Society, via data.nasa.gov),
// placed in a country (Natural Earth outlines, scripts/lib/geo.mjs) and a collection setting (Antarctica, hot deserts,
// elsewhere), grouped by composition, mass and year, plus World Bank land area and population for the falls-vs-people check.
// Writes data/day-016-meteorites/day-016.json. Run from daily-data-lab/:  npm run day -- 16   (build + previews)
// Raw files are cached in raw/day-016-meteorites/ (not versioned).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { check, download, rawDir, worldBank, writeSnapshot } from "../lib/data.mjs";
import { countryLocator } from "../lib/geo.mjs";

const FOLDER = "day-016-meteorites";
const RAW = rawDir(FOLDER);
const CSV_URL = "https://data.nasa.gov/docs/legacy/meteorite_landings/Meteorite_Landings.csv";
const csvFile = await download(CSV_URL, join(RAW, "Meteorite_Landings.csv"));

/* ---------- parse ---------- */
function parseCsv(text) {
  const out = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); out.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}
const [head, ...body] = parseCsv(readFileSync(csvFile, "utf8")).filter((r) => r.length > 1);
const col = (k) => head.indexOf(k);
const C = { name: col("name"), id: col("id"), type: col("nametype"), cls: col("recclass"), mass: col("mass (g)"), fall: col("fall"), year: col("year"), lat: col("reclat"), lon: col("reclong") };
check(Object.values(C).every((i) => i >= 0), "unexpected CSV columns");
const numOr = (s) => (s === "" || s == null ? null : Number(s));
const all = body.map((r) => {
  const lat = numOr(r[C.lat]), lon = numOr(r[C.lon]);
  const hasXY = lat != null && lon != null && !(lat === 0 && lon === 0) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const y = numOr(r[C.year]);
  return {
    name: r[C.name], id: r[C.id], valid: r[C.type] === "Valid", cls: r[C.cls], mass: numOr(r[C.mass]), fell: r[C.fall] === "Fell",
    year: y != null && y <= 2013 ? Math.floor(y) : null, badYear: y != null && y > 2013, lat: hasXY ? lat : null, lon: hasXY ? lon : null,
  };
});
check(all.length === 45716, `expected 45,716 records, got ${all.length}`);
const M = all.filter((m) => m.valid); // Relict (75) = weathered remnants, not counted as meteorites here
check(M.length === 45641, `expected 45,641 valid meteorites, got ${M.length}`);

/* ---------- composition groups (Weisberg, McCoy & Krot 2006 scheme, simplified) ---------- */
function groupOf(c) {
  if (/^Iron/.test(c)) return "iron";
  if (/^(Pallasite|Mesosiderite)/.test(c)) return "stonyIron";
  if (/^Lunar/.test(c)) return "moonMars";
  if (/^Martian/.test(c)) return "moonMars";
  if (/^C([IMVOKRHB]|\d|-ung|$|\s)/.test(c)) return "carbonaceous";
  if (/^(H|L|LL|H\/L|L\/LL|OC)([\d\-~\/(]|$|\s)/.test(c) || /^(H|L|LL)-(an|imp|melt|metal)/.test(c)) return "ordinary";
  if (/^(E|EH|EL|R|K)([\d\-~\/(]|$|\s)/.test(c) || /^(Chondrite|Kakangari|Enst)/.test(c)) return "otherChondrite";
  if (/^(Eucrite|Diogenite|Howardite|Ureilite|Aubrite|Angrite|Acapulcoite|Lodranite|Brachinite|Winonaite|Achondrite)/.test(c)) return "achondrite";
  return "unclassified";
}
const GROUPS = ["ordinary", "carbonaceous", "otherChondrite", "achondrite", "moonMars", "stonyIron", "iron", "unclassified"];

/* ---------- place: country from coordinates, then from the name's place prefix ---------- */
const locate = countryLocator(250);
for (const m of M) m.iso = m.lat != null ? (m.lat <= -60 ? "ATA" : locate(m.lon, m.lat)) : null;
// Meteorites are named after the place they were found ("Yamato 000027", "Northwest Africa 4734", "Dhofar 019").
// Rows without coordinates take the country that ≥ 95 % of same-prefix rows with coordinates have (at least 3 of them).
const prefixOf = (name) => name.replace(/\s*\(.*\)$/, "").replace(/\s+[A-Z]{0,4}\s*\d[\w\-.,]*$/, "").trim();
const votes = new Map();
for (const m of M) if (m.iso) { const p = prefixOf(m.name); const v = votes.get(p) ?? new Map(); v.set(m.iso, (v.get(m.iso) ?? 0) + 1); votes.set(p, v); }
const PREFIX_ISO = new Map();
for (const [p, v] of votes) {
  const n = [...v.values()].reduce((a, b) => a + b, 0), [iso, k] = [...v].sort((a, b) => b[1] - a[1])[0];
  if (n >= 3 && k / n >= 0.95) PREFIX_ISO.set(p, iso);
}
// Named collection areas with no coordinates at all in this table. "Northwest Africa" and "Sahara" are trade names for
// Saharan finds bought without a precise place (country unknown); the Antarctic ones are ANSMET and JARE ice fields.
const ANTARCTIC_AREAS = ["Yamato", "Miller Range", "LaPaz Icefield", "Dominion Range", "MacAlpine Hills", "Larkman Nunatak", "Roberts Massif",
  "Grosvenor Mountains", "Graves Nunataks", "Patuxent Range", "Cumulus Hills", "MacKay Glacier", "Asuka", "Allan Hills", "Elephant Moraine",
  "Queen Alexandra Range", "Lewis Cliff", "Pecora Escarpment", "Meteorite Hills", "Thiel Mountains", "Grove Mountains", "Sanford Cliffs",
  "Bates Nunataks", "Scott Glacier", "Shackleton Glacier", "Lonewolf Nunataks", "Gateway Nunatak", "Wisconsin Range", "Mount Howe",
  "Szabo Bluff", "Taylor Glacier", "Reckling Peak", "Outpost Nunatak", "Belgica Mountains", "Frontier Mountain", "Yamato Mountains", "Northern Ice"];
const SAHARA_TRADE = ["Northwest Africa", "Sahara", "Acfer", "Tanezrouft"];
let byPrefix = 0, byArea = 0;
for (const m of M) {
  if (m.iso || m.lat != null) continue;
  const p = prefixOf(m.name);
  if (PREFIX_ISO.has(p)) { m.iso = PREFIX_ISO.get(p); byPrefix++; }
  else if (ANTARCTIC_AREAS.some((a) => p === a || p.startsWith(a + " "))) { m.iso = "ATA"; byArea++; }
  else if (SAHARA_TRADE.includes(p)) { m.sahara = true; byArea++; }
}

/* ---------- settings ---------- */
// Hot deserts by country (proxy): the Sahara, the Arabian Peninsula, the Atacama (Chile) and Australia (Nullarbor and
// central deserts hold most of its finds). A coarse country-level proxy, stated in Method & sources.
const DESERT = new Set(["DZA", "LBY", "MAR", "ESH", "MRT", "MLI", "NER", "TCD", "EGY", "TUN", "SDN", "OMN", "SAU", "ARE", "YEM", "CHL", "AUS"]);
for (const m of M) m.setting = m.iso === "ATA" ? "antarctica" : m.sahara || DESERT.has(m.iso) ? "desert" : m.iso ? "elsewhere" : "unknown";
const SETTINGS = ["antarctica", "desert", "elsewhere", "unknown"];
const tally = (rows, key) => ({ falls: rows.filter((m) => m.fell && key(m)).length, finds: rows.filter((m) => !m.fell && key(m)).length });
const settings = SETTINGS.map((s) => ({ key: s, ...tally(M, (m) => m.setting === s) }));

/* ---------- composition ---------- */
for (const m of M) m.group = groupOf(m.cls);
const kg = (rows) => rows.reduce((a, m) => a + (m.mass ?? 0), 0) / 1000;
const groups = GROUPS.map((g) => {
  const rows = M.filter((m) => m.group === g);
  return { key: g, falls: rows.filter((m) => m.fell).length, finds: rows.filter((m) => !m.fell).length,
    kgFalls: kg(rows.filter((m) => m.fell)), kgFinds: kg(rows.filter((m) => !m.fell)), withMass: rows.filter((m) => m.mass != null).length,
    antarctica: rows.filter((m) => !m.fell && m.setting === "antarctica").length, desert: rows.filter((m) => !m.fell && m.setting === "desert").length, elsewhere: rows.filter((m) => !m.fell && m.setting === "elsewhere").length };
});
// H-group share among ordinary chondrites by how they were recovered (Hutzler et al. 2016: hot-desert finds are rich in H).
const isH = (c) => /^H([\d\-~\/(]|$|\s)/.test(c) && !/^H\/L/.test(c), isL = (c) => /^(L|LL|L\/LL)([\d\-~\/(]|$|\s)/.test(c);
const hShare = Object.fromEntries([["falls", (m) => m.fell], ["antarctica", (m) => !m.fell && m.setting === "antarctica"],
  ["desert", (m) => !m.fell && m.setting === "desert"], ["elsewhere", (m) => !m.fell && m.setting === "elsewhere"]].map(([k, f]) => {
  const rows = M.filter((m) => f(m) && (isH(m.cls) || isL(m.cls))), h = rows.filter((m) => isH(m.cls)).length;
  return [k, { h, n: rows.length }];
}));
const topClasses =[...M.reduce((a, m) => a.set(m.cls, (a.get(m.cls) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).slice(0, 12)
  .map(([cls, n]) => ({ cls, n, group: groupOf(cls) }));

/* ---------- mass distribution (log bins, grams) ---------- */
const MASS_EDGES = [0, 1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7];
const binOf = (g) => { let i = 0; while (i + 1 < MASS_EDGES.length && g >= MASS_EDGES[i + 1]) i++; return i; };
const massBins = MASS_EDGES.map((lo, i) => ({ lo, falls: 0, finds: 0, antarctica: 0 }));
for (const m of M) if (m.mass != null && m.mass > 0) { const b = massBins[binOf(m.mass)]; b[m.fell ? "falls" : "finds"]++; if (m.setting === "antarctica") b.antarctica++; }
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const medianMass = Object.fromEntries(["falls", "finds", "antarctica", "desert", "elsewhere"].map((k) => [k, median(M.filter((m) => m.mass > 0 && (k === "falls" ? m.fell : k === "finds" ? !m.fell : m.setting === k)).map((m) => m.mass))]));

/* ---------- time ---------- */
const fallsByDecade = [];
for (let d = 1800; d <= 2010; d += 10) fallsByDecade.push({ decade: d, n: M.filter((m) => m.fell && m.year >= d && m.year < d + 10).length });
const findsByYear = [];
for (let y = 1950; y <= 2012; y++) findsByYear.push({ year: y, ...Object.fromEntries(["antarctica", "desert", "elsewhere"].map((s) => [s, M.filter((m) => !m.fell && m.year === y && m.setting === s).length])) });
const fallsRecent = M.filter((m) => m.fell && m.year >= 1950 && m.year <= 2009).length; // 60 complete years

/* ---------- countries (World Bank names and regions, CC BY 4.0) ---------- */
const wb = await worldBank.countries(RAW);
const area = await worldBank.latest("AG.LND.TOTL.K2", "2015:2023", RAW);
const pop = await worldBank.latest("SP.POP.TOTL", "2015:2024", RAW);
const NAME_FIX = { ATA: "Antarctica", ESH: "Western Sahara", TWN: "Taiwan", FLK: "Falkland Islands", ATF: "French Southern Territories", NCL: "New Caledonia" };
const isos = [...new Set(M.map((m) => m.iso).filter(Boolean))];
const countries = isos.map((iso) => {
  const rows = M.filter((m) => m.iso === iso), heavy = rows.filter((m) => m.mass != null).sort((a, b) => b.mass - a.mass)[0];
  const falls = rows.filter((m) => m.fell).length, a = area.get(iso)?.value ?? null, p = pop.get(iso)?.value ?? null;
  const g = Object.fromEntries(GROUPS.map((k) => [k, rows.filter((m) => m.group === k).length]));
  return {
    iso, name: wb.get(iso)?.name ?? NAME_FIX[iso] ?? iso, region: iso === "ATA" ? "Antarctica" : wb.get(iso)?.region ?? null,
    setting: iso === "ATA" ? "antarctica" : DESERT.has(iso) ? "desert" : "elsewhere",
    falls, finds: rows.length - falls, kg: kg(rows), heaviest: heavy ? { name: heavy.name, kg: heavy.mass / 1000, group: heavy.group, fell: heavy.fell, year: heavy.year } : null,
    groups: g, areaKm2: a, pop: p, density: a && p ? p / a : null, fallsPerMkm2: a ? (falls / a) * 1e6 : null,
    firstYear: rows.reduce((y, m) => (m.year != null && (y == null || m.year < y) ? m.year : y), null),
  };
}).sort((a, b) => b.falls + b.finds - (a.falls + a.finds));
const unknownNames = countries.filter((c) => c.name === c.iso).map((c) => c.iso);
check(unknownNames.length === 0, `countries without a name: ${unknownNames.join(", ")}`);

/* ---------- globe cells (2° grid) ---------- */
const cells = new Map();
for (const m of M) {
  if (m.lat == null) continue;
  const lon = Math.floor(m.lon / 2) * 2 + 1, lat = Math.floor(m.lat / 2) * 2 + 1, k = `${lon},${lat}`;
  const c = cells.get(k) ?? { lon, lat, falls: 0, finds: 0, setting: m.setting, iso: m.iso, top: null };
  c[m.fell ? "falls" : "finds"]++;
  if (m.mass != null && (!c.top || m.mass > c.top.g)) c.top = { name: m.name, g: m.mass };
  cells.set(k, c);
}
const cellRows = [...cells.values()].map((c) => [c.lon, c.lat, c.falls, c.finds, SETTINGS.indexOf(c.setting), c.iso ?? "", c.top?.name ?? ""]);

/* ---------- named meteorites ---------- */
const pickRow = (m) => ({ name: m.name, iso: m.iso, kg: m.mass != null ? m.mass / 1000 : null, cls: m.cls, group: m.group, fell: m.fell, year: m.year, lat: m.lat, lon: m.lon, setting: m.setting });
const heaviest = M.filter((m) => m.mass != null).sort((a, b) => b.mass - a.mass).slice(0, 25).map(pickRow);
// Worked examples near Sonora–Arizona and in Mexico (looked up by name in the table, never typed in).
const SHOWCASE = ["Allende", "Canyon Diablo", "Bacubirito", "Holbrook", "Gibeon", "Hoba", "Sikhote-Alin", "Murchison", "Chelyabinsk", "Allan Hills 84001", "Willamette", "Campo del Cielo"];
const showcase = SHOWCASE.map((n) => M.find((m) => m.name === n)).filter(Boolean).map(pickRow);
check(showcase.some((s) => s.name === "Allende") && showcase.some((s) => s.name === "Canyon Diablo"), "Allende / Canyon Diablo missing");
// Sonora–Arizona box (≈ 26–37° N, 115–108.5° W)
const sonoraArizona = M.filter((m) => m.lat != null && m.lat >= 26 && m.lat <= 37 && m.lon >= -115 && m.lon <= -108.5 && ["MEX", "USA"].includes(m.iso))
  .map(pickRow).sort((a, b) => (b.kg ?? 0) - (a.kg ?? 0));

/* ---------- checks ---------- */
const falls = M.filter((m) => m.fell).length;
check(falls === 1107 - all.filter((m) => !m.valid && m.fell).length, "falls count mismatch");
check(settings.reduce((a, s) => a + s.falls + s.finds, 0) === M.length, "settings do not add up");
check(groups.reduce((a, g) => a + g.falls + g.finds, 0) === M.length, "groups do not add up");

writeSnapshot(FOLDER, "day-016.json", {
  meta: {
    records: all.length, valid: M.length, relict: all.length - M.length, falls, finds: M.length - falls,
    withCoords: M.filter((m) => m.lat != null).length, placedByPrefix: byPrefix, placedByArea: byArea, noPlace: M.filter((m) => m.setting === "unknown").length,
    withMass: M.filter((m) => m.mass != null).length, withYear: M.filter((m) => m.year != null).length, badYears: all.filter((m) => m.badYear).length,
    lastYear: Math.max(...M.filter((m) => m.year != null).map((m) => m.year)), fallsRecent, totalKg: kg(M), worldLandKm2: area.get("WLD")?.value ?? null, worldLandYear: area.get("WLD")?.year ?? null,
  },
  settings, groups, hShare, topClasses, massEdges: MASS_EDGES, massBins, medianMass, fallsByDecade, findsByYear, countries, cells: cellRows, heaviest, showcase, sonoraArizona,
});
console.log(`valid ${M.length} · falls ${falls} · placed by prefix ${byPrefix}, by area ${byArea} · settings`, settings, "· countries", countries.length, "· cells", cellRows.length);
