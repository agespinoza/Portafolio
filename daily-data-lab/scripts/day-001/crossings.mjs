// Day 001 · every land crossing into the United States in CBP Border Wait Times (85 on the Mexican and Canadian
// borders), with the CBP id used by the history and daily-graph endpoints, the US state and the local time zone.
// The id is a two-digit CBP field-office prefix plus the port number; the prefix is not published, so it is found by
// asking the historical endpoint (the last prefix that worked for the same district is tried first).
// Run from daily-data-lab/:  node scripts/day-001/crossings.mjs   → src/days/day-001-border/crossings.json
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, fetchRetry } from "../lib/data.mjs";

const API = "https://bwt.cbp.gov/api";
/** US state by port district (first digits of the port number); New Mexico ports are listed by number. */
const STATE = (port) => {
  if (["240601", "240801"].includes(port)) return "NM";
  const d = port.toUpperCase().replace(/^L/, "").slice(0, 2);
  return { "01": "ME", "02": "VT", "07": "NY", "09": "NY", "30": "WA", "33": "MT", "34": "ND", "36": "MN", "38": "MI",
    "20": "TX", "23": "TX", "53": "TX", "24": "TX", "25": "CA", "26": "AZ" }[d] ?? null;
};
const TZ = (state, port) => {
  if (state === "TX" && /^(24|20|l24)/i.test(port)) return "America/Denver"; // El Paso area keeps Mountain Time
  return { ME: "America/New_York", VT: "America/New_York", NY: "America/New_York", MI: "America/Detroit", MN: "America/Chicago",
    ND: "America/Chicago", MT: "America/Denver", WA: "America/Los_Angeles", CA: "America/Los_Angeles", AZ: "America/Phoenix",
    NM: "America/Denver", TX: "America/Chicago" }[state];
};
const clean = (s) => (s ?? "").trim().replace(/\s+/g, " ");
const title = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : s);

const ports = await (await fetchRetry(`${API}/bwtnew`)).json();
const month = new Date().getMonth() + 1;
const seen = new Map(); // district → prefix that worked
const out = [];
for (const p of ports) {
  const port = p.port_number, district = port.slice(0, 2);
  const order = [...new Set([seen.get(district), "09", "04", "02", "07", "01", "03", "05", "06", "08", ...Array.from({ length: 12 }, (_, i) => String(i + 10))].filter(Boolean))];
  let id = null;
  for (const pre of order) {
    const json = await (await fetchRetry(`${API}/historicalwaittimes/${pre}${port}/POV/GEN/${month}/7`)).json().catch(() => ({}));
    if (json.wait_times?.length) { id = pre + port; seen.set(district, pre); break; }
  }
  const state = STATE(port);
  out.push({
    id, port, border: /mexic/i.test(p.border) ? "mexico" : "canada", state, tz: TZ(state, port),
    name: clean(title(clean(p.port_name))), crossing: clean(title(clean(p.crossing_name))) || null, hours: clean(p.hours) || null,
  });
  process.stdout.write(id ? "." : "·");
}
out.sort((a, b) => a.border.localeCompare(b.border) || a.state.localeCompare(b.state) || a.name.localeCompare(b.name) || (a.crossing ?? "").localeCompare(b.crossing ?? ""));
const file = join(LAB, "src/days/day-001-border/crossings.json");
writeFileSync(file, JSON.stringify({ capturedAt: new Date().toISOString().slice(0, 10), crossings: out }, null, 1) + "\n");
console.log(`\n✓ ${out.length} crossings (${out.filter((c) => c.id).length} with history) → ${file.replace(LAB + "/", "")}`);
const missing = out.filter((c) => !c.state || !c.tz);
if (missing.length) { console.error("✗ no state/time zone:", missing.map((c) => c.port).join(", ")); process.exit(1); }
