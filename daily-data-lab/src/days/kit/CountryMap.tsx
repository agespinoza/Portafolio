// Kit country map: a choropleth on the shared 3-D globe, every country coloured by one value in up to five classes,
// with the highlighted countries (Mexico, the United States and the visitor's own, via highlightSet) outlined in copper.
// Countries too small for the 1:110m outlines (src/lib/world.json) are drawn as points at their capital
// (src/lib/countries.json). Extra layers (points such as Blue Zones, arcs such as deposits to Svalbard) pass through.
// The flat Equal Earth SVG fallback is built in, so a day only supplies rows, breaks and text.
//   <CountryMap rows={rows} breaks={[10, 20, 50, 100]} legend={["< 10", …]} highlight={HIGHLIGHT} language={language}
//     ariaLabel="…" hint="…" selected={iso} onPick={setIso} />
import { useMemo, useState } from "react";
import DataGlobe, { type GArc, type GArea, type GLine, type GPoint, type GView, type LonLat } from "../globe/DataGlobe";
import { classOf, equalEarth } from "../../lib";
import WORLD from "../../lib/world.json";
import COUNTRIES from "../../lib/countries.json";
import { homeName } from "./home";

export interface MapRow { iso3: string; value: number | null; label: string }
const SHAPES = (WORLD as unknown as { shapes: Record<string, LonLat[][]> }).shapes;
const CAPITAL = new Map((COUNTRIES as { iso3: string; lat: number | null; lon: number | null }[])
  .filter((c) => c.lat != null && c.lon != null).map((c) => [c.iso3, [Number(c.lon), Number(c.lat)] as LonLat]));
/** Capital coordinates [lon, lat] of a World Bank economy (for arcs and small countries). */
export const capitalOf = (iso3: string): LonLat | null => CAPITAL.get(iso3) ?? null;
const NO_DATA: Record<string, string> = { en: "No data", es: "Sin datos", pt: "Sem dados", fr: "Pas de données", it: "Nessun dato", ja: "データなし", zh: "无数据" };
/** Class colour: 0 = no data, 1–5 = low to high. */
const tone = (cls: number) => `var(--cm-${cls})`;

/* Flat fallback: Equal Earth paths, built once. */
const R = 150, FW = equalEarth(180, 0, R)[0], FH = -equalEarth(0, 90, R)[1];
const pathOf = (rings: LonLat[][]) => rings.map((ring) => `M${ring.map(([lon, lat]) => equalEarth(lon, lat, R).map((v) => v.toFixed(1)).join(",")).join("L")}Z`).join("");
const FLAT = Object.fromEntries(Object.entries(SHAPES).map(([iso, rings]) => [iso, pathOf(rings)]));
const SEA = (() => {
  const pts: string[] = [];
  for (let lat = -90; lat <= 90; lat += 3) pts.push(equalEarth(180, lat, R).map((v) => v.toFixed(1)).join(","));
  for (let lat = 90; lat >= -90; lat -= 3) pts.push(equalEarth(-180, lat, R).map((v) => v.toFixed(1)).join(","));
  return `M${pts.join("L")}Z`;
})();

export default function CountryMap({ rows, breaks, legend, highlight, selected = null, onPick, points = [], arcs = [], view, spin = true, ariaLabel, hint, language, className = "" }: {
  rows: MapRow[]; breaks: number[]; legend: string[]; highlight?: { has: (iso3: string) => boolean };
  selected?: string | null; onPick?: (iso3: string) => void; points?: GPoint[]; arcs?: GArc[]; view?: GView; spin?: boolean;
  ariaLabel: string; hint: string; language: string; className?: string;
}) {
  const [hover, setHover] = useState("");
  const byIso = useMemo(() => new Map(rows.map((r) => [r.iso3, r])), [rows]);
  const clsOf = (r: MapRow | undefined) => (r && r.value != null && Number.isFinite(r.value) ? 1 + Math.min(4, classOf(r.value, breaks)) : 0);
  const areas = useMemo<GArea[]>(() => Object.entries(SHAPES).map(([iso, rings]) => {
    const r = byIso.get(iso), cls = clsOf(r);
    return { id: iso, rings, color: tone(cls), opacity: cls ? 0.95 : 0.45, label: r?.label ?? `${homeName(iso, language)}: ${NO_DATA[language] ?? NO_DATA.en}` };
  }), [byIso, breaks, language]); // eslint-disable-line react-hooks/exhaustive-deps
  const outlines = useMemo<GLine[]>(() => (highlight ? Object.entries(SHAPES).filter(([iso]) => highlight.has(iso) || iso === selected)
    .flatMap(([iso, rings]) => rings.map((ring, i) => ({ id: `hl-${iso}-${i}`, coords: ring, color: iso === selected ? "#ffffff" : "#e0a06b", closed: true, opacity: 0.95 }))) : []),
  [highlight, selected]);
  const small = useMemo<GPoint[]>(() => rows.filter((r) => !SHAPES[r.iso3] && CAPITAL.has(r.iso3) && r.value != null).map((r) => {
    const [lon, lat] = CAPITAL.get(r.iso3)!;
    return { id: r.iso3, lon, lat, color: tone(clsOf(r)), size: r.iso3 === selected ? 4.5 : 2.6, ring: highlight?.has(r.iso3), label: r.label };
  }), [rows, breaks, highlight, selected]); // eslint-disable-line react-hooks/exhaustive-deps
  const allPoints = [...small, ...points];
  const pick = (iso: string) => { if (onPick && byIso.has(iso)) onPick(iso); };
  const show = (text: string) => setHover(text);
  return (
    <figure className={`chart cmap ${className}`}>
      <DataGlobe areas={areas} lines={outlines} points={allPoints} arcs={arcs} view={view} spin={spin} selected={selected} ariaLabel={ariaLabel}
        onHover={(h) => show(h?.label ?? "")} onPick={(h) => pick(String(h.id))}
        fallback={<svg className="cmap__flat" viewBox={`${-FW} ${-FH} ${2 * FW} ${2 * FH}`} role="group" aria-label={ariaLabel}>
          <path d={SEA} className="cmap__sea" />
          {Object.entries(FLAT).map(([iso, d]) => {
            const r = byIso.get(iso), cls = clsOf(r), label = r?.label ?? `${homeName(iso, language)}: ${NO_DATA[language] ?? NO_DATA.en}`;
            return <path key={iso} d={d} className={`cmap__c${highlight?.has(iso) ? " cmap__c--hl" : ""}${iso === selected ? " cmap__c--on" : ""}`} style={{ fill: tone(cls) }}
              tabIndex={r ? 0 : -1} role="img" aria-label={label} onClick={() => { show(label); pick(iso); }}
              onMouseEnter={() => show(label)} onMouseLeave={() => show("")} onFocus={() => show(label)} onBlur={() => show("")} />;
          })}
          {allPoints.map((p) => { const [x, y] = equalEarth(p.lon, p.lat, R); return <circle key={p.id} cx={x} cy={y} r={2.2} style={{ fill: p.color }} className="cmap__pt" onClick={() => show(p.label ?? "")} onMouseEnter={() => show(p.label ?? "")} onMouseLeave={() => show("")} />; })}
        </svg>} />
      <figcaption className="legend cmap__legend">
        {legend.map((l, i) => <span key={l}><i style={{ background: tone(i + 1) }} />{l}</span>)}
        <span><i style={{ background: tone(0) }} />{NO_DATA[language] ?? NO_DATA.en}</span>
      </figcaption>
      <p className="readout" aria-live="polite">{hover || hint}</p>
    </figure>
  );
}
