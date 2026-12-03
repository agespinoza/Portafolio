// Day 016 preview images (night and light, 792 × 346) from the day's JSON. Run with: npm run day -- 16
// Three KPIs on the left and the 2° meteorite cells as a plate carrée dot map on the right (teal = Antarctica,
// copper = hot deserts, grey = elsewhere). Helpers: scripts/lib/preview.mjs.
import { readFileSync } from "node:fs";
import { THEMES, fmt, frame, kpi, text, writePreviews } from "../lib/preview.mjs";

const S = JSON.parse(readFileSync(new URL("../../data/day-016-meteorites/day-016.json", import.meta.url), "utf8"));
const set = Object.fromEntries(S.settings.map((s) => [s.key, s.falls + s.finds]));
const pAta = Math.round((100 * set.antarctica) / S.meta.valid), pDes = Math.round((100 * set.desert) / S.meta.valid);
const perYear = (S.meta.fallsRecent / 60).toFixed(1);
const KEYS = ["antarctica", "desert", "elsewhere", "unknown"];

const MX = 300, MY = 104, MW = 464, MH = 232;
const dots = (theme) => {
  const T = THEMES[theme], color = { antarctica: T.teal, desert: T.copper, elsewhere: T.ink2, unknown: T.ink3 };
  const max = Math.max(...S.cells.map((c) => c[2] + c[3]));
  const sea = `<rect x="${MX}" y="${MY}" width="${MW}" height="${MH}" rx="6" fill="${T.grid}" opacity="0.35"/>`;
  return sea + S.cells.map(([lon, lat, f, d, s]) => {
    const x = MX + ((lon + 180) / 360) * MW, y = MY + ((90 - lat) / 180) * MH, r = 0.9 + 5 * Math.sqrt((f + d) / max);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color[KEYS[s]]}" opacity="0.8"/>`;
  }).join("");
};

writePreviews(16, (theme) => frame(theme, {
  day: 16, sources: "NASA · METEORITICAL SOCIETY", title: `${pAta}% of known meteorites were found on Antarctic ice`,
  subtitle: `${fmt(S.meta.valid)} meteorites · ${fmt(S.meta.falls)} seen falling · catalogue to ${S.meta.lastYear}`,
}, kpi(theme, 28, 150, `${pAta}%`, "found in Antarctica", { color: "teal" })
  + kpi(theme, 28, 220, `${pDes}%`, "found in hot deserts", { color: "copper" })
  + kpi(theme, 28, 290, perYear, "witnessed falls a year, 1950–2009")
  + dots(theme)
  + text(theme, MX + MW, MY + MH + 6, "2° cells · size = meteorites", { size: 8.5, anchor: "end", font: "mono", color: "ink3" })));
