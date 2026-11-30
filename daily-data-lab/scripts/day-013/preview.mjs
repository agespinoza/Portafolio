// Day 013 · writes the portfolio preview images (night and light, 792 × 346) from the bundled JSON.
// Left: cumulative number of scripts in Unicode by version year (step line). Right: encoded scripts by type.
// Run from daily-data-lab/:  node scripts/day-013/preview.mjs
import { readFileSync, writeFileSync } from "node:fs";

const S = JSON.parse(readFileSync("data/day-013-scripts/day-013.json", "utf8"));
const fmt = (n, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const THEMES = {
  night: { bg0: "#10283a", bg1: "#0a0f1a", ink: "#eef2f7", ink2: "rgba(238,242,247,.72)", ink3: "rgba(238,242,247,.5)", grid: "rgba(238,242,247,.12)", copper: "#f2a65a", teal: "#5cc2c0",
    types: { alphabet: "#6cb8d6", abjad: "#8fcf7a", abugida: "#f0a060", syllabary: "#c29ae0", logographic: "#f07a6e", featural: "#f0cf5a" } },
  light: { bg0: "#ffffff", bg1: "#eef3f4", ink: "#0b1424", ink2: "#3d4a5f", ink3: "#6f7a8c", grid: "rgba(11,20,36,.1)", copper: "#95551e", teal: "#0d6b7f",
    types: { alphabet: "#1f6f8b", abjad: "#4f8f4a", abugida: "#b4632a", syllabary: "#8a5aa6", logographic: "#a8322a", featural: "#c49a1c" } },
};
const enc = S.scripts.filter((s) => s.encoded);

function svg(theme) {
  const T = THEMES[theme];
  // step line: x = version year, y = cumulative scripts
  const X0 = 60, X1 = 430, YT = 118, YB = 300, Y0 = 1990, Y1 = 2027, max = 180;
  const sx = (y) => X0 + ((y - Y0) / (Y1 - Y0)) * (X1 - X0), sy = (v) => YB - (v / max) * (YB - YT);
  const pts = S.byUnicodeVersion.filter((v) => v.year);
  let d = `M${sx(pts[0].year).toFixed(1)},${sy(0).toFixed(1)}`, prev = 0;
  for (const v of pts) { d += `L${sx(v.year).toFixed(1)},${sy(prev).toFixed(1)}L${sx(v.year).toFixed(1)},${sy(v.cumulative).toFixed(1)}`; prev = v.cumulative; }
  d += `L${sx(Y1).toFixed(1)},${sy(prev).toFixed(1)}`;
  let g = "";
  for (const v of [0, 50, 100, 150]) g += `<line x1="${X0}" x2="${X1}" y1="${sy(v)}" y2="${sy(v)}" stroke="${T.grid}"/><text x="${X0 - 6}" y="${sy(v) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${T.ink3}">${v}</text>`;
  for (const y of [1993, 2000, 2010, 2020, 2026]) g += `<text x="${sx(y)}" y="${YB + 14}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${T.ink3}">${y}</text>`;
  g += `<path d="${d}" fill="none" stroke="${T.teal}" stroke-width="2.4"/>`;
  const big = [...pts].filter((v) => v.version !== "1.1").sort((a, b) => b.added - a.added)[0];
  g += `<text x="${sx(big.year) + 6}" y="${sy(big.cumulative) + 16}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${T.copper}">Unicode ${big.version} (${big.year}): +${big.added}</text>`;
  g += `<text x="${X0}" y="${YT - 8}" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.ink3}">scripts in Unicode, cumulative by version year</text>`;
  // type bars
  const types = Object.keys(T.types).map((t) => [t, enc.filter((s) => s.type === t).length]).sort((a, b) => b[1] - a[1]);
  const BX = 560, BW = 190, BY = 128, RH = 24, bmax = types[0][1];
  let b = `<text x="${BX - 90}" y="${BY - 18}" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.ink3}">encoded scripts by type (Wikidata)</text>`;
  types.forEach(([t, n], i) => {
    const y = BY + i * RH;
    b += `<text x="${BX - 8}" y="${y + 12}" text-anchor="end" font-family="Inter, sans-serif" font-size="11" fill="${T.ink2}">${t}</text>`;
    b += `<rect x="${BX}" y="${y + 2}" width="${((n / bmax) * BW).toFixed(1)}" height="13" rx="2" fill="${T.types[t]}"/>`;
    b += `<text x="${BX + (n / bmax) * BW + 6}" y="${y + 12}" font-family="JetBrains Mono, monospace" font-size="9" fill="${T.ink3}">${n}</text>`;
  });
  const title = `${S.kpis.unicodeScripts} scripts and ${fmt(S.kpis.encodedChars)} characters in Unicode 18.0; Latin, Han and Arabic reach ${S.kpis.pctLatinHanArabicUsers}% of estimated readers`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 792 346" role="img" aria-label="${esc(title)}">
<defs><radialGradient id="bg" cx="25%" cy="0%" r="95%"><stop offset="0" stop-color="${T.bg0}"/><stop offset="1" stop-color="${T.bg1}"/></radialGradient></defs>
<rect width="792" height="346" fill="url(#bg)"/>
<text x="28" y="40" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.2" fill="${T.copper}">DAY 013 · UNICODE · CLDR · WIKIDATA · WRITING SYSTEMS</text>
<text x="28" y="68" font-family="Instrument Serif, Georgia, serif" font-size="24" fill="${T.ink}">${S.kpis.unicodeScripts} scripts in Unicode, from cuneiform to Braille</text>
<text x="28" y="88" font-family="Inter, sans-serif" font-size="11" fill="${T.ink2}">${fmt(S.kpis.encodedChars)} characters in Unicode 18.0 · Latin, Han and Arabic: ${S.kpis.pctLatinHanArabicUsers}% of estimated readers (CLDR 49)</text>
${g}
${b}
</svg>
`;
}

for (const [theme, file] of [["night", "../assets/img/lab-day-013.svg"], ["light", "../assets/img/lab-day-013-light.svg"]]) {
  writeFileSync(file, svg(theme));
  console.log(`✓ ${file}`);
}
