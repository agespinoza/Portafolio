// Day 017: load the Met data into one DuckDB database, raw/day-017-instruments/met.duckdb (not versioned):
//   csv_objects  every object of the Department of Musical Instruments from the Open Access CSV (all columns)
//   api_objects  every record downloaded by harvest-met.mjs from the Collection API (images, constituents, measurements…)
//   instruments  a view joining both by object id, with the image URLs the CSV lacks
// Run after harvest-met.mjs:  node scripts/day-017/load-duckdb.mjs   then e.g.  duckdb raw/day-017-instruments/met.duckdb
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { check, rawDir } from "../lib/data.mjs";

const RAW = rawDir("day-017-instruments");
const CSV = join(RAW, "MetObjects.csv"), JSONL = join(RAW, "met-api.jsonl"), DB = join(RAW, "met.duckdb");
check(existsSync(CSV), "MetObjects.csv missing: run node scripts/day-017/build.mjs first");
check(existsSync(JSONL), "met-api.jsonl missing: run node scripts/day-017/harvest-met.mjs first");
rmSync(DB, { force: true });
const sql = `
CREATE TABLE csv_objects AS
  SELECT * FROM read_csv('${CSV}', all_varchar = true, strict_mode = false, ignore_errors = true) WHERE Department = 'Musical Instruments';
CREATE TABLE api_objects AS
  SELECT * FROM read_json('${JSONL}', format = 'newline_delimited', union_by_name = true, sample_size = -1) WHERE title IS NOT NULL; -- rows written for a 404 carry only objectID and missing
CREATE VIEW instruments AS
  SELECT c.*, a.primaryImage, a.primaryImageSmall, a.additionalImages, a.measurements, a.constituents, a.objectWikidata_URL AS wikidata
  FROM csv_objects c LEFT JOIN api_objects a ON a.objectID = CAST(c."Object ID" AS INTEGER);
SELECT (SELECT count(*) FROM csv_objects) AS csv_rows, (SELECT count(*) FROM api_objects) AS api_rows,
       (SELECT count(*) FROM instruments WHERE primaryImageSmall <> '') AS with_image;`;
console.log(execFileSync("duckdb", ["-no-agent", DB, "-c", sql], { encoding: "utf8" }));
console.log(`✓ ${DB.replace(RAW, "raw/day-017-instruments")}`);
