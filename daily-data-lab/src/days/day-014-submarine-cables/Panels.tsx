// Day 014 panels: static choropleth (Equal Earth, from Day 003), events timeline and the sortable country table.
// Charts that already exist (bars, donut, scatter, lines, KPI cards) are reused from Days 005–006.
import { useMemo, useState } from "react";
import { project } from "../day-003-light-pillars/WorldMap";
import { type Country, type Event, SHAPES, BY_ISO } from "./data";
import { tr, num, pc, fmtDate } from "./text";
import DataGlobe, { type GArea, type LonLat } from "../globe/DataGlobe";

export { KpiCard } from "../day-005-endangered-languages/Panels";

/* ---------- choropleth ---------- */
export const CLASS_EDGES = [1, 2, 4, 10]; // 0 · 1 · 2–3 · 4–9 · 10+
export const classOf = (n: number) => CLASS_EDGES.filter((e) => n >= e).length;
const W = project(180, 0)[0], H = -project(0, 90)[1];
const paths = (() => {
  const out: Record<string, string> = {};
  for (const [iso, rings] of Object.entries(SHAPES)) {
    out[iso] = rings.map((ring) => `M${ring.map(([lon, lat]) => project(lon, lat).map((v) => v.toFixed(1)).join(",")).join("L")}Z`).join("");
  }
  return out;
})();
const outline = (() => {
  const pts: string[] = [];
  for (let lat = -90; lat <= 90; lat += 3) pts.push(project(180, lat).map((v) => v.toFixed(1)).join(","));
  for (let lat = 90; lat >= -90; lat -= 3) pts.push(project(-180, lat).map((v) => v.toFixed(1)).join(","));
  return `M${pts.join("L")}Z`;
})();

export function Choropleth({ value, inScope, ariaLabel, hint, legend, language }: {
  value: (c: Country) => number; inScope: (c: Country) => boolean; ariaLabel: string; hint: string; legend: string[]; language: string;
}) {
  const [hover, setHover] = useState("");
  const shapes = useMemo(() => Object.keys(paths).map((iso) => {
    const c = BY_ISO.get(iso);
    const v = c ? value(c) : 0;
    const readout = c
      ? tr(language, "mapReadout", "{c}: {i} international cables and {l} landing points with one, as mapped in OSM ({a} landing points in all)", { c: c.country, i: c.osmCablesIntl, l: c.osmLandingsIntl, a: c.osmLandings })
      : tr(language, "mapNoData", "{iso}: no data", { iso });
    return { iso, d: paths[iso], cls: classOf(v), on: c ? inScope(c) : false, readout };
  }), [value, inScope, language]);
  const areas = useMemo<GArea[]>(() => shapes.map((s) => ({
    id: s.iso, rings: SHAPES[s.iso] as LonLat[][], color: `var(--sc-${s.cls})`, opacity: s.on ? 0.95 : 0.25, label: s.readout,
  })), [shapes]);
  return (
    <figure className="chart sc-map">
      <DataGlobe areas={areas} ariaLabel={ariaLabel} onHover={(h) => setHover(h?.label ?? "")}
        fallback={<svg viewBox={`${-W} ${-H} ${2 * W} ${2 * H}`} role="group" aria-label={ariaLabel}>
        <path d={outline} className="sc-map__sea" />
        {shapes.map((s) => (
          <path key={s.iso} d={s.d} className={`sc-map__c sc-c${s.cls}${s.on ? "" : " sc-map__c--off"}`} tabIndex={s.cls > 0 ? 0 : -1} role="img" aria-label={s.readout}
            onMouseEnter={() => setHover(s.readout)} onMouseLeave={() => setHover("")} onFocus={() => setHover(s.readout)} onBlur={() => setHover("")} />
        ))}
      </svg>} />
      <figcaption className="legend">
        {legend.map((l, i) => <span key={l}><i className={`sc-c${i}`} />{l}</span>)}
      </figcaption>
      <p className="readout" aria-live="polite">{hover || hint}</p>
    </figure>
  );
}

/* ---------- events timeline ---------- */
export function EventsTimeline({ events, language }: { events: Event[]; language: string }) {
  const y0 = 2021, y1 = 2025, L = 30, R = 30, Wt = 760;
  const sx = (iso: string) => { const d = new Date(`${iso}T12:00:00Z`); const y = d.getUTCFullYear() + d.getUTCMonth() / 12 + d.getUTCDate() / 365; return L + ((y - y0) / (y1 - y0)) * (Wt - L - R); };
  const name = (iso: string) => BY_ISO.get(iso)?.country ?? iso;
  return (
    <div>
      <div className="ws-scroll">
        <svg viewBox={`0 0 ${Wt} 64`} role="img" aria-label={tr(language, "tlAria", "Timeline of the two documented disruptions, 2021–2025")} className="sc-tl">
          <line x1={L} x2={Wt - R} y1={34} y2={34} className="grid" />
          {Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).map((y) => (
            <g key={y}><line x1={sx(`${y}-01-01`)} x2={sx(`${y}-01-01`)} y1={28} y2={40} className="grid" /><text x={sx(`${y}-01-01`)} y={58} textAnchor="middle" className="axis">{y}</text></g>
          ))}
          {events.map((e) => (
            <g key={e.date}><circle cx={sx(e.date)} cy={34} r={7} className="sc-tl__pt" /><text x={sx(e.date)} y={16} textAnchor="middle" className="axis">{fmtDate(e.date, language)}</text></g>
          ))}
        </svg>
      </div>
      <ol className="sc-events">
        {events.map((e, i) => (
          <li key={e.date}>
            <span className="mono">{fmtDate(e.date, language)}</span>
            <h3>{tr(language, `ev${i + 1}Title`, e.event)}</h3>
            <p><strong>{tr(language, "evCause", "Cause")}:</strong> {tr(language, `ev${i + 1}Cause`, e.cause)}</p>
            <p><strong>{tr(language, "evCables", "Cables")}:</strong> {e.cables.join(", ")}</p>
            <p><strong>{tr(language, "evCountries", "Countries")}:</strong> {e.countries.map(name).join(", ")}</p>
            <p>{tr(language, `ev${i + 1}Detail`, e.detail)}</p>
            <p className="lp-small"><a href={e.source} target="_blank" rel="noopener">{e.sourceLabel}</a></p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- country table ---------- */
type Key = "country" | "region" | "osmCablesIntl" | "osmLandingsIntl" | "osmLandings" | "internetUsers" | "population";
export function CountryTable({ list, language }: { list: Country[]; language: string }) {
  const [key, setKey] = useState<Key>("osmCablesIntl");
  const [asc, setAsc] = useState(false);
  const [all, setAll] = useState(false);
  const rows = useMemo(() => [...list].sort((a, b) => {
    const x = a[key], y = b[key];
    let c: number;
    if (x == null || y == null) c = x == null && y == null ? 0 : x == null ? (asc ? 1 : -1) : (asc ? -1 : 1); // missing values last
    else c = typeof x === "string" ? x.localeCompare(String(y), language) : x - (y as number);
    return (asc ? c : -c) || a.country.localeCompare(b.country, language);
  }), [list, key, asc, language]);
  const shown = all ? rows : rows.slice(0, 40);
  const head = (k: Key, label: string, isNum = false) => (
    <th scope="col" className={isNum ? "num" : undefined} aria-sort={key === k ? (asc ? "ascending" : "descending") : "none"}>
      <button type="button" className="ws-sort" onClick={() => { if (key === k) setAsc(!asc); else { setKey(k); setAsc(k === "country" || k === "region"); } }}>
        {label}{key === k ? (asc ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );
  return (
    <div>
      <div className="lp-table-wrap">
        <table className="lp-table ws-table">
          <thead><tr>
            {head("country", tr(language, "colCountry", "Country"))}
            {head("region", tr(language, "colRegion", "Region"))}
            {head("osmCablesIntl", tr(language, "colIntl", "International cables (OSM)"), true)}
            {head("osmLandingsIntl", tr(language, "colLandIntl", "Their landing points (OSM)"), true)}
            {head("osmLandings", tr(language, "colLand", "All landing points (OSM)"), true)}
            {head("internetUsers", tr(language, "colInternet", "Online (% of people)"), true)}
            {head("population", tr(language, "colPop", "Population"), true)}
          </tr></thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.iso}>
                <td>{c.country} <span className="mono ws-faint">{c.iso}</span></td>
                <td>{c.region ?? tr(language, "regionOther", "Not in World Bank list")}</td>
                <td className="num">{c.osmCablesIntl}</td>
                <td className="num">{c.osmLandingsIntl}</td>
                <td className="num">{c.osmLandings}</td>
                <td className="num">{c.internetUsers == null ? "—" : `${pc(c.internetUsers, language, 1)} (${c.usersYear})`}</td>
                <td className="num">{c.population == null ? "—" : num(c.population, language)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 40 && (
        <p><button type="button" className="ws-more" onClick={() => setAll(!all)}>
          {all ? tr(language, "showFewer", "Show the first 40") : tr(language, "showAll", "Show all {n}", { n: rows.length })}
        </button></p>
      )}
    </div>
  );
}
