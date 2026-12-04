// Day 017 preview images (night and light, 792 × 346) from the day's JSON. Run with: npm run day -- 17
// Three KPIs on the left; on the right, the share of catalogue entries naming bamboo, clay and skin in each region.
// Helpers: scripts/lib/preview.mjs.
import { readFileSync } from "node:fs";
import { THEMES, fmt, frame, kpi, text, writePreviews } from "../lib/preview.mjs";

const S = JSON.parse(readFileSync(new URL("../../data/day-017-instruments/day-017.json", import.meta.url), "utf8"));
const N = S.meta.instruments, W = new Set(["Europe & Central Asia", "North America"]);
const sum = (rs, k) => rs.reduce((a, r) => a + r[k], 0);
const west = S.regions.filter((r) => W.has(r.key)), rest = S.regions.filter((r) => !W.has(r.key));
const pW = Math.round((100 * sum(west, "named")) / sum(west, "n")), pR = Math.round((100 * sum(rest, "named")) / sum(rest, "n"));
const pC = Math.round((100 * S.meta.crosby) / N);
const SHORT = { "East Asia & Pacific": "East Asia & Pacific", "Europe & Central Asia": "Europe & C. Asia", "Latin America & Caribbean": "Latin America", "Middle East, North Africa, Afghanistan & Pakistan": "Middle East & N. Africa", "North America": "North America", "South Asia": "South Asia", "Sub-Saharan Africa": "Sub-Saharan Africa" };
const MATS = [["bamboo", "teal", "bamboo"], ["earth", "copper", "clay"], ["skin", "ink2", "skin"]];

const X = 420, Y = 112, RH = 30, BW = 84, GAP = 34;
const grid = (theme) => {
  const T = THEMES[theme];
  let s = MATS.map(([, c, l], j) => text(theme, X + j * (BW + GAP), Y - 8, l, { size: 9, font: "mono", color: c })).join("");
  S.regions.forEach((r, i) => {
    const y = Y + i * RH;
    s += text(theme, X - 10, y + 13, SHORT[r.key], { size: 10, anchor: "end" });
    MATS.forEach(([m, c], j) => {
      const p = (100 * r.mats[m]) / r.withMedium, x = X + j * (BW + GAP);
      s += `<rect x="${x}" y="${y + 3}" width="${BW}" height="14" rx="3" fill="${T.grid}" opacity="0.5"/>`;
      s += `<rect x="${x}" y="${y + 3}" width="${((BW * p) / 60).toFixed(1)}" height="14" rx="3" fill="${T[c]}"/>`;
      s += text(theme, x + BW + 30, y + 14, `${Math.round(p)}%`, { size: 8.5, font: "mono", color: "ink3", anchor: "end" });
    });
  });
  return s;
};

writePreviews(17, (theme) => frame(theme, {
  day: 17, sources: "THE MET OPEN ACCESS · CC0", title: `Instruments are made of what grows nearby`,
  subtitle: `${fmt(N)} instruments · ${S.meta.countries} countries · ${pC}% from one 1889 gift · data of ${S.capturedAt}`,
}, kpi(theme, 28, 150, fmt(N), "instruments in The Met's collection", { color: "teal" })
  + kpi(theme, 28, 220, `${pC}%`, "from the Crosby Brown gift, 1889", { color: "copper" })
  + kpi(theme, 28, 290, `${pW}% · ${pR}%`, "maker named: West · rest of the world")
  + grid(theme)));
