// Day 012 panels: species and cell profiles, the Sonora–Arizona heatmap, the species ranking, the Arctic tern "track"
// player (literature route: GBIF monthly median latitude plus published distances), and the link to Day 010.
import { useMemo, useState } from "react";
import { type Iucn, type Species, BY_ID, IUCN_COLOR, MONTHS, SPECIES, cellCentre, cellYear, globalRate, peakOf, sonAzRate, sum } from "./data";
import { tr, num, pc, monthName } from "./text";

export { KpiCard } from "../day-005-endangered-languages/Panels";

export const spName = (s: Species, language: string) => (language === "es" && s.nameEs ? s.nameEs : s.nameEn);
export const iucnLabel = (c: Iucn, language: string) => tr(language, `iucn_${c}`, {
  CR: "Critically Endangered", EN: "Endangered", VU: "Vulnerable", NT: "Near Threatened", LC: "Least Concern", DD: "Data Deficient",
}[c]);
export const regionLabel = (r: string, language: string) => tr(language, `reg_${r}`, { americas: "Americas", afroeurasia: "Africa–Eurasia", asiapacific: "Asia–Pacific" }[r] ?? r);

function Bars12({ values, color, label, highlight, language, fmt }: { values: number[]; color: string; label: string; highlight?: number; language: string; fmt: (v: number) => string }) {
  const [hover, setHover] = useState("");
  const W = 300, H = 70, max = Math.max(1e-9, ...values), bw = W / 12;
  return (
    <div>
      <svg className="bd-bars12" viewBox={`0 0 ${W} ${H + 14}`} role="group" aria-label={label}>
        {values.map((v, i) => {
          const h = (v / max) * H, text = `${monthName(i + 1, language)}: ${fmt(v)}`;
          return (
            <g key={i} tabIndex={0} role="img" aria-label={text} className="bd-bar12" onMouseEnter={() => setHover(text)} onMouseLeave={() => setHover("")} onFocus={() => setHover(text)} onBlur={() => setHover("")}>
              <rect x={i * bw + 1.5} y={H - h} width={bw - 3} height={Math.max(h, 0.5)} rx={1.5} style={{ fill: highlight === i + 1 ? "var(--copper)" : color }} />
              <text x={i * bw + bw / 2} y={H + 11} textAnchor="middle" className="axis">{monthName(i + 1, language, "short").slice(0, 3)}</text>
            </g>
          );
        })}
      </svg>
      <p className="readout bd-mini-readout" aria-live="polite">{hover || " "}</p>
    </div>
  );
}

export function SpeciesProfile({ s, month, language }: { s: Species; month: number; language: string }) {
  const rate = globalRate(s);
  return (
    <div className="bd-profile">
      <p className="mono lp-eyebrow">{tr(language, "profileEyebrow", "Species profile")}</p>
      <h3>{spName(s, language)}</h3>
      <p className="bd-sci"><i>{s.sciName}</i> · {s.family}</p>
      <p className="bd-iucn"><span className="bd-badge" style={{ background: IUCN_COLOR[s.iucnStatus] }}>{s.iucnStatus}</span> {iucnLabel(s.iucnStatus, language)}{s.iucnYear ? ` · IUCN ${s.iucnYear}` : ""}</p>
      <ul className="ds-facts">
        <li>{tr(language, "profRecords", "{n} GBIF records, 2000–2025 (CC0 and CC BY only)", { n: num(s.total, language) })}</li>
        <li>{tr(language, "profRegions", "Americas {a} · Africa–Eurasia {e} · Asia–Pacific {p} of mapped records", { a: pc(s.regionPct.americas, language), e: pc(s.regionPct.afroeurasia, language), p: pc(s.regionPct.asiapacific, language) })}</li>
        <li>{s.shiftKm == null ? tr(language, "profShiftNone", "Too few records in some months to measure a seasonal shift.")
          : tr(language, "profShift", "The median latitude of its records moves {d}° (about {km} km) through the year ({type}).", { d: num(s.shiftDeg!, language, 1), km: num(s.shiftKm, language), type: tr(language, `type_${s.migratoryType}`, s.migratoryType === "trans-equatorial" ? "its monthly medians cross the equator" : "its monthly medians stay in one hemisphere") })}</li>
        <li>{tr(language, "profWhy", "Why it is here: {w}", { w: tr(language, `why_${s.id}`, s.why) })}</li>
      </ul>
      <h4 className="bd-h4">{tr(language, "profSeason", "Share of all bird records each month (per 10,000)")}</h4>
      <Bars12 values={rate} color="var(--accent)" highlight={month} language={language} fmt={(v) => num(v, language, 1)}
        label={tr(language, "profSeasonAria", "Records per 10,000 bird records by month")} />
      <p className="lp-small">{tr(language, "profSeasonNote", "Dividing by all bird records removes the summer peak of birdwatching. Peak month: {m} (raw records: {r}).", { m: monthName(peakOf(rate), language), r: monthName(s.peakMonth, language) })}</p>
    </div>
  );
}

export function CellProfile({ s, idx, onClose, language }: { s: Species; idx: number; onClose: () => void; language: string }) {
  const year = cellYear(s.id, idx), [lon, lat] = cellCentre(idx);
  const n = sum(year.map((y) => y.n)), e = sum(year.map((y) => y.eff));
  return (
    <div className="bd-profile">
      <div className="ds-profile__head">
        <p className="mono lp-eyebrow">{tr(language, "cellEyebrow", "H3 cell")}</p>
        <button type="button" className="ds-close" onClick={onClose} aria-label={tr(language, "close", "Close")}>×</button>
      </div>
      <h3>{num(Math.abs(lat), language, 1)}° {lat >= 0 ? "N" : "S"}, {num(Math.abs(lon), language, 1)}° {lon >= 0 ? "E" : "W"}</h3>
      <p className="bd-sci">{spName(s, language)} · {tr(language, "cellYear", "{n} records in the twelve months shown ({e} bird records here)", { n: num(n, language), e: num(e, language) })}</p>
      <Bars12 values={year.map((y) => y.n)} color="var(--bd-q3)" language={language} fmt={(v) => num(v, language)} label={tr(language, "cellAria", "Records by month in this cell")} />
      <p className="lp-small">{tr(language, "cellNote", "Bird records of all species count only months in which this species was recorded here, so empty months show no effort.")}</p>
    </div>
  );
}

/* ---------- Sonora–Arizona heatmap: species × month ---------- */
export function HeatmapCard({ mode, onPick, language }: { mode: "count" | "rate"; onPick: (id: string) => void; language: string }) {
  const [hover, setHover] = useState("");
  const rows = useMemo(() => SPECIES.filter((s) => sum(s.sonAz) > 0).map((s) => ({ s, v: mode === "count" ? s.sonAz : sonAzRate(s) }))
    .sort((a, b) => peakOf(a.v) - peakOf(b.v) || sum(b.s.sonAz) - sum(a.s.sonAz)), [mode]);
  const max = Math.max(...rows.map((r) => Math.max(...r.v)));
  const L = 190, CW = 62, RH = 22, T = 22, W = L + 12 * CW + 8, H = T + rows.length * RH + 6;
  const level = (v: number) => (v <= 0 ? 0 : 1 + Math.min(4, Math.floor(4 * Math.sqrt(v / max) + 0.0001)));
  return (
    <figure className="chart bd-heat">
      <div className="bd-heat__scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={tr(language, "heatAria", "Records in Sonora and Arizona by species and month")}>
          {MONTHS.map((m) => <text key={m} x={L + (m - 0.5) * CW} y={14} textAnchor="middle" className="axis">{monthName(m, language, "short").slice(0, 3)}</text>)}
          {rows.map(({ s, v }, i) => (
            <g key={s.id}>
              <text x={L - 8} y={T + i * RH + 14} textAnchor="end" className="axis bd-heat__name" onClick={() => onPick(s.id)}>{spName(s, language)}</text>
              {v.map((x, k) => {
                const text = tr(language, "heatReadout", "{s}, {m}: {n} records in Sonora ({so}) and Arizona ({az}); {r} per 10,000 bird records", {
                  s: spName(s, language), m: monthName(k + 1, language), n: num(s.sonAz[k], language), so: num(s.sonora[k], language), az: num(s.arizona[k], language), r: num(sonAzRate(s)[k], language, 1),
                });
                return <rect key={k} x={L + k * CW + 1} y={T + i * RH + 1} width={CW - 2} height={RH - 2} rx={2} className={`bd-heat__cell bd-h${level(x)}`}
                  tabIndex={0} role="img" aria-label={text} onClick={() => onPick(s.id)}
                  onMouseEnter={() => setHover(text)} onMouseLeave={() => setHover("")} onFocus={() => setHover(text)} onBlur={() => setHover("")} />;
              })}
            </g>
          ))}
        </svg>
      </div>
      <p className="readout" aria-live="polite">{hover || tr(language, "heatHint", "Hover or focus a cell to read it; click a species to map it.")}</p>
    </figure>
  );
}

/* ---------- ranking ---------- */
type Key = "name" | "iucn" | "shiftKm" | "total" | "americas" | "sonAz";
const IUCN_RANK: Record<Iucn, number> = { CR: 5, EN: 4, VU: 3, NT: 2, LC: 1, DD: 0 };
export function RankingTable({ selected, onPick, language }: { selected: string; onPick: (id: string) => void; language: string }) {
  const [sort, setSort] = useState<{ key: Key; desc: boolean }>({ key: "shiftKm", desc: true });
  const val = (s: Species, k: Key): string | number => {
    switch (k) {
      case "name": return spName(s, language);
      case "iucn": return IUCN_RANK[s.iucnStatus];
      case "shiftKm": return s.shiftKm ?? -1;
      case "total": return s.total;
      case "americas": return s.regionPct.americas;
      default: return sum(s.sonAz);
    }
  };
  const rows = [...SPECIES].sort((a, b) => {
    const x = val(a, sort.key), y = val(b, sort.key);
    const d = typeof x === "string" ? x.localeCompare(y as string, language) : (x as number) - (y as number);
    return (sort.desc ? -d : d) || b.total - a.total;
  });
  const COLS: [Key, string, string, boolean][] = [
    ["name", "colSpecies", "Species", false], ["iucn", "colIucn", "IUCN", true], ["shiftKm", "colShift", "Seasonal shift, km", true],
    ["total", "colRecords", "GBIF records", true], ["americas", "colAmericas", "In the Americas", true], ["sonAz", "colSonAz", "Sonora + Arizona", true],
  ];
  const click = (k: Key, numeric: boolean) => setSort((s) => (s.key === k ? { key: k, desc: !s.desc } : { key: k, desc: numeric }));
  return (
    <div>
      <div className="lp-table-wrap">
        <table className="lp-table fw-table">
          <thead><tr>
            <th scope="col" className="num">#</th>
            {COLS.map(([k, key, en, numeric]) => (
              <th key={k} scope="col" className={numeric ? "num" : ""} aria-sort={sort.key === k ? (sort.desc ? "descending" : "ascending") : "none"}>
                <button type="button" className="fw-sort" onClick={() => click(k, numeric)}>{tr(language, key, en)}{sort.key === k ? (sort.desc ? " ↓" : " ↑") : ""}</button>
              </th>
            ))}
          </tr></thead>
          <tbody>
            {rows.map((s, i) => (
              <tr key={s.id} className={s.id === selected ? "on fw-tr--hl" : ""}>
                <td className="num">{i + 1}</td>
                <th scope="row"><button type="button" className="ds-link" onClick={() => onPick(s.id)}>{spName(s, language)}</button> <small className="bd-sci"><i>{s.sciName}</i></small></th>
                <td className="num"><span className="bd-badge" style={{ background: IUCN_COLOR[s.iucnStatus] }} title={iucnLabel(s.iucnStatus, language)}>{s.iucnStatus}</span></td>
                <td className="num">{s.shiftKm == null ? "—" : num(s.shiftKm, language)}</td>
                <td className="num">{num(s.total, language)}</td>
                <td className="num">{pc(s.regionPct.americas, language)}</td>
                <td className="num">{num(sum(s.sonAz), language)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lp-small">{tr(language, "tableNote", "Seasonal shift: how far the median latitude of a species' GBIF records moves between months (months with at least 50 records), in kilometres along a meridian. It measures where records are, not tracked birds, and observers are unevenly spread, so it is a lower, biased bound on the distance flown. Population trends are missing: the IUCN API needs a token.")}</p>
    </div>
  );
}

/* ---------- Arctic tern: literature route (no Movebank track) ---------- */
export function TrackPlayer({ species, month, playing, onPlayTern, onMonth, tern, language }: {
  species: Species; month: number; playing: boolean; onPlayTern: () => void; onMonth: (m: number) => void;
  tern: { egevang: number; fijn: number; fijnSd: number; days: number; nE: number; nF: number }; language: string;
}) {
  const [hover, setHover] = useState("");
  const at = BY_ID.get("arctic-tern")!;
  const series = species.id === at.id ? [at] : [at, species];
  const W = 560, H = 210, L = 40, R = 12, T = 10, B = 24;
  const x = (m: number) => L + ((m - 1) / 11) * (W - L - R), y = (lat: number) => T + ((90 - lat) / 180) * (H - T - B);
  return (
    <div className="bd-track">
      <figure className="chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={tr(language, "trackAria", "Median latitude of GBIF records by month")}>
          {[60, 30, 0, -30, -60].map((l) => (
            <g key={l}><line x1={L} x2={W - R} y1={y(l)} y2={y(l)} className={l === 0 ? "bd-eq" : "grid"} />
              <text x={L - 6} y={y(l) + 4} textAnchor="end" className="axis">{l}°</text></g>
          ))}
          <line x1={x(month)} x2={x(month)} y1={T} y2={H - B} className="bd-now" />
          {MONTHS.map((m) => <text key={m} x={x(m)} y={H - 6} textAnchor="middle" className="axis bd-mtick" onClick={() => onMonth(m)}>{monthName(m, language, "short").slice(0, 3)}</text>)}
          {series.map((s, k) => {
            const pts = s.medLat.map((v, i) => (v == null ? null : [x(i + 1), y(v)] as [number, number]));
            const segs: [number, number][][] = [];
            pts.forEach((p) => { if (!p) segs.push([]); else { if (!segs.length) segs.push([]); segs[segs.length - 1].push(p); } });
            return (
              <g key={s.id} className={k === 0 ? "bd-tern" : "bd-other"}>
                {segs.filter((g) => g.length > 1).map((g, j) => <polyline key={j} points={g.map((p) => p.join(",")).join(" ")} />)}
                {s.medLat.map((v, i) => v == null ? null : (
                  <circle key={i} cx={x(i + 1)} cy={y(v)} r={i + 1 === month ? 5 : 3} tabIndex={0} role="img"
                    aria-label={`${spName(s, language)}, ${monthName(i + 1, language)}: ${num(v, language, 1)}°`}
                    onMouseEnter={() => setHover(`${spName(s, language)}, ${monthName(i + 1, language)}: ${num(v, language, 1)}° · ${num(s.monthly[i], language)} ${tr(language, "records", "records")}`)}
                    onMouseLeave={() => setHover("")} onFocus={() => setHover(`${spName(s, language)}, ${monthName(i + 1, language)}: ${num(v, language, 1)}°`)} onBlur={() => setHover("")} />
                ))}
              </g>
            );
          })}
        </svg>
        <figcaption className="legend">
          <span><i style={{ background: "var(--copper)" }} />{spName(at, language)}</span>
          {series.length > 1 && <span><i style={{ background: "var(--accent)" }} />{spName(species, language)}</span>}
        </figcaption>
        <p className="readout" aria-live="polite">{hover || tr(language, "trackHint", "Median latitude of each month's GBIF records (months with at least 50). Hover a point to read it.")}</p>
      </figure>
      <aside className="lp-side">
        <button type="button" className={`bd-play${playing && species.id === at.id ? " on" : ""}`} onClick={onPlayTern}>
          {playing && species.id === at.id ? tr(language, "pauseTern", "❚❚ Pause the tern's year") : tr(language, "playTern", "▶ Play the Arctic tern's year on the map")}
        </button>
        <ul className="ds-facts">
          <li>{tr(language, "tern1", "Geolocators on {n} Arctic terns from Greenland and Iceland showed more than {km} km a year for some birds (Egevang et al. 2010).", { n: tern.nE, km: num(tern.egevang, language) })}</li>
          <li>{tr(language, "tern2", "{n} terns from the Netherlands flew about {km} ± {sd} km in their {d} days away, via the Indian Ocean to Wilkes Land, Antarctica (Fijn et al. 2013).", { n: tern.nF, km: num(tern.fijn, language), sd: num(tern.fijnSd, language), d: tern.days })}</li>
          <li>{tr(language, "tern3", "GBIF records alone shift {km} km in median latitude: they show where people see terns, mostly in northern Europe, not the open-ocean route.", { km: num(at.shiftKm ?? 0, language) })}</li>
        </ul>
        <p className="lp-small">{tr(language, "trackPending", "No Movebank track is drawn: downloads need an account and each study's licence. Pending (Sprint 2 issue).")}</p>
      </aside>
    </div>
  );
}

/* ---------- Day 010 link ---------- */
export function ConnectingDays({ v, language }: { v: Record<string, string | number>; language: string }) {
  return (
    <section className="card lp-panel bd-connect">
      <div className="card__head"><div>
        <p className="mono lp-eyebrow">{tr(language, "connEyebrow", "Connecting days")}</p>
        <h2>{tr(language, "connTitle", "Migrants and the bright skies of Day 010")}</h2>
        <p className="lp-sub">{tr(language, "connLead", "Many migratory birds travel at night, and bright lights affect how birds orient (Horton et al. 2019). Day 010 measured where skies are bright; here are the same places seen through bird records.")}</p>
      </div></div>
      <ul className="ds-facts">
        <li>{tr(language, "conn1", "Sonora and Arizona hold {saBirds} bird records of all species in GBIF with these filters, {ratio} times as many in Arizona as in Sonora; Day 010's Globe at Night counts show the same imbalance ({az} sky observations in Arizona, {son} in Sonora).", v)}</li>
        <li>{tr(language, "conn2", "The songbirds (Passeriformes) in this sample ({night}) are recorded most often in Sonora–Arizona, relative to all bird records, in {peaks}. The same region holds cities that Day 010's atlas puts at {phx} mcd/m² of artificial sky brightness (Phoenix) and {tus} (Tucson), against {kp} at Kitt Peak.", v)}</li>
        <li>{tr(language, "conn3", "{pct} of Mexicans and {us} of people in the United States live under skies where the Milky Way is hidden (Day 010, Falchi et al. 2016). Whether that changes migration through Sonora is a hypothesis this page cannot test.", v)}</li>
      </ul>
      <p className="lp-small"><a href="#/day/10">{tr(language, "connLink", "Open Day 010: light pollution and dark skies →")}</a></p>
    </section>
  );
}

