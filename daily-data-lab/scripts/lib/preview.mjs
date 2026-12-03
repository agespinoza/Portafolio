// Preview images for a day (792 × 346, night and light), shared by every scripts/day-NNN/preview.mjs.
//   import { frame, bars, line, text, writePreviews, THEMES, fmt } from "../lib/preview.mjs";
//   writePreviews(16, (theme) => frame(theme, { day: 16, sources: "WORLD BANK", title: "…", subtitle: "…" }, bars({ theme, … })));
// Colours match the site tokens (paper/ink/teal/copper); text is escaped; numbers in previews are en-US.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LAB = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const W = 792, H = 346;
export const THEMES = {
  night: { bg0: "#0f2142", bg1: "#050a16", ink: "#e9eef5", ink2: "rgba(233,238,245,.7)", ink3: "rgba(233,238,245,.5)", grid: "rgba(233,238,245,.12)",
    copper: "#e3a35f", teal: "#5cc2d6", ci: "rgba(233,238,245,.45)", series: ["#5cc2d6", "#e3a35f", "#9b8cf0", "#6fcf97", "#f08a7b", "#f4d35e"] },
  light: { bg0: "#ffffff", bg1: "#f3efe7", ink: "#0b1424", ink2: "#3d4a5f", ink3: "#6f7a8c", grid: "rgba(11,20,36,.1)",
    copper: "#a8642a", teal: "#0d6b7f", ci: "rgba(11,20,36,.35)", series: ["#0d6b7f", "#a8642a", "#5b4bb7", "#2f7a4b", "#b4473a", "#8a6d0b"] },
};
export const FONTS = { serif: "Instrument Serif, Georgia, serif", sans: "Inter, sans-serif", mono: "JetBrains Mono, monospace" };
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const fmt = (n, d = 0) => (n == null || !Number.isFinite(n) ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
const f1 = (v) => (Math.round(v * 10) / 10).toString();

/** One line of text. opts: size, anchor (start|middle|end), color, font (serif|sans|mono), weight, spacing. */
export function text(theme, x, y, s, { size = 10, anchor = "start", color = "ink2", font = "sans", weight, spacing } = {}) {
  const T = THEMES[theme];
  return `<text x="${f1(x)}" y="${f1(y)}"${anchor !== "start" ? ` text-anchor="${anchor}"` : ""} font-family="${FONTS[font] ?? font}" font-size="${size}"${weight ? ` font-weight="${weight}"` : ""}${spacing ? ` letter-spacing="${spacing}"` : ""} fill="${T[color] ?? color}">${esc(s)}</text>`;
}

/** Background, eyebrow ("DAY 016 · SOURCES"), serif title and a subtitle, then `body`. */
export function frame(theme, { day, sources = "", title, subtitle = "", aria }, body) {
  const T = THEMES[theme];
  const eyebrow = `DAY ${String(day).padStart(3, "0")}${sources ? ` · ${sources}` : ""}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria ?? `${title}. ${subtitle}`)}">
<defs><radialGradient id="bg" cx="30%" cy="0%" r="95%"><stop offset="0" stop-color="${T.bg0}"/><stop offset="1" stop-color="${T.bg1}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${text(theme, 28, 40, eyebrow, { size: 10.5, color: "copper", font: "mono", spacing: 1.2 })}
${text(theme, 28, 68, title, { size: 24, color: "ink", font: "serif" })}
${subtitle ? text(theme, 28, 88, subtitle, { size: 11 }) : ""}
${body}
</svg>
`;
}

/** Horizontal bars. rows: [{ label, value, highlight? }]; fmtValue formats the number at the bar end. */
export function bars({ theme, x, y, w, rows, rowH = 18, labelW = 120, max, fmtValue = (v) => fmt(v) }) {
  const T = THEMES[theme], top = max ?? Math.max(1, ...rows.map((r) => r.value ?? 0)), bw = w - labelW - 84;
  return rows.map((r, i) => {
    const yy = y + i * rowH, len = Math.max(1, ((r.value ?? 0) / top) * bw), c = r.highlight ? T.copper : T.teal;
    return text(theme, x + labelW - 8, yy + rowH * 0.62, r.label, { size: 9.5, anchor: "end", font: "mono", color: r.highlight ? "copper" : "ink3" })
      + `<rect x="${f1(x + labelW)}" y="${f1(yy + 3)}" width="${f1(len)}" height="${f1(rowH - 7)}" rx="2" fill="${c}"/>`
      + text(theme, x + labelW + len + 5, yy + rowH * 0.62, fmtValue(r.value), { size: 8.5, font: "mono" });
  }).join("\n");
}

/** Line from [x, y] data points; domains default to the data extent. Adds a light grid with ticks when `yTicks` is given. */
export function line({ theme, x, y, w, h, points, xDomain, yDomain, color = "teal", width = 2.4, dashed = false, yTicks = [] }) {
  const T = THEMES[theme], xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const [x0, x1] = xDomain ?? [Math.min(...xs), Math.max(...xs)], [y0, y1] = yDomain ?? [Math.min(...ys), Math.max(...ys)];
  const sx = (v) => x + ((v - x0) / (x1 - x0 || 1)) * w, sy = (v) => y + h - ((v - y0) / (y1 - y0 || 1)) * h;
  const grid = yTicks.map((t) => `<line x1="${x}" x2="${x + w}" y1="${f1(sy(t))}" y2="${f1(sy(t))}" stroke="${T.grid}"/>` + text(theme, x - 6, sy(t) + 3, fmt(t), { size: 8.5, anchor: "end", font: "mono", color: "ink3" })).join("");
  const pts = points.filter((p) => p[1] != null).map((p) => `${f1(sx(p[0]))},${f1(sy(p[1]))}`).join(" ");
  return `${grid}<polyline points="${pts}" fill="none" stroke="${T[color] ?? color}" stroke-width="${width}"${dashed ? ' stroke-dasharray="5 3"' : ""}/>`;
}

/** Big number with a small caption (a KPI on the preview). */
export function kpi(theme, x, y, value, caption, { color = "ink", anchor = "start" } = {}) {
  return text(theme, x, y, value, { size: 30, font: "serif", color, anchor }) + text(theme, x, y + 16, caption.toUpperCase(), { size: 8.5, font: "mono", color: "ink3", anchor, spacing: 0.8 });
}

/** Write ../assets/img/lab-day-NNN.svg (night) and lab-day-NNN-light.svg from a (theme) => svg function. */
export function writePreviews(day, render) {
  const n = String(day).padStart(3, "0");
  for (const [theme, suffix] of [["night", ""], ["light", "-light"]]) {
    const file = join(LAB, `../assets/img/lab-day-${n}${suffix}.svg`);
    writeFileSync(file, render(theme));
    console.log(`✓ ${file.replace(join(LAB, "..") + "/", "")}`);
  }
}
