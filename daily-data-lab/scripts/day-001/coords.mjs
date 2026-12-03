// Day 001 · adds port coordinates to crossings.json from the U.S. Bureau of Transportation Statistics "Border Crossing
// Entry Data" (data.bts.gov, keg4-3bc2; U.S. public domain). BTS port codes are the first four digits of CBP's port
// numbers; a few CBP numbers differ and are mapped by hand below. Run after crossings.mjs:
//   node scripts/day-001/coords.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, getJSON } from "../lib/data.mjs";

const FILE = join(LAB, "src/days/day-001-border/crossings.json");
const URL_BTS = "https://data.bts.gov/resource/keg4-3bc2.json?$select=port_code,port_name,latitude,longitude&$group=port_code,port_name,latitude,longitude&$limit=1000";
/** CBP port prefixes that BTS lists under another code. */
const ALIAS = { L019: "0109", "5355": "2301", "2024": "2402", "3800": "3801" };

/** Ports BTS does not list: the town's location (approximate; Fort Hancock, Texas: 31°17′55″N 105°50′42″W). */
const MANUAL = { L24501: [31.2986, -105.845] };

const bts = new Map((await getJSON(URL_BTS)).filter((p) => p.latitude && p.longitude).map((p) => [p.port_code, p]));
const data = JSON.parse(readFileSync(FILE, "utf8"));
let n = 0;
for (const c of data.crossings) {
  const code = c.port.toUpperCase().slice(0, 4);
  const p = bts.get(ALIAS[code] ?? code);
  c.portCode = p ? p.port_code : null;
  c.lat = p ? Math.round(Number(p.latitude) * 1e4) / 1e4 : null;
  c.lon = p ? Math.round(Number(p.longitude) * 1e4) / 1e4 : null;
  const m = !p && MANUAL[c.port.toUpperCase()];
  if (m) { c.lat = m[0]; c.lon = m[1]; c.approx = true; }
  if (p || m) n++;
}
data.coordsSource = "BTS Border Crossing Entry Data (data.bts.gov/keg4-3bc2)";
writeFileSync(FILE, JSON.stringify(data, null, 1) + "\n");
const missing = data.crossings.filter((c) => c.id && c.lat == null);
console.log(`✓ coordinates for ${n} of ${data.crossings.length} crossings${missing.length ? ` · missing with history: ${missing.map((c) => c.name).join(", ")}` : " · every crossing with history has a location"}`);
