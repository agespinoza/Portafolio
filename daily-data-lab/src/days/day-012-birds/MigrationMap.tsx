// Day 012 map: GBIF records of one species in one month as H3 resolution-3 cells on Day 003's Equal Earth map, coloured
// by records or by records per 10,000 bird records in the same cell and month (observer effort), with the USFWS
// administrative flyways as an optional overlay. Cells are clickable; their profile opens beside the map.
import { useMemo, useState } from "react";
import { project } from "../day-003-light-pillars/WorldMap";
import { LAND_RINGS } from "../day-003-light-pillars/data";
import { type CellRow, CELLS, FLYWAYS, cellCentre, cellsFor } from "./data";
import { tr, num } from "./text";
import DataGlobe, { type GArea, type GLine, viewOf } from "../globe/DataGlobe";

export type MapMode = "count" | "rate";
export const VIEWS: { id: string; key: string; label: string; box: [number, number, number, number] }[] = [
  { id: "world", key: "viewWorld", label: "World", box: [-180, -60, 180, 85] },
  { id: "americas", key: "viewAmericas", label: "Americas", box: [-170, -56, -30, 75] },
  { id: "afroeurasia", key: "viewAfroEurasia", label: "Africa–Eurasia", box: [-30, -36, 60, 75] },
  { id: "asiapacific", key: "viewAsiaPacific", label: "Asia–Pacific", box: [60, -50, 180, 75] },
  { id: "sonaz", key: "viewSonAz", label: "Sonora–Arizona", box: [-118, 25, -106, 38] },
];
/** Records per 10,000 bird records are only computed where the cell has at least this many bird records that month. */
export const MIN_EFFORT = 100;

const W = project(180, 0)[0];
const d = (pts: [number, number][], close = true) => `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L")}${close ? "Z" : ""}`;
const OUTLINE = (() => {
  const pts: [number, number][] = [];
  for (let lat = -90; lat <= 90; lat += 2) pts.push(project(180, lat));
  for (let lat = 90; lat >= -90; lat -= 2) pts.push(project(-180, lat));
  return d(pts);
})();
const unwrap = (ring: [number, number][]) => {
  let prev = ring[0][0], shift = 0;
  return ring.map(([lon, lat]) => {
    if (lon - prev > 180) shift -= 360; else if (prev - lon > 180) shift += 360;
    prev = lon;
    return project(lon + shift, lat);
  });
};
const LAND = LAND_RINGS.map((r) => d(unwrap(r as [number, number][]))).join("");
const pairs = (flat: number[]): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i] / 10, flat[i + 1] / 10]);
  return out;
};
const pathCache = new Map<number, string>();
export const cellPath = (idx: number) => {
  if (!pathCache.has(idx)) pathCache.set(idx, d(unwrap(pairs(CELLS[idx]))));
  return pathCache.get(idx)!;
};
const FLYWAY_LINES: GLine[] = FLYWAYS.flatMap((f) => f.rings.map((r, i) => ({ id: `${f.id}:${i}`, coords: pairs(r), color: "var(--bd-flyway)", dashed: true, closed: true })));
const FLYWAY_PATHS = FLYWAYS.map((f) => ({ id: f.id, name: f.name, d: f.rings.map((r) => d(unwrap(pairs(r)))).join("") }));
function viewBox(box: [number, number, number, number]): string {
  if (box[0] === -180 && box[2] === 180) {
    const top = project(0, box[3])[1], bottom = project(0, box[1])[1];
    return `${-W - 4} ${top - 4} ${2 * W + 8} ${bottom - top + 8}`;
  }
  const pts: [number, number][] = [];
  for (let lon = box[0]; lon <= box[2]; lon += 2) for (const lat of [box[1], box[3], (box[1] + box[3]) / 2]) pts.push(project(lon, lat));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return `${Math.min(...xs)} ${Math.min(...ys)} ${Math.max(...xs) - Math.min(...xs)} ${Math.max(...ys) - Math.min(...ys)}`;
}
/** Five classes with breaks at the 20th–80th percentiles of the values shown (quantile classes). */
export function breaks(values: number[]): number[] {
  const v = [...values].sort((a, b) => a - b);
  if (!v.length) return [];
  return [0.2, 0.4, 0.6, 0.8].map((q) => v[Math.min(v.length - 1, Math.floor(q * v.length))]);
}
const klass = (v: number, b: number[]) => b.filter((x) => v > x).length;
export const valueOf = (c: CellRow, mode: MapMode) => (mode === "count" ? c.n : c.eff >= MIN_EFFORT ? (1e4 * c.n) / c.eff : null);

export default function MigrationMap({ species, label, month, monthLabel, mode, flyways, view, selected, onSelect, language }: {
  species: string; label: string; month: number; monthLabel: string; mode: MapMode; flyways: boolean; view: string;
  selected: number | null; onSelect: (idx: number) => void; language: string;
}) {
  const [hover, setHover] = useState("");
  const rows = useMemo(() => cellsFor(species, month), [species, month]);
  const vals = rows.map((c) => valueOf(c, mode));
  const b = useMemo(() => breaks(vals.filter((v): v is number => v != null)), [rows, mode]);
  const box = VIEWS.find((v) => v.id === view)?.box ?? VIEWS[0].box;
  const total = rows.reduce((a, c) => a + c.n, 0);
  const read = (c: CellRow, v: number | null) => {
    const [lon, lat] = cellCentre(c.idx);
    return tr(language, "cellReadout", "Cell near {lat}°, {lon}°: {n} records of {s} in {m}; {e} bird records of all species; {r} per 10,000. Click for its year.", {
      lat: num(lat, language, 1), lon: num(lon, language, 1), n: num(c.n, language), s: label, m: monthLabel, e: num(c.eff, language),
      r: v == null || mode === "count" ? (c.eff >= MIN_EFFORT ? num((1e4 * c.n) / c.eff, language, 1) : "—") : num(v, language, 1),
    });
  };
  const byIdx = useMemo(() => new Map(rows.map((c, i) => [c.idx, i])), [rows]);
  const areas = useMemo<GArea[]>(() => rows.map((c, i) => {
    const v = vals[i];
    return { id: c.idx, rings: [pairs(CELLS[c.idx])], color: `var(--bd-q${v == null ? "x" : klass(v, b)})`, opacity: v == null ? 0.55 : 0.92 };
  }), [rows, mode, b]);
  const lines = useMemo<GLine[]>(() => [
    ...(flyways ? FLYWAY_LINES : []),
    ...(selected != null ? [{ id: "sel", coords: pairs(CELLS[selected]), color: "#ffffff", closed: true }] : []),
  ], [flyways, selected]);
  return (
    <figure className="chart bd-map">
      <DataGlobe areas={areas} lines={lines} view={viewOf(box)}
        ariaLabel={tr(language, "mapAria", "{s}, {m}: {n} GBIF records in {c} H3 cells", { s: label, m: monthLabel, n: num(total, language), c: num(rows.length, language) })}
        onHover={(h) => { const i = h ? byIdx.get(Number(h.id)) : undefined; setHover(i == null ? "" : read(rows[i], vals[i])); }}
        onPick={(h) => onSelect(Number(h.id))}
        fallback={<svg viewBox={viewBox(box)} role="img" aria-label={tr(language, "mapAria", "{s}, {m}: {n} GBIF records in {c} H3 cells", { s: label, m: monthLabel, n: num(total, language), c: num(rows.length, language) })}>
        <defs><clipPath id="bd-clip"><path d={OUTLINE} /></clipPath></defs>
        <path d={OUTLINE} className="bd-ocean" />
        <g clipPath="url(#bd-clip)">
          <path d={LAND} className="bd-land" />
          {rows.map((c, i) => {
            const v = vals[i];
            return (
              <path key={c.idx} d={cellPath(c.idx)} className={`bd-cell bd-q${v == null ? "x" : klass(v, b)}${selected === c.idx ? " bd-cell--on" : ""}`}
                onClick={() => onSelect(c.idx)} onMouseEnter={() => setHover(read(c, v))} onMouseLeave={() => setHover("")} />
            );
          })}
          {flyways && FLYWAY_PATHS.map((f) => <path key={f.id} d={f.d} className={`bd-flyway bd-flyway--${f.id}`} />)}
        </g>
      </svg>} />
      <figcaption className="legend bd-legend">
        <span className="mono">{mode === "count" ? tr(language, "legendCount", "GBIF records per cell") : tr(language, "legendRate", "Records per 10,000 bird records")}</span>
        {[0, 1, 2, 3, 4].map((k) => (
          <span key={k}><i className={`bd-key bd-q${k}`} />{k === 0 ? `≤ ${num(b[0] ?? 0, language, mode === "rate" ? 1 : 0)}` : k === 4 ? `> ${num(b[3] ?? 0, language, mode === "rate" ? 1 : 0)}` : `${num(b[k - 1] ?? 0, language, mode === "rate" ? 1 : 0)}–${num(b[k] ?? 0, language, mode === "rate" ? 1 : 0)}`}</span>
        ))}
        {mode === "rate" && <span><i className="bd-key bd-qx" />{tr(language, "legendLowEffort", "fewer than {n} bird records: not rated", { n: MIN_EFFORT })}</span>}
        {flyways && <span><i className="bd-key bd-key--fw" />{tr(language, "legendFlyway", "USFWS administrative flyways")}</span>}
      </figcaption>
      <p className="readout" aria-live="polite">{hover || tr(language, "mapHint", "Hover a cell to read it; click it to see its twelve months.")}</p>
    </figure>
  );
}
