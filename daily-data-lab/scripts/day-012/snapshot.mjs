// Day 012 · builds data/day-012-birds/day-012.json (and Parquet tables in raw/day-012-birds/) with DuckDB from:
//   GBIF aggregates downloaded by scripts/day-012/fetch_gbif.py (no raw occurrence rows: monthly facets and 0.70° map-tile
//   squares per species, plus all bird records as the observer-effort baseline), the GBIF-hosted IUCN Red List category,
//   USFWS administrative flyway polygons (scripts/day-012/fetch_flyways.sh) and the literature values in
//   scripts/day-012/literature.json.
// Run from daily-data-lab/:  npm run data:birds   (raw files: fetch_gbif.py and fetch_flyways.sh)
// Tables (Parquet, raw/day-012-birds/): dim_species, fact_occ_monthly {speciesKey, month, hexId, count} at H3 resolution 3,
// fact_effort_monthly (all birds), dim_flyway. Stops unless, for every species and month, the H3 counts add up to GBIF's
// own facet count for that month, and the twelve months add up to the species total.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { DuckDBInstance } from "@duckdb/node-api";

const RAW = "raw/day-012-birds";
const OUT = "data/day-012-birds";
const RES = 3;
const SPP = JSON.parse(readFileSync("scripts/day-012/species.json", "utf8")).species;
const LIT = JSON.parse(readFileSync("scripts/day-012/literature.json", "utf8"));
const META = JSON.parse(readFileSync(`${RAW}/meta.json`, "utf8"));
const DATASETS = JSON.parse(readFileSync(`${RAW}/datasets.json`, "utf8"));
const fail = (msg) => { throw new Error(msg); };
const r = (v, d = 0) => (v == null ? null : Math.round(Number(v) * 10 ** d) / 10 ** d);

const recs = SPP.map((s) => {
  const p = `${RAW}/species/${s.id}.json`;
  if (!existsSync(p)) fail(`missing ${p}: run fetch_gbif.py`);
  return { ...JSON.parse(readFileSync(p, "utf8")), why: s.why }; // the note is read from species.json, not the cache
});
const effort = JSON.parse(readFileSync(`${RAW}/effort.json`, "utf8"));
const EXCLUDED = JSON.parse(readFileSync("scripts/day-012/excluded_datasets.json", "utf8")).datasets;

const exOf = (key) => {
  const p = `${RAW}/excluded/${key}.json`;
  if (!existsSync(p)) fail(`missing ${p}: run fetch_gbif.py`);
  return JSON.parse(readFileSync(p, "utf8"));
};
const ex = new Map([...recs.map((s) => [s.speciesKey, exOf(s.speciesKey)]), [212, exOf(212)]]);

// ---- bins → CSV → DuckDB → H3 (open counts and the records of the excluded datasets, kept apart) ----
const lines = ["src,speciesKey,month,lon,lat,n"];
const push = (src, key, bins) => { for (const [m, rows] of Object.entries(bins)) for (const [lon, lat, n] of rows) lines.push(`${src},${key},${m},${lon},${lat},${n}`); };
for (const s of recs) push("open", s.speciesKey, s.bins);
push("open", 212, effort.bins);
for (const [key, e] of ex) push("excl", key, e.bins);
writeFileSync(`${RAW}/bins.csv`, lines.join("\n"));

const db = await DuckDBInstance.create(":memory:");
const con = await db.connect();
const rows = async (q) => (await con.runAndReadAll(q)).getRowObjectsJson();
await con.run("INSTALL h3 FROM community; LOAD h3;");
await con.run(`CREATE TABLE bins AS SELECT * FROM read_csv('${RAW}/bins.csv', columns={'src':'VARCHAR','speciesKey':'BIGINT','month':'INT','lon':'DOUBLE','lat':'DOUBLE','n':'BIGINT'}, header=true)`);
await con.run(`CREATE TABLE hexed_src AS SELECT src, speciesKey, month, h3_h3_to_string(h3_latlng_to_cell(lat, lon, ${RES})) hexId, sum(n)::BIGINT AS count
  FROM bins GROUP BY ALL`);

// Check 1: open and excluded H3 counts each add up exactly to GBIF's own month facets.
const sums = await rows(`SELECT src, speciesKey, month, sum(count)::BIGINT n FROM hexed_src GROUP BY ALL`);
const sumOf = new Map(sums.map((x) => [`${x.src}-${x.speciesKey}-${x.month}`, Number(x.n)]));
for (const s of [...recs, { sciName: "Aves", speciesKey: 212, monthly: effort.monthly }]) {
  for (const [src, monthly] of [["open", s.monthly], ["excl", ex.get(s.speciesKey).monthly]]) monthly.forEach((v, i) => {
    const got = sumOf.get(`${src}-${s.speciesKey}-${i + 1}`) ?? 0;
    if (got !== v) fail(`${s.sciName} ${src} month ${i + 1}: H3 sum ${got} ≠ GBIF ${v}`);
  });
}
console.log(`check 1 ok: open and excluded H3 sums equal GBIF month facets for ${recs.length} species and all birds`);

// ---- subtract the excluded datasets (metadata licence CC BY-NC) cell by cell ----
// GBIF's map tiles place each bin at the centroid of the records it groups, so the same records can land in slightly
// different bins in two queries; the subtraction is therefore done per H3 cell, never below zero. Excluded records whose
// cell has no open count left (bins that moved across a cell edge, or records indexed between the two downloads) are
// reported as unmatched.
await con.run(`CREATE TABLE hexed AS
  WITH o AS (SELECT speciesKey, month, hexId, count FROM hexed_src WHERE src = 'open'),
       e AS (SELECT speciesKey, month, hexId, count FROM hexed_src WHERE src = 'excl')
  SELECT o.speciesKey, o.month, o.hexId, o.count - least(o.count, coalesce(e.count, 0)) AS count, least(o.count, coalesce(e.count, 0)) AS removed
  FROM o LEFT JOIN e USING (speciesKey, month, hexId)`);
// Excluded records left over in a cell (its open count was smaller) are taken from the nearest cells of the same species
// and month, up to two rings of H3 neighbours (about 300 km), because tile bins can drift across a cell edge.
const leftovers = await rows(`WITH o AS (SELECT * FROM hexed_src WHERE src = 'open'), e AS (SELECT * FROM hexed_src WHERE src = 'excl')
  SELECT e.speciesKey, e.month, e.hexId, e.count - least(e.count, coalesce(o.count, 0)) AS left FROM e LEFT JOIN o USING (speciesKey, month, hexId)
  WHERE e.count > coalesce(o.count, 0)`);
if (leftovers.length) {
  const disk = new Map((await rows(`SELECT hexId, list_transform(h3_grid_disk(h3_string_to_h3(hexId), 2), x -> h3_h3_to_string(x)) d
    FROM (SELECT DISTINCT hexId FROM hexed_src WHERE src = 'excl')`)).map((x) => [x.hexId, x.d]));
  const net = new Map((await rows(`SELECT speciesKey, month, hexId, count, removed FROM hexed`)).map((x) => [`${x.speciesKey}|${x.month}|${x.hexId}`, { count: Number(x.count), removed: Number(x.removed) }]));
  for (const l of leftovers) {
    let left = Number(l.left);
    for (const h of disk.get(l.hexId) ?? []) { // grid_disk lists the centre first, then ring 1, then ring 2
      const c = net.get(`${l.speciesKey}|${l.month}|${h}`);
      if (!c || !c.count) continue;
      const take = Math.min(left, c.count);
      c.count -= take; c.removed += take; left -= take;
      if (!left) break;
    }
  }
  writeFileSync(`${RAW}/hexed_net.csv`, ["speciesKey,month,hexId,count,removed", ...[...net].map(([k, v]) => `${k.replace(/\|/g, ",")},${v.count},${v.removed}`)].join("\n"));
  await con.run(`CREATE OR REPLACE TABLE hexed AS SELECT * FROM read_csv('${RAW}/hexed_net.csv', columns={'speciesKey':'BIGINT','month':'INT','hexId':'VARCHAR','count':'BIGINT','removed':'BIGINT'}, header=true)`);
}
const removedOf = new Map((await rows(`SELECT speciesKey, month, sum(removed)::BIGINT r FROM hexed GROUP BY ALL`)).map((x) => [`${x.speciesKey}-${x.month}`, Number(x.r)]));
const excludedTotals = {}, unmatched = {};
for (const s of [...recs, effort]) {
  const key = s.speciesKey ?? 212, name = s.sciName ?? "Aves", e = ex.get(key);
  const removed = s.monthly.map((_, i) => removedOf.get(`${key}-${i + 1}`) ?? 0);
  s.monthly = s.monthly.map((v, i) => v - removed[i]);
  const r = removed.reduce((a, b) => a + b, 0), eNoMonth = e.total - e.monthly.reduce((a, b) => a + b, 0);
  s.total -= r + eNoMonth;
  for (const g of Object.keys(s.regional)) s.regional[g] = s.regional[g].map((v, i) => Math.max(0, v - e.regional[g][i]));
  if (s.datasets) for (const d of EXCLUDED) delete s.datasets[d.key];
  excludedTotals[name] = r + eNoMonth;
  unmatched[name] = e.monthly.reduce((a, b) => a + b, 0) - r;
  if (s.monthly.some((v) => v < 0) || s.total < 0) fail(`${name}: negative count after exclusion`);
}
await con.run(`DELETE FROM hexed WHERE count = 0`);
await con.run(`CREATE TABLE fact_occ_monthly AS SELECT speciesKey, month, hexId, count FROM hexed WHERE speciesKey <> 212 ORDER BY speciesKey, month, hexId`);
await con.run(`CREATE TABLE fact_effort_monthly AS SELECT month, hexId, count FROM hexed WHERE speciesKey = 212 ORDER BY month, hexId`);

// Check 2: after the subtraction, every species and month still adds up exactly to its (reduced) monthly total.
const net = new Map((await rows(`SELECT speciesKey, month, sum(count)::BIGINT n FROM hexed GROUP BY ALL`)).map((x) => [`${x.speciesKey}-${x.month}`, Number(x.n)]));
for (const s of [...recs, effort]) s.monthly.forEach((v, i) => {
  const key = s.speciesKey ?? 212, got = net.get(`${key}-${i + 1}`) ?? 0;
  if (got !== v) fail(`${s.sciName ?? "Aves"} month ${i + 1}: net H3 sum ${got} ≠ ${v}`);
});
const sumObj = (o, skip) => Object.entries(o).filter(([k]) => k !== skip).reduce((a, [, v]) => a + v, 0);
console.log(`check 2 ok · excluded: ${sumObj(excludedTotals, "Aves")} species records and ${excludedTotals.Aves} bird records · unmatched: ${sumObj(unmatched, "Aves")} species, ${unmatched.Aves} birds`);

// ---- checks on the totals ----
for (const s of recs) {
  const sum = s.monthly.reduce((a, b) => a + b, 0);
  // The month facet leaves out records without a month; the total includes them.
  if (sum > s.total) fail(`${s.sciName}: months ${sum} > total ${s.total}`);
  s.noMonth = s.total - sum;
}

// ---- dim_species ----
const regionOf = (lon, lat) => (lon < -25 ? "americas" : lon >= 60 || (lat < -10 && lon >= 95) ? "asiapacific" : "afroeurasia");
const cellPos = new Map((await rows(`SELECT DISTINCT hexId, h3_cell_to_lat(h3_string_to_h3(hexId)) lat, h3_cell_to_lng(h3_string_to_h3(hexId)) lon FROM hexed`))
  .map((x) => [x.hexId, [Number(x.lon), Number(x.lat)]]));
const occ = await rows(`SELECT speciesKey, month, hexId, count FROM fact_occ_monthly`);
const byKey = new Map(recs.map((s) => [s.speciesKey, s]));
for (const s of recs) { s.region = { americas: 0, afroeurasia: 0, asiapacific: 0 }; s.latByMonth = Array.from({ length: 12 }, () => []); }
for (const o of occ) {
  const s = byKey.get(Number(o.speciesKey)), [lon, lat] = cellPos.get(o.hexId), n = Number(o.count);
  s.region[regionOf(lon, lat)] += n;
  s.latByMonth[Number(o.month) - 1].push([lat, n]);
}
const wmedian = (pairs) => {
  const tot = pairs.reduce((a, p) => a + p[1], 0);
  if (!tot) return null;
  const sorted = [...pairs].sort((a, b) => a[0] - b[0]);
  let acc = 0;
  for (const [v, n] of sorted) { acc += n; if (acc >= tot / 2) return v; }
  return sorted.at(-1)[0];
};
const MIN_MONTH = 50; // months with fewer records do not set the seasonal shift
const species = recs.map((s) => {
  const geo = s.monthly.reduce((a, b) => a + b, 0);
  const med = s.latByMonth.map((p, i) => (s.monthly[i] >= MIN_MONTH ? r(wmedian(p), 1) : null));
  const valid = med.filter((v) => v != null);
  const shiftDeg = valid.length >= 6 ? Math.max(...valid) - Math.min(...valid) : null;
  const regionPct = Object.fromEntries(Object.entries(s.region).map(([k, v]) => [k, r((100 * v) / geo, 1)]));
  const sa = s.regional.sonora.map((v, i) => v + s.regional.arizona[i]);
  const iucnYear = s.iucnSource?.match(/Red List of Threatened Species (\d{4})/)?.[1] ?? null;
  return {
    id: s.id, speciesKey: s.speciesKey, sciName: s.acceptedName, nameEn: s.nameEn, nameEs: s.nameEs, nameEnSource: s.nameEnSource, nameEsSource: s.nameEsSource,
    family: s.family, order: s.order, why: s.why,
    iucnStatus: s.iucn, iucnYear: iucnYear ? Number(iucnYear) : null, iucnSource: s.iucnSource, iucnTaxonId: s.iucnTaxonId,
    trend: null, // IUCN population trend needs an IUCN API token (pending)
    flywayIds: Object.entries(regionPct).filter(([, v]) => v >= 10).map(([k]) => k),
    migratoryType: shiftDeg == null ? "unknown" : med.some((v) => v != null && v > 0) && med.some((v) => v != null && v < 0) ? "trans-equatorial" : "within-hemisphere",
    total: s.total, noMonth: s.noMonth, monthly: s.monthly, sonora: s.regional.sonora, arizona: s.regional.arizona, sonAz: sa,
    regionPct, medLat: med, shiftDeg: r(shiftDeg, 1), shiftKm: shiftDeg == null ? null : Math.round(shiftDeg * 111.2),
    peakMonth: s.monthly.indexOf(Math.max(...s.monthly)) + 1,
    datasets: s.datasets,
  };
});
writeFileSync(`${RAW}/dim_species.json`, JSON.stringify(species.map(({ datasets, medLat, monthly, sonora, arizona, sonAz, regionPct, ...rest }) => ({ ...rest, flywayIds: rest.flywayIds.join(";") }))));
await con.run(`CREATE OR REPLACE TABLE dim_species AS SELECT * FROM read_json('${RAW}/dim_species.json')`);

// ---- dim_flyway: USFWS administrative flyways (simplified on the server; rounded to 0.1° here) ----
const fw = JSON.parse(readFileSync(`${RAW}/usfws_flyways.geojson`, "utf8"));
const ORDER = ["Pacific Flyway", "Central Flyway", "Mississippi Flyway", "Atlantic Flyway"];
const flyways = fw.features.sort((a, b) => ORDER.indexOf(a.properties.NAME) - ORDER.indexOf(b.properties.NAME)).map((f) => {
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
  const rings = polys.map((p) => p[0]).map((ring) => {
    const out = [];
    for (const [lon, lat] of ring) {
      const q = [r(lon, 1), r(lat, 1)];
      if (!out.length || out.at(-1)[0] !== q[0] || out.at(-1)[1] !== q[1]) out.push(q);
    }
    return out;
  }).filter((ring) => ring.length >= 4);
  return { id: f.properties.NAME.split(" ")[0].toLowerCase(), name: f.properties.NAME, rings };
});
writeFileSync(`${RAW}/dim_flyway.json`, JSON.stringify(flyways.map((f) => ({ flywayId: f.id, name: f.name, source: "USFWS", geojson: JSON.stringify({ type: "MultiPolygon", coordinates: f.rings.map((x) => [x]) }) }))));
await con.run(`CREATE TABLE dim_flyway AS SELECT * FROM read_json('${RAW}/dim_flyway.json')`);

// ---- flyway membership of H3 cells (point in polygon on the cell centre) ----
const inside = (lon, lat, ring) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const flywayOf = (lon, lat) => flyways.find((f) => f.rings.some((ring) => inside(lon, lat, ring)))?.id ?? null;

for (const t of ["dim_species", "fact_occ_monthly", "fact_effort_monthly", "dim_flyway"]) await con.run(`COPY ${t} TO '${RAW}/${t}.parquet' (FORMAT parquet)`);

// ---- browser bundle: aggregates only ----
const cells = [...new Set(occ.map((o) => o.hexId))].sort();
const cellIdx = new Map(cells.map((c, i) => [c, i]));
const boundary = new Map((await rows(`SELECT hexId, h3_cell_to_boundary_wkt(h3_string_to_h3(hexId)) w FROM (SELECT DISTINCT hexId FROM fact_occ_monthly)`))
  .map((x) => [x.hexId, x.w]));
// Each cell: vertices in tenths of a degree, [lon0, lat0, dlon1, dlat1, ...] (later vertices relative to the previous one).
const geom = cells.map((c) => {
  const pts = boundary.get(c).replace(/^POLYGON \(\(|\)\)$/g, "").split(", ").map((p) => p.split(" ").map(Number));
  const q = pts.slice(0, -1).map(([lon, lat]) => [Math.round(lon * 10), Math.round(lat * 10)]);
  return q.flatMap(([lon, lat], i) => (i ? [lon - q[i - 1][0], lat - q[i - 1][1]] : [lon, lat]));
});
/** [index, value, …] sorted by index → [index gap, value, …] (the decoder adds the gaps back). */
const delta = (a) => {
  const pairs = []; for (let i = 0; i < a.length; i += 2) pairs.push([a[i], a[i + 1]]);
  pairs.sort((x, y) => x[0] - y[0]);
  return pairs.flatMap(([k, v], i) => [i ? k - pairs[i - 1][0] : k, v]);
};
const cellFlyway = cells.map((c) => { const [lon, lat] = cellPos.get(c); return flywayOf(lon, lat); });
const occOut = Object.fromEntries(species.map((s) => [s.id, Array.from({ length: 12 }, () => [])]));
for (const o of occ) occOut[byKey.get(Number(o.speciesKey)).id][Number(o.month) - 1].push(cellIdx.get(o.hexId), Number(o.count));
// Effort (all bird records) only in cells where at least one selected species was recorded that month.
const effOut = Array.from({ length: 12 }, () => []);
const used = Array.from({ length: 12 }, () => new Set());
for (const o of occ) used[Number(o.month) - 1].add(o.hexId);
for (const e of await rows(`SELECT month, hexId, count FROM fact_effort_monthly`)) {
  if (used[Number(e.month) - 1].has(e.hexId)) effOut[Number(e.month) - 1].push(cellIdx.get(e.hexId), Number(e.count));
}
// Records per flyway (for the flyway bars): share of each species' records in each USFWS flyway.
const fwRecords = Object.fromEntries(species.map((s) => [s.id, Object.fromEntries(flyways.map((f) => [f.id, 0]))]));
for (const o of occ) { const f = cellFlyway[cellIdx.get(o.hexId)]; if (f) fwRecords[byKey.get(Number(o.speciesKey)).id][f] += Number(o.count); }

// All bird records per flyway (every cell with bird records, not only those with the 25 species).
const fwEffort = Object.fromEntries(flyways.map((f) => [f.id, 0]));
for (const e of await rows(`SELECT hexId, sum(count)::BIGINT n FROM fact_effort_monthly GROUP BY hexId`)) {
  const [lon, lat] = cellPos.get(e.hexId), f = flywayOf(lon, lat);
  if (f) fwEffort[f] += Number(e.n);
}

const dsTotals = {};
for (const s of species) for (const [k, n] of Object.entries(s.datasets)) dsTotals[k] = (dsTotals[k] ?? 0) + n;
const datasets = Object.entries(dsTotals).sort((a, b) => b[1] - a[1]).map(([key, n]) => ({ key, records: n, ...DATASETS[key] }));
const nc = datasets.filter((d) => /NC/.test(d.license ?? ""));
if (nc.length) fail(`non-commercial datasets slipped through: ${nc.map((d) => d.title).join(", ")}`);

const out = {
  capturedAt: META.capturedAt, filters: META.filters, squareDeg: META.squareDeg, res: RES,
  species: species.map(({ datasets: _d, ...s }) => s),
  effort: { total: effort.total, monthly: effort.monthly, sonora: effort.regional.sonora, arizona: effort.regional.arizona },
  cells: geom, cellFlyway: cellFlyway.map((f) => (f ? f[0] : "-")).join(""),
  occ: Object.fromEntries(Object.entries(occOut).map(([k, ms]) => [k, ms.map(delta)])), eff: effOut.map(delta), fwRecords, fwEffort,
  flyways: flyways.map((f) => ({ id: f.id, name: f.name, rings: f.rings.map((ring) => ring.flatMap(([a, b]) => [Math.round(a * 10), Math.round(b * 10)])) })),
  datasets, lit: LIT,
  excluded: { datasets: EXCLUDED.length, speciesRecords: sumObj(excludedTotals, "Aves"), birdRecords: excludedTotals.Aves, unmatched: sumObj(unmatched, "Aves"), unmatchedBirds: unmatched.Aves },
};
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/day-012.json`, JSON.stringify(out));
const kb = (JSON.stringify(out).length / 1024).toFixed(0);
console.log(`${species.length} species · ${cells.length} H3 cells · ${occ.length} species×month×cell rows · ${datasets.length} datasets · ${kb} KB`);
