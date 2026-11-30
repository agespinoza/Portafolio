// Day 013 · builds data/day-013-scripts/day-013.json with DuckDB from the CSV tables written by parse.py:
//   Unicode Character Database 18.0 (Scripts.txt, DerivedAge.txt, PropertyValueAliases.txt), UAX #31 revision 45,
//   CLDR 49 (territoryInfo, likelySubtags, scriptMetadata), the ISO 15924 registry, and Wikidata (CC0).
// Run from daily-data-lab/:  npm run data:scripts   (raw files: npm run fetch:scripts)
// Stops unless the encoded characters add up to the total in the Unicode 18.0 release notes (172,808), and the number
// of scripts equals the Unicode 17.0 count plus the scripts the 18.0 notes say were added.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { DuckDBInstance } from "@duckdb/node-api";

const CSV = "raw/day-013-scripts/csv";
const OUT = "data/day-013-scripts";
const db = await DuckDBInstance.create(":memory:");
const con = await db.connect();
const rows = async (q) => (await con.runAndReadAll(q)).getRowObjectsJson();
const fail = (msg) => { throw new Error(msg); };
const n = (v) => (v == null ? null : Number(v));
const notes = JSON.parse(readFileSync(`${CSV}/release_notes.json`, "utf8"));
const HIGHLIGHT = ["Xsux", "Egyp", "Hani", "Arab", "Latn", "Brai"];

for (const t of ["script_ranges", "age_ranges", "sc_alias", "versions", "iso15924", "script_meta", "territories",
  "language_populations", "territory_region", "wikidata", "uax31"]) {
  await con.run(`CREATE TABLE ${t} AS SELECT * FROM read_csv('${CSV}/${t}.csv', header = true, all_varchar = true)`);
}

// ---- one row per assigned character (controls, gc = Cc, are left out as in Unicode's own counts) ----
await con.run(`
  CREATE TABLE cp AS
  WITH s AS (SELECT CAST(lo AS INT) lo, CAST(hi AS INT) hi, script FROM script_ranges WHERE gc <> 'Cc'),
       a AS (SELECT CAST(lo AS INT) lo, CAST(hi AS INT) hi, age FROM age_ranges)
  SELECT g.cp, s.script, a.age,
         CAST(split_part(a.age, '.', 1) AS INT) * 100 + CAST(split_part(a.age, '.', 2) AS INT) AS ageKey
  FROM s, LATERAL (SELECT unnest(range(s.lo, s.hi + 1)) AS cp) g
  JOIN a ON g.cp BETWEEN a.lo AND a.hi`);
const [tot] = await rows(`SELECT count(*) n, count(DISTINCT script) FILTER (WHERE script NOT IN ('Common', 'Inherited')) s FROM cp`);
const expectChars = notes["18"].total, expectScripts = null;
if (n(tot.n) !== expectChars) fail(`encoded characters ${tot.n} ≠ ${expectChars} (Unicode 18.0 release notes)`);
const [s17] = await rows(`SELECT count(DISTINCT script) FILTER (WHERE script NOT IN ('Common', 'Inherited') AND ageKey <= 1700) s FROM cp`);
if (n(tot.s) !== n(s17.s) + notes["18"].newScripts) fail(`scripts ${tot.s} ≠ ${s17.s} (≤ 17.0) + ${notes["18"].newScripts} new in 18.0`);
const [c17] = await rows(`SELECT count(*) n FROM cp WHERE ageKey <= 1700`);
if (n(c17.n) !== notes["17"].total) fail(`characters up to 17.0: ${c17.n} ≠ ${notes["17"].total} (Unicode 17.0 release notes)`);
console.log(`check: ${tot.n} characters (release notes: ${expectChars}); ${tot.s} scripts = ${s17.s} in 17.0 + ${notes["18"].newScripts}; ${c17.n} characters up to 17.0 (notes: ${notes["17"].total})`, expectScripts ?? "");

// ---- CLDR: estimated readers and writers per script ----
// users = territory population × populationPercent × the share who write: the language's writingPercent, else its own
// literacyPercent, else the territory's literacyPercent (an assumption of this page; LDML gives no default). The ISO 15924 combinations are split into Unicode scripts: Hans, Hant and
// Hanb → Han; Jpan → Han, Hiragana and Katakana; Kore → Hangul and Han. "primary" keeps one script per person-language
// (Jpan → Han, Kore → Hangul) so shares add up to 100%.
await con.run(`
  CREATE TABLE lp AS
  SELECT l.territory, l.lang, l.script AS iso, l.scriptFrom, l.officialStatus, l.writingPercent AS wp, l.literacyPercent AS lpl,
         CAST(t.population AS DOUBLE) * CAST(l.populationPercent AS DOUBLE) / 100 AS speakers,
         COALESCE(CAST(l.writingPercent AS DOUBLE), CAST(l.literacyPercent AS DOUBLE), CAST(t.literacyPercent AS DOUBLE)) AS writePct,
         CAST(t.population AS DOUBLE) * CAST(l.populationPercent AS DOUBLE) / 100
           * COALESCE(CAST(l.writingPercent AS DOUBLE), CAST(l.literacyPercent AS DOUBLE), CAST(t.literacyPercent AS DOUBLE), 100) / 100 AS users
  FROM language_populations l JOIN territories t USING (territory)`);
await con.run(`
  CREATE TABLE iso_map AS SELECT * FROM (VALUES
    ('Hans', 'Hani', true), ('Hant', 'Hani', true), ('Hanb', 'Hani', true), ('Hanb', 'Bopo', false),
    ('Jpan', 'Hani', true), ('Jpan', 'Hira', false), ('Jpan', 'Kana', false),
    ('Kore', 'Hang', true), ('Kore', 'Hani', false)) t(iso, code, isPrimary)`);
await con.run(`
  CREATE TABLE lp_sc AS
  SELECT lp.*, COALESCE(m.code, lp.iso) AS code, COALESCE(m.isPrimary, true) AS isPrimary
  FROM lp LEFT JOIN iso_map m ON m.iso = lp.iso WHERE lp.iso IS NOT NULL`);
const [lpq] = await rows(`SELECT count(*) n, count(*) FILTER (WHERE iso IS NULL) noScript,
  count(*) FILTER (WHERE writePct IS NULL) noLit, count(*) FILTER (WHERE wp IS NULL AND lpl IS NOT NULL) lpLit, sum(users) FILTER (WHERE iso IS NULL) lostUsers FROM lp`);

// ---- scripts: encoded (UCD) + unencoded natural scripts from ISO 15924 / Wikidata ----
await con.run(`
  CREATE TABLE enc AS
  SELECT a.code, replace(cp.script, '_', ' ') AS name, count(*) AS charCount,
         min(cp.ageKey) AS firstKey, arg_min(cp.age, cp.ageKey) AS unicodeVersion
  FROM cp JOIN sc_alias a ON a.long = cp.script
  WHERE cp.script NOT IN ('Common', 'Inherited')
  GROUP BY ALL`);
await con.run(`
  CREATE TABLE sc AS
  WITH u AS (
    SELECT code, sum(users) FILTER (WHERE isPrimary) AS usersPrimary, sum(users) AS users,
           count(DISTINCT lang) AS langs, count(DISTINCT territory) AS territories
    FROM lp_sc GROUP BY code),
  base AS (
    SELECT e.code, e.name, e.charCount, e.unicodeVersion, e.firstKey, true AS encoded FROM enc e
    UNION ALL
    SELECT i.code, i.name, 0, NULL, NULL, false FROM iso15924 i JOIN wikidata w USING (code)
    WHERE COALESCE(i.pva, '') = '' AND i.code NOT IN (SELECT code FROM enc)
      AND i.code NOT SIMILAR TO '(Q|Z).*' AND i.name NOT SIMILAR TO '.*(variant|alias).*'
      AND w.constructed = '0')
  SELECT b.*, CAST(v.year AS INT) AS unicodeYear,
         w.type, w.typeSource, w.label AS wdLabel, w.qids, TRY_CAST(w.originYear AS INT) AS originYear, w.originPrecision,
         TRY_CAST(w.endYear AS INT) AS endYear, w.undeciphered = '1' AS undeciphered, w.constructed = '1' AS constructed,
         x.usage AS uax31, m.sampleHex, m.rtl = 'YES' AS rtl, TRY_CAST(m.webRank AS INT) AS webRank,
         COALESCE(NULLIF(m.originTerritory, 'ZZ'), NULLIF(w.originIso2, '')) AS originTerritory,
         r.region,
         CASE WHEN x.usage IN ('recommended', 'limited') THEN 'living'
              WHEN x.usage = 'excluded' THEN 'historic'
              WHEN NOT b.encoded AND (w.endYear <> '' OR w.undeciphered = '1') THEN 'historic'
              ELSE 'unrated' END AS status,
         u.users, u.usersPrimary, u.langs, u.territories
  FROM base b
  LEFT JOIN versions v ON v.version = b.unicodeVersion
  LEFT JOIN wikidata w ON w.code = b.code
  LEFT JOIN uax31 x ON x.code = b.code
  LEFT JOIN script_meta m ON m.code = b.code
  LEFT JOIN territory_region r ON r.territory = COALESCE(NULLIF(m.originTerritory, 'ZZ'), NULLIF(w.originIso2, ''))
  LEFT JOIN u ON u.code = b.code`);

const scripts = (await rows(`SELECT * FROM sc ORDER BY encoded DESC, charCount DESC, name`)).map((r) => ({
  code: r.code, name: r.encoded ? r.name : r.name.replace(/ \(.*\)$/, ""), // ISO 15924 names carry glosses in brackets
  type: r.type ?? "unclassified", typeSource: r.typeSource || null,
  status: r.status, uax31: r.uax31 ?? null, encoded: r.encoded,
  originYear: n(r.originYear), originPrecision: r.originPrecision || null, endYear: n(r.endYear),
  region: r.region ?? null, originTerritory: r.originTerritory ?? null,
  charCount: n(r.charCount), unicodeVersion: r.unicodeVersion ?? null, unicodeYear: n(r.unicodeYear),
  users: r.users == null ? null : Math.round(n(r.users)), usersPrimary: r.usersPrimary == null ? null : Math.round(n(r.usersPrimary)),
  langs: n(r.langs), territories: n(r.territories),
  sample: r.sampleHex ?? null, rtl: !!r.rtl, webRank: n(r.webRank), undeciphered: !!r.undeciphered, qid: r.qids?.split(" ")[0] ?? null,
}));
const enc = scripts.filter((s) => s.encoded);
const missing = (k) => enc.filter((s) => s[k] == null).map((s) => s.code);
console.log("encoded without region:", missing("region").join(" ") || "none", "· without origin year:", missing("originYear").length, "· unclassified:", enc.filter((s) => s.type === "unclassified").map((s) => s.code).join(" ") || "none");

// ---- aggregates ----
const [cm] = await rows(`SELECT count(*) FILTER (WHERE script = 'Common') common, count(*) FILTER (WHERE script = 'Inherited') inherited FROM cp`);
const [usersAll] = await rows(`SELECT sum(users) FILTER (WHERE isPrimary) p FROM lp_sc`);
const totalPrimary = n(usersAll.p);
const share = (codes) => enc.filter((s) => codes.includes(s.code)).reduce((a, s) => a + (s.usersPrimary ?? 0), 0) / totalPrimary;
const byVersion = await rows(`
  SELECT e.unicodeVersion AS version, any_value(CAST(v.year AS INT)) AS year, e.firstKey AS k, count(*) AS added, list(e.code ORDER BY e.code) AS codes
  FROM enc e LEFT JOIN versions v ON v.version = e.unicodeVersion GROUP BY e.unicodeVersion, e.firstKey ORDER BY e.firstKey`);
const charsByVersion = await rows(`SELECT age AS version, ageKey AS k, count(*) AS chars FROM cp GROUP BY ALL ORDER BY k`);
let cum = 0, cumC = 0;
const cByV = new Map(charsByVersion.map((r) => [r.version, n(r.chars)]));
const allVersions = charsByVersion.map((r) => r.version);
const versionYear = Object.fromEntries((await rows(`SELECT version, CAST(year AS INT) y FROM versions`)).map((r) => [r.version, n(r.y)]));
const byUnicodeVersion = allVersions.map((v) => {
  const row = byVersion.find((r) => r.version === v);
  cum += row ? n(row.added) : 0; cumC += cByV.get(v) ?? 0;
  return { version: v, year: versionYear[v] ?? null, added: row ? n(row.added) : 0, codes: row ? row.codes : [], cumulative: cum, chars: cByV.get(v) ?? 0, cumulativeChars: cumC };
});
const count = (list, key, order) => order.map((k) => ({ key: k, n: list.filter((s) => s[key] === k).length })).filter((x) => x.n);
const TYPES = ["alphabet", "abjad", "abugida", "syllabary", "logographic", "featural", "undeciphered", "unclassified"];
const REGIONS = ["Europe", "Western Asia", "Central Asia", "South Asia", "East Asia", "Southeast Asia", "Africa", "Americas", "Oceania"];
const living = enc.filter((s) => s.status === "living"), historic = scripts.filter((s) => s.status === "historic");
const oldest = [...scripts].filter((s) => s.originYear != null).sort((a, b) => a.originYear - b.originYear)[0];

const snapshot = {
  capturedAt: new Date().toISOString().slice(0, 10),
  versions: { unicode: "18.0.0", unicodeDate: "2026-09-16", cldr: "49", uax31Revision: 45, ucdDate: "2026-06-29" },
  checks: {
    chars: n(tot.n), charsReleaseNotes: expectChars, scripts: n(tot.s), scripts17: n(s17.s), newIn18: notes["18"].newScripts,
    chars17: n(c17.n), chars17ReleaseNotes: notes["17"].total, added18: notes["18"].added,
    common: n(cm.common), inherited: n(cm.inherited), controls: 65,
    cldrRows: n(lpq.n), cldrNoScript: n(lpq.noScript), cldrNoLiteracy: n(lpq.noLit), cldrLangLiteracy: n(lpq.lpLit), cldrLostUsers: Math.round(n(lpq.lostUsers) ?? 0),
    unencoded: scripts.length - enc.length,
  },
  kpis: {
    unicodeScripts: enc.length, encodedChars: n(tot.n),
    pctLatinHanArabicUsers: Math.round(1000 * share(["Latn", "Hani", "Arab"])) / 10,
    historicScripts: historic.length, historicEncoded: historic.filter((s) => s.encoded).length,
    oldestScriptYear: oldest.originYear, oldestScript: oldest.code,
    usersTotal: Math.round(totalPrimary), living: living.length,
  },
  scripts,
  byType: count(enc, "type", TYPES),
  byTypeAll: count(scripts, "type", TYPES),
  byStatus: count(enc, "status", ["living", "historic", "unrated"]),
  byStatusAll: count(scripts, "status", ["living", "historic", "unrated"]),
  byRegion: count(enc, "region", REGIONS),
  byUnicodeVersion,
  usersTop20: [...enc].filter((s) => s.users).sort((a, b) => b.users - a.users).slice(0, 20).map((s) => s.code),
  charsTop20: [...enc].sort((a, b) => b.charCount - a.charCount).slice(0, 20).map((s) => s.code),
  timeline: scripts.filter((s) => s.originYear != null).map((s) => ({ code: s.code, originYear: s.originYear, unicodeYear: s.unicodeYear }))
    .sort((a, b) => a.originYear - b.originYear),
  highlight: HIGHLIGHT,
  cldrTop: (await rows(`SELECT lang, iso, round(sum(users)) u FROM lp GROUP BY ALL ORDER BY u DESC LIMIT 15`)).map((r) => [r.lang, r.iso, n(r.u)]),
};
for (const h of HIGHLIGHT) if (!enc.find((s) => s.code === h)) fail(`highlight ${h} missing`);
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/day-013.json`, JSON.stringify(snapshot));
console.log(`wrote ${OUT}/day-013.json: ${scripts.length} scripts (${enc.length} encoded), ${(JSON.stringify(snapshot).length / 1024).toFixed(0)} KB`);
console.log("kpis", snapshot.kpis);
console.log("byType", snapshot.byType, "byStatus", snapshot.byStatus, "byRegion", snapshot.byRegion);
console.log("users top", snapshot.usersTop20.map((c) => `${c} ${Math.round(scripts.find((s) => s.code === c).users / 1e6)}M`).join(", "));
