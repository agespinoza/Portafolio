// Day 001 · CBP historical averages for every crossing with history (crossings.json), all twelve months, saved as one
// small static file per crossing: public/data/border/<id>.json → lab/data/border/<id>.json. The page loads these
// instantly instead of waiting on CBP's historical endpoint (≈ 10–15 s per request); live and "today" data still come
// from the API. Rows: [weekday 0–6, hour 0–23, car, SENTRI/NEXUS, Ready Lane, pedestrian] in minutes, 0 = no data.
// Run from daily-data-lab/: node scripts/day-001/history.mjs [--force]   (resumable: existing files are kept)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, fetchRetry } from "../lib/data.mjs";

const API = "https://bwt.cbp.gov/api";
const OUT = join(LAB, "public/data/border");
mkdirSync(OUT, { recursive: true });
const force = process.argv.includes("--force");
const { crossings } = JSON.parse(readFileSync(join(LAB, "src/days/day-001-border/crossings.json"), "utf8"));
const todo = crossings.filter((c) => c.id && (force || !existsSync(join(OUT, `${c.id}.json`))));
const capturedAt = new Date().toISOString().slice(0, 10);

async function month(id, m) {
  const json = await (await fetchRetry(`${API}/historicalwaittimes/${id}/POV/GEN/${m}/7`, { retries: 5 })).json();
  return (json.wait_times || []).map((r) => [Number(r.bwt_day), Number(r.time_slot), Number(r.pv_time_avg) || 0, Number(r.xpv_time_avg) || 0,
    Number(r.pv_ready_lanes_time_avg) || 0, Number(r.ped_time_avg) || 0]).filter((r) => r[2] || r[3] || r[4] || r[5]);
}
async function crossing(c) {
  const months = {};
  for (let m = 1; m <= 12; m++) months[m] = await month(c.id, m);
  writeFileSync(join(OUT, `${c.id}.json`), JSON.stringify({ id: c.id, capturedAt, months }));
  console.log(`✓ ${c.id} ${c.name}${c.crossing ? ` · ${c.crossing}` : ""} · ${Object.values(months).reduce((a, r) => a + r.length, 0)} slots`);
}
// Six crossings at a time.
const queue = [...todo];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) { const c = queue.shift(); try { await crossing(c); } catch (e) { console.error(`✗ ${c.id}: ${e.message}`); } } }));
console.log(`done · ${todo.length} crossing(s) fetched`);
