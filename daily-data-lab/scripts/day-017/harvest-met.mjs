// Day 017: download every object record of The Met's Department of Musical Instruments from the Collection API, politely,
// into raw/day-017-instruments/met-api.jsonl (one JSON per line; resumable: ids already saved are skipped).
// The API asks for at most 80 requests per second, but bursts get blocked by its firewall (403 after ~86 fast requests on
// 2026-12-04), so this goes one request at a time, 1 per second by default, backs off on 429/5xx and STOPS on 403:
// wait a few hours and run it again; never route around the block.
//   node scripts/day-017/harvest-met.mjs [--rate 1] [--pd-only] [--limit N]
// Then: node scripts/day-017/load-duckdb.mjs   (raw/day-017-instruments/met.duckdb)
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { UA, rawDir } from "../lib/data.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
const rate = Math.min(2, Math.max(0.1, Number(opt("rate", 1)))); // requests per second, capped at 2
const limit = Number(opt("limit", Infinity));
const pdOnly = args.includes("--pd-only");

const RAW = rawDir("day-017-instruments");
const SRC = join(RAW, "instruments.json"); // written by build.mjs from the Open Access CSV
if (!existsSync(SRC)) { console.error("✗ run node scripts/day-017/build.mjs first (it writes raw/day-017-instruments/instruments.json)"); process.exit(1); }
const OUT = join(RAW, "met-api.jsonl");
const done = new Set(existsSync(OUT) ? readFileSync(OUT, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).objectID) : []);
const ids = JSON.parse(readFileSync(SRC, "utf8")).filter((r) => !pdOnly || r.pd === "True").map((r) => Number(r.id)).filter((id) => !done.has(id)).slice(0, limit);
console.log(`${done.size} saved, ${ids.length} to fetch at ${rate}/s (≈ ${Math.ceil(ids.length / rate / 60)} min)`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const API = "https://collectionapi.metmuseum.org/public/collection/v1/objects/";
let ok = 0, missing = 0;
for (const [i, id] of ids.entries()) {
  const t0 = Date.now();
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(API + id, { headers: { "User-Agent": UA } }).catch(() => null);
    if (res?.ok) { appendFileSync(OUT, JSON.stringify(await res.json()) + "\n"); ok++; break; }
    if (res?.status === 404) { appendFileSync(OUT, JSON.stringify({ objectID: id, missing: true }) + "\n"); missing++; break; }
    if (res?.status === 403) {
      console.error(`✗ 403 from The Met at object ${id} after ${ok} records: its firewall is blocking this IP. Stop here, wait a few hours and run again (it resumes).`);
      process.exit(2);
    }
    if (attempt >= 4) { console.error(`✗ object ${id}: giving up after ${attempt + 1} tries (${res?.status ?? "network error"}); run again later`); process.exit(3); }
    await sleep(2000 * 2 ** attempt); // 429, 5xx or network error: back off
  }
  if ((i + 1) % 100 === 0) console.log(`${i + 1}/${ids.length} · ${ok} saved · ${missing} not found`);
  await sleep(Math.max(0, 1000 / rate - (Date.now() - t0)));
}
console.log(`✓ done: ${ok} saved, ${missing} not found → ${OUT.replace(RAW, "raw/day-017-instruments")}`);
