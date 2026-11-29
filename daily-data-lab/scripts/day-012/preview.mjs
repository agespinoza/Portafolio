// Day 012 · writes the portfolio preview images (night and light, 792 × 346) from the bundled JSON.
// Left: H3 cells with Arctic tern records in June (copper) and December (teal), equirectangular (plate carrée) so that
// the high latitudes where terns are recorded stay readable at this size.
// Right: median latitude of the month's GBIF records for the Arctic tern, Swainson's hawk and the barn swallow.
// Run from daily-data-lab/:  node scripts/day-012/preview.mjs
import { readFileSync, writeFileSync } from "node:fs";

const S = JSON.parse(readFileSync("data/day-012-birds/day-012.json", "utf8"));
const fmt = (n, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const SP = Object.fromEntries(S.species.map((s) => [s.id, s]));
const THEMES = {
  night: { bg0: "#10283a", bg1: "#0a0f1a", ink: "#eef2f7", ink2: "rgba(238,242,247,.72)", ink3: "rgba(238,242,247,.5)", grid: "rgba(238,242,247,.12)", copper: "#f2a65a", teal: "#5cc2c0", third: "#c5d86d", globe: "rgba(238,242,247,.05)" },
  light: { bg0: "#ffffff", bg1: "#eef3f4", ink: "#0b1424", ink2: "#3d4a5f", ink3: "#6f7a8c", grid: "rgba(11,20,36,.1)", copper: "#95551e", teal: "#0d6b7f", third: "#6b7f2a", globe: "rgba(11,20,36,.04)" },
};
/** Plate carrée: one degree = R/90 px. */
const project = (lon, lat, R) => [(lon * R) / 90, (-lat * R) / 90];
// Cell indices are stored as gaps from the previous index (see snapshot.mjs).
const cellsOf = (id, m) => { const a = S.occ[id][m - 1], out = []; let k = 0; for (let i = 0; i < a.length; i += 2) out.push((k += a[i])); return out; };
function hex(idx, R, ox, oy) {
  const v = S.cells[idx].slice(), pts = [];
  for (let i = 2; i < v.length; i++) v[i] += v[i - 2]; // vertices are stored relative to the previous one
  let prev = v[0] / 10, shift = 0;
  for (let i = 0; i < v.length; i += 2) {
    const lon = v[i] / 10; if (lon - prev > 180) shift -= 360; else if (prev - lon > 180) shift += 360; prev = lon;
    const [x, y] = project(lon + shift, v[i + 1] / 10, R); pts.push(`${(x + ox).toFixed(1)},${(y + oy).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

function svg(theme) {
  const T = THEMES[theme], R = 88, OX = 210, OY = 210;
  const outline = [project(-180, 84, R), project(180, 84, R), project(180, -84, R), project(-180, -84, R)];
  let map = `<path d="M${outline.map(([x, y]) => `${(x + OX).toFixed(1)},${(y + OY).toFixed(1)}`).join("L")}Z" fill="${T.globe}" stroke="${T.grid}"/>`;
  const eq = [project(-180, 0, R), project(180, 0, R)];
  map += `<line x1="${eq[0][0] + OX}" x2="${eq[1][0] + OX}" y1="${OY}" y2="${OY}" stroke="${T.grid}" stroke-dasharray="3 3"/>`;
  map += `<path d="${cellsOf("arctic-tern", 12).map((i) => hex(i, R, OX, OY)).join("")}" fill="${T.teal}" stroke="${T.teal}" stroke-width="1.6" stroke-linejoin="round"/>`;
  map += `<path d="${cellsOf("arctic-tern", 6).map((i) => hex(i, R, OX, OY)).join("")}" fill="${T.copper}" stroke="${T.copper}" stroke-width="1.6" stroke-linejoin="round"/>`;
  map += `<text x="28" y="314" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.copper}">■ June</text><text x="80" y="314" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.teal}">■ December</text><text x="160" y="314" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.ink3}">Arctic tern, GBIF records in H3 cells</text>`;
  const X0 = 470, X1 = 680, YT = 120, YB = 296, sx = (m) => X0 + ((m - 1) / 11) * (X1 - X0), sy = (l) => YT + ((90 - l) / 180) * (YB - YT);
  let g = `<text x="${X0}" y="${YT - 10}" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.ink3}">median latitude of the month's records</text>`;
  for (const l of [60, 0, -60]) g += `<line x1="${X0}" x2="${X1}" y1="${sy(l)}" y2="${sy(l)}" stroke="${T.grid}"${l === 0 ? ' stroke-dasharray="3 3"' : ""}/><text x="${X0 - 6}" y="${sy(l) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${T.ink3}">${l}°</text>`;
  for (const [m, t] of [[1, "Jan"], [4, "Apr"], [7, "Jul"], [10, "Oct"], [12, "Dec"]]) g += `<text x="${sx(m)}" y="${YB + 14}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${T.ink3}">${t}</text>`;
  const lines = [["arctic-tern", T.copper, 2.6], ["swainsons-hawk", T.teal, 1.6], ["barn-swallow", T.third, 1.6]];
  const labels = [];
  for (const [id, c, w] of lines) {
    const pts = SP[id].medLat.map((v, i) => (v == null ? null : [sx(i + 1), sy(v)])).filter(Boolean);
    g += `<polyline points="${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
    labels.push({ y: pts.at(-1)[1] + 3, text: SP[id].nameEn, c });
  }
  labels.sort((a, b) => a.y - b.y).forEach((l, i, a) => { if (i) l.y = Math.max(l.y, a[i - 1].y + 11); g += `<text x="${X1 + 6}" y="${l.y.toFixed(1)}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${l.c}">${esc(l.text.replace(/'s /, "’s "))}</text>`; });
  const total = S.species.reduce((a, s) => a + s.total, 0);
  const tern = SP["arctic-tern"];
  const title = `Arctic tern records move ${fmt(tern.shiftKm)} km in median latitude through the year; 25 migratory species, ${fmt(total / 1e6, 1)} million GBIF records`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 792 346" role="img" aria-label="${esc(title)}">
<defs><radialGradient id="bg" cx="25%" cy="0%" r="95%"><stop offset="0" stop-color="${T.bg0}"/><stop offset="1" stop-color="${T.bg1}"/></radialGradient></defs>
<rect width="792" height="346" fill="url(#bg)"/>
<text x="28" y="40" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.2" fill="${T.copper}">DAY 012 · GBIF · BIRD MIGRATION FLYWAYS</text>
<text x="28" y="68" font-family="Instrument Serif, Georgia, serif" font-size="24" fill="${T.ink}">The Arctic tern's records follow the sun from pole to pole</text>
<text x="28" y="88" font-family="Inter, sans-serif" font-size="11" fill="${T.ink2}">25 migratory species · ${fmt(total / 1e6, 1)} million open-licence GBIF records, 2000–2025 · H3 resolution 3 · with an observer-effort correction</text>
${map}
${g}
</svg>
`;
}

for (const [theme, file] of [["night", "../assets/img/lab-day-012.svg"], ["light", "../assets/img/lab-day-012-light.svg"]]) {
  writeFileSync(file, svg(theme));
  console.log(`✓ ${file}`);
}
