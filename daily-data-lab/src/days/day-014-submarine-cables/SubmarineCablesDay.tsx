import StudyFacts from "../StudyFacts.jsx";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import {
  type Country, BY_ISO, CABLES, CAPTURED_AT, CHECKS, COUNTRIES, EVENTS, FAULTS, LENGTH_EDGES, OSM_BASE, REGIONS, TG, TG_FIRST, TG_LAST, TG_ROWS,
  binCounts, regionOf, sum,
} from "./data";
import { type BarRow, type Point, type Slice, BarChartCard, DonutCard, LineChartCard, ScatterCard } from "../day-006-food-waste/Charts";
import { Choropleth, CountryTable, EventsTimeline, KpiCard } from "./Panels";
import { tr, num, pc, fmtDate } from "./text";
import { CablesQuality, CablesQuestions, CablesSources } from "./Research";

export { REFS } from "./Research";

const REGION_COLOR = ["var(--ws-alphabet)", "var(--ws-abjad)", "var(--ws-abugida)", "var(--ws-syllabary)", "var(--ws-logo)", "var(--ws-featural)", "var(--ws-living)"];
const FAULT_COLOR: Record<string, string> = {
  Fishing: "var(--ws-abugida)", Anchor: "var(--ws-logo)", Component: "var(--ws-alphabet)", Abrasion: "var(--ws-abjad)", Geological: "var(--ws-featural)",
  "Dredge/drill/pipeline": "var(--ws-syllabary)", "Fish bite": "var(--ws-living)", Iceberg: "var(--ws-historic)", Other: "var(--ws-dim)", Unknown: "var(--ws-undec)",
};
const NATURAL = ["Abrasion", "Geological", "Iceberg"];

/** Spearman rank correlation (average ranks for ties). */
export function spearman(xs: number[], ys: number[]): number {
  const rank = (a: number[]) => {
    const idx = a.map((v, i) => [v, i] as const).sort((p, q) => p[0] - q[0]);
    const r = new Array<number>(a.length);
    for (let i = 0; i < idx.length;) {
      let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return r;
  };
  const rx = rank(xs), ry = rank(ys), n = xs.length, mx = sum(rx) / n, my = sum(ry) / n;
  const cov = sum(rx.map((v, i) => (v - mx) * (ry[i] - my))), vx = sum(rx.map((v) => (v - mx) ** 2)), vy = sum(ry.map((v) => (v - my) ** 2));
  return cov / Math.sqrt(vx * vy);
}

export default function SubmarineCablesDay() {
  const language: string = useLanguage();
  const [region, setRegion] = useState("all");
  const [family, setFamily] = useState(false);
  const inScope = useCallback((c: Country) => region === "all" || c.region === region, [region]);
  const list = useMemo(() => COUNTRIES.filter(inScope), [inScope]);
  const isoSet = useMemo(() => new Set(list.map((c) => c.iso)), [list]);
  const cables = useMemo(() => CABLES.filter((c) => region === "all" || c.countries.some((i) => isoSet.has(i))), [region, isoSet]);
  const intl = cables.filter((c) => c.international);
  const scope = region === "all" ? tr(language, "allRegions", "all regions") : region;

  // ---- recomputed values ----
  const tgFirst = TG_ROWS[0];
  const cagr = 100 * ((TG_LAST.systems / tgFirst.systems) ** (1 / (TG_LAST.year - tgFirst.year)) - 1);
  const growth = (100 * (TG_LAST.systems - TG_FIRST.systems)) / TG_FIRST.systems;
  const allIntl = CABLES.filter((c) => c.international).length;
  const coverage = (100 * allIntl) / TG_LAST.systems;
  const landIntl = sum(list.map((c) => c.osmLandingsIntl));
  const fewCables = list.filter((c) => c.osmCablesIntl === 1 || c.osmCablesIntl === 2);
  const fewAll = COUNTRIES.filter((c) => c.osmCablesIntl === 1 || c.osmCablesIntl === 2);
  const fault = (k: string) => FAULTS.rows.find((r) => r[0] === k)![1];
  const longest = intl[0] ?? cables[0];
  const scatterSet = list.filter((c) => c.osmCablesIntl > 0 && c.internetUsers != null);
  const rho = scatterSet.length >= 3 ? spearman(scatterSet.map((c) => c.osmCablesIntl), scatterSet.map((c) => c.internetUsers!)) : NaN;
  const allScatter = COUNTRIES.filter((c) => c.osmCablesIntl > 0 && c.internetUsers != null);
  const rhoAll = spearman(allScatter.map((c) => c.osmCablesIntl), allScatter.map((c) => c.internetUsers!));

  const facts = [
    { title: tr(language, "f1Head", "The ocean's internet roads nearly doubled"), text: tr(language, "f1", "TeleGeography's map showed {a} cable systems in 2018 and shows {b} in 2026, {g} more. The places where they come ashore grew from {c} to {d}.", { a: TG_FIRST.systems, b: TG_LAST.systems, g: pc(growth, language), c: num(TG_FIRST.stations!, language), d: num(TG_LAST.stations!, language) }) },
    { title: tr(language, "f2Head", "Fishing breaks more cables than sharks"), text: tr(language, "f2", "Of {n} recorded cable faults, fishing gear caused {f} and ship anchors {a}. Fish bites, sharks included, caused only {b}.", { n: num(FAULTS.records, language), f: pc(fault("Fishing"), language, 1), a: pc(fault("Anchor"), language, 1), b: pc(fault("Fish bite"), language, 1) }) },
    { title: tr(language, "f3Head", "A volcano can cut a country off"), text: tr(language, "f3", "In January 2022 an undersea eruption broke Tonga's international cable. For about five weeks the islands relied on satellite links.") },
  ];

  // ---- charts ----
  const growthSeries = [
    { key: "systems", label: tr(language, "seriesSystems", "Systems"), color: "var(--ws-alphabet)", bold: true, points: TG_ROWS.map((r) => [r.year, r.systems] as [number, number]) },
    { key: "stations", label: tr(language, "seriesStations", "Landing stations"), color: "var(--ws-abugida)", points: TG_ROWS.filter((r) => r.stations != null).map((r) => [r.year, r.stations!] as [number, number]) },
  ];
  const topRows: BarRow[] = [...list].filter((c) => c.osmLandings > 0).sort((a, b) => b.osmLandingsIntl - a.osmLandingsIntl || b.osmLandings - a.osmLandings).slice(0, 20).map((c) => ({
    id: c.iso, label: c.country, segments: [c.osmLandingsIntl], faded: c.osmLandingsIntl === 0,
    readout: tr(language, "topReadout", "{c}: {i} landing points of international cables, {a} landing points in all (OSM)", { c: c.country, i: c.osmLandingsIntl, a: c.osmLandings }),
  }));
  const fewRows: BarRow[] = [...fewCables].sort((a, b) => (b.population ?? 0) - (a.population ?? 0)).map((c) => ({
    id: c.iso, label: c.country, segments: c.osmCablesIntl === 1 ? [(c.population ?? 0) / 1e6, 0] : [0, (c.population ?? 0) / 1e6],
    readout: tr(language, "fewReadout", "{c}: {n} mapped international cable(s) ({names}); population {p}", {
      c: c.country, n: c.osmCablesIntl, p: c.population == null ? "—" : num(c.population, language),
      names: CABLES.filter((x) => x.international && x.countries.includes(c.iso)).map((x) => x.name ?? tr(language, "unnamed", "unnamed")).join(", "),
    }),
  }));
  const lenCounts = (arr: typeof cables) => binCounts(arr.map((c) => c.lengthKm), LENGTH_EDGES);
  const lenI = lenCounts(intl), lenD = lenCounts(cables.filter((c) => !c.international));
  const binLabel = (i: number) => (i < LENGTH_EDGES.length - 1 ? `${num(LENGTH_EDGES[i], language)}–${num(LENGTH_EDGES[i + 1], language)} km` : `≥ ${num(LENGTH_EDGES[i], language)} km`);
  const lenRows: BarRow[] = LENGTH_EDGES.map((_, i) => ({
    id: String(i), label: binLabel(i), segments: [lenI[i], lenD[i]],
    readout: tr(language, "lenReadout", "{b}: {i} international and {d} domestic cables (mapped length in OSM)", { b: binLabel(i), i: lenI[i], d: lenD[i] }),
  }));
  const dated = cables.filter((c) => c.year != null);
  const periods = Array.from({ length: (2025 - 1985) / 5 + 1 }, (_, i) => 1985 + i * 5);
  const yearRows: BarRow[] = periods.map((p) => {
    const inP = dated.filter((c) => c.year! >= p && c.year! < p + 5);
    const i = inP.filter((c) => c.international).length;
    return { id: String(p), label: `${p}–${p + 4}`, segments: [i, inP.length - i],
      readout: tr(language, "yearReadout", "{p}–{q}: {n} cables entered service ({names})", { p, q: p + 4, n: inP.length, names: inP.slice(0, 6).map((c) => `${c.name ?? "—"} ${c.year}`).join(", ") || "—" }) };
  }).filter((r) => r.segments[0] + r.segments[1] > 0);
  const faultSlices: Slice[] = FAULTS.rows.map(([k, v]) => ({
    key: k, label: tr(language, `fault_${k.replace(/\W/g, "")}`, k), value: v, color: FAULT_COLOR[k],
    readout: tr(language, "faultReadout", "{k}: {v} of {n} faults, {s}", { k: tr(language, `fault_${k.replace(/\W/g, "")}`, k), v: pc(v, language, 1), n: num(FAULTS.records, language), s: FAULTS.span }),
  }));
  const regionIdx = (r: string | null) => Math.max(0, REGIONS.indexOf(r ?? ""));
  const topScatter = new Set([...scatterSet].sort((a, b) => b.osmCablesIntl - a.osmCablesIntl).slice(0, 4).map((c) => c.iso));
  const points: Point[] = scatterSet.map((c) => ({
    id: c.iso, label: c.country, x: c.osmCablesIntl, y: c.internetUsers!, color: REGION_COLOR[regionIdx(c.region) % REGION_COLOR.length], measured: c.osmCablesIntl > 2, highlight: topScatter.has(c.iso),
    readout: tr(language, "scatterReadout", "{c}: {n} mapped international cables, {u} of people online ({y})", { c: c.country, n: c.osmCablesIntl, u: pc(c.internetUsers!, language, 1), y: c.usersYear ?? "—" }),
  }));
  const xMax = Math.max(5, ...points.map((p) => p.x));
  const legendClasses = [tr(language, "cls0", "none mapped"), "1", "2–3", "4–9", "10+"];
  const mapValue = useCallback((c: Country) => c.osmLandingsIntl, []);

  const qv = {
    sys: TG_LAST.systems, st: num(TG_LAST.stations!, language), osm: CHECKS.cables, intl: allIntl, cov: pc(coverage, language),
    s0: tgFirst.systems, y0: tgFirst.year, s1: TG_LAST.systems, y1: TG_LAST.year, g: pc(cagr, language, 1), l0: num(TG_FIRST.stations!, language), l1: num(TG_LAST.stations!, language),
    per: num(TG_LAST.stations! / TG_LAST.systems, language, 1),
    rec: num(FAULTS.records, language), span: FAULTS.span, fish: pc(fault("Fishing"), language, 1), anchor: pc(fault("Anchor"), language, 1),
    nat: pc(sum(NATURAL.map(fault)), language, 1), unk: pc(fault("Unknown"), language, 1),
    n12: fewAll.length, one: fewAll.filter((c) => c.osmCablesIntl === 1).length, pop: num(sum(fewAll.map((c) => c.population ?? 0)) / 1e6, language) + " M",
    n: allScatter.length, rho: num(rhoAll, language, 2),
    eu: CABLES.filter((c) => c.international && c.countries.some((i) => regionOf(i) === "Europe & Central Asia")).length,
    fin: BY_ISO.get("FIN")?.osmLandings ?? 0, nzl: BY_ISO.get("NZL")?.osmLandings ?? 0,
  };

  const card = (id: string, eyebrow: string, title: string, lead: string, body: ReactNode, wide = false) => (
    <section className={`card lp-panel${wide ? " fw-wide" : ""}`} key={id}>
      <div className="card__head"><div>
        <p className="mono lp-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p className="lp-sub">{lead}</p>
      </div></div>
      {body}
    </section>
  );
  const barHint = tr(language, "barHint", "Hover or focus a row for details.");

  return (
    <div className="viz lp fw ws sc">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "regionLabel", "Region")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "regionLabel", "Region")}>
            <button type="button" role="radio" aria-checked={region === "all"} className={region === "all" ? "on" : ""} onClick={() => setRegion("all")}>{tr(language, "all", "All")}</button>
            {REGIONS.map((r, i) => (
              <button key={r} type="button" role="radio" aria-checked={region === r} className={region === r ? "on" : ""} onClick={() => setRegion(r)}>
                <span className="ws-dot" style={{ background: REGION_COLOR[i % REGION_COLOR.length] }} aria-hidden="true" />{tr(language, `reg_${r.replace(/\W/g, "")}`, r)}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className={`sc-family${family ? " on" : ""}`} aria-pressed={family} onClick={() => setFamily(!family)}>
          {family ? tr(language, "familyOff", "Show all charts") : tr(language, "familyOn", "Family mode")}
        </button>
        <p className="muted fw-scope">{tr(language, "scopeNote", "World Bank regions. The filter applies to OpenStreetMap and World Bank cards; TeleGeography totals, fault causes and events are global. OSM shows cables volunteers have mapped (extract of {d}), not an official inventory.", { d: fmtDate(CAPTURED_AT, language) })}</p>
        <button type="button" className="gw-reset" disabled={!(region !== "all")} onClick={() => setRegion("all")}>{tr(language, "reset", "Reset")}</button>
      </div>

      {/* Key numbers */}
      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiSystems", "Cable systems")} value={num(TG_LAST.systems, language)}
          note={tr(language, "kpiSystemsNote", "TeleGeography {y} map · {a} in 2018 (+{g})", { y: TG_LAST.year, a: TG_FIRST.systems, g: pc(growth, language) })} />
        <KpiCard label={tr(language, "kpiStations", "Landing stations")} value={num(TG_LAST.stations!, language)}
          note={tr(language, "kpiStationsNote", "TeleGeography {y} map · {a} in 2018", { y: TG_LAST.year, a: num(TG_FIRST.stations!, language) })} />
        <KpiCard label={tr(language, "kpiOsm", "International cables in OSM")} value={num(intl.length, language)}
          note={region === "all" ? tr(language, "kpiOsmNoteAll", "≈ {cov} of TeleGeography's {n} systems", { cov: pc(coverage, language), n: TG_LAST.systems })
            : tr(language, "kpiOsmNote", "{scope} · all regions: {all}, ≈ {cov} of TeleGeography's count", { scope, all: allIntl, cov: pc(coverage, language) })} />
        <KpiCard label={tr(language, "kpiLand", "Their landing points (OSM)")} value={num(landIntl, language)}
          note={tr(language, "kpiLandNote", "{scope} · {a} mapped landing points of any cable", { scope, a: num(sum(list.map((c) => c.osmLandings)), language) })} />
        <KpiCard label={tr(language, "kpiFew", "Countries on 1–2 cables")} value={num(fewCables.length, language)}
          note={tr(language, "kpiFewNote", "{scope} · as mapped in OSM ({one} on a single cable)", { scope, one: fewCables.filter((c) => c.osmCablesIntl === 1).length })} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {/* Map, shown in both modes */}
      {card("map", `A · ${tr(language, "mapEyebrow", "Where cables land")}`, tr(language, "mapTitle", "Landing points of international cables, as mapped in OSM"),
        tr(language, "mapLead", "Static map (Natural Earth 1:110m, Equal Earth projection). Shading counts OSM landing points used by a cable that reaches two or more countries; grey means none mapped, not none built."),
        <Choropleth value={mapValue} inScope={inScope} legend={legendClasses} language={language}
          ariaLabel={tr(language, "mapAria", "World map of OSM landing points of international cables by country")} hint={tr(language, "mapHint", "Hover or focus a country to read its counts.")} />, true)}

      {!family && (
        <div className="fw-grid">
          {card("growth", `B · ${tr(language, "growthEyebrow", "Growth")}`, tr(language, "growthTitle", "Cable systems and landing stations on TeleGeography's maps"),
            tr(language, "growthLead", "Published totals of each edition, {a}–{b}; each counts systems active, under construction or expected to be funded about two years ahead. Station totals are published from 2018 on. Global, not filtered.", { a: tgFirst.year, b: TG_LAST.year }),
            <LineChartCard series={growthSeries} yFmt={(v) => num(v, language)} xStep={2}
              ariaLabel={tr(language, "growthAria", "TeleGeography totals of cable systems and landing stations by map edition")} hint={tr(language, "lineHint", "Hover or focus a point to read it. Missing years had no published total.")} />, true)}

          {card("top", `C · ${tr(language, "topEyebrow", "Hubs")}`, tr(language, "topTitle", "Top 20 countries by landing points (OSM)"),
            tr(language, "topLead", "Landing points of international cables in {scope}; faded rows have only domestic cables mapped. Finland has {fin} mapped landing points in all, mostly lake and archipelago links.", { scope, fin: BY_ISO.get("FIN")?.osmLandings ?? 0 }),
            topRows.length ? <BarChartCard rows={topRows} colors={["var(--ws-bar)"]} labelWidth={170} fmt={(v) => num(v, language)}
              ariaLabel={tr(language, "topAria", "Countries by OSM landing points of international cables")} hint={barHint} /> : <p className="muted">{tr(language, "none", "Nothing mapped here.")}</p>)}

          {card("few", `D · ${tr(language, "fewEyebrow", "Few links")}`, tr(language, "fewTitle", "Countries with only one or two international cables (OSM)"),
            tr(language, "fewLead", "{n} countries and territories in {scope}, by population (millions). A short list in OSM can mean few cables or few mappers: check before concluding.", { n: fewCables.length, scope }),
            fewRows.length ? <BarChartCard rows={fewRows} colors={["var(--ws-logo)", "var(--ws-featural)"]} legend={[tr(language, "oneCable", "1 cable"), tr(language, "twoCables", "2 cables")]}
              labelWidth={170} scroll fmt={(v) => num(v, language, v < 10 ? 1 : 0)} ariaLabel={tr(language, "fewAria", "Countries with one or two mapped international cables, by population")} hint={barHint} />
              : <p className="muted">{tr(language, "none", "Nothing mapped here.")}</p>)}

          {card("len", `E · ${tr(language, "lenEyebrow", "Length")}`, tr(language, "lenTitle", "Cables by mapped length"),
            tr(language, "lenLead", "Geodesic length of each cable's OSM geometry in {scope}. Most mapped cables are short domestic links; the longest international one is {c} at {k} km (often only part of a route is mapped).", { scope, c: longest?.name ?? "—", k: longest ? num(longest.lengthKm, language) : "—" }),
            <BarChartCard rows={lenRows} colors={["var(--ws-bar)", "var(--ws-historic)"]} legend={[tr(language, "intl", "International"), tr(language, "domestic", "Domestic")]}
              labelWidth={130} fmt={(v) => num(v, language)} ariaLabel={tr(language, "lenAria", "Histogram of mapped cable length")} hint={barHint} />)}

          {card("year", `F · ${tr(language, "yearEyebrow", "Ready for service")}`, tr(language, "yearTitle", "Cables by year in service"),
            tr(language, "yearLead", "{n} of {t} cables in {scope} have a year: Wikidata service entry, else inception, else OSM start_date. Five-year periods.", { n: dated.length, t: cables.length, scope }),
            yearRows.length ? <BarChartCard rows={yearRows} colors={["var(--ws-bar)", "var(--ws-historic)"]} legend={[tr(language, "intl", "International"), tr(language, "domestic", "Domestic")]}
              labelWidth={110} fmt={(v) => num(v, language)} ariaLabel={tr(language, "yearAria", "Cables by five-year period of entry into service")} hint={barHint} />
              : <p className="muted">{tr(language, "none", "Nothing mapped here.")}</p>)}

          {card("faults", `G · ${tr(language, "faultEyebrow", "What breaks them")}`, tr(language, "faultTitle", "Cable faults by cause"),
            tr(language, "faultLead", "{n} fault records, {s}, from Carter et al. (2009), Figure 7.4 (Tyco Telecommunications data). Shares as printed; they add to 100.1% by rounding. Global.", { n: num(FAULTS.records, language), s: FAULTS.span }),
            <DonutCard slices={faultSlices} center={pc(fault("Fishing") + fault("Anchor"), language)} centerNote={tr(language, "faultCenter", "fishing + anchors")}
              ariaLabel={tr(language, "faultAria", "Share of cable faults by cause")} hint={tr(language, "donutHint", "Hover or focus a slice to read it.")} />)}

          {card("scatter", `H · ${tr(language, "scEyebrow", "Cables and access")}`, tr(language, "scTitle", "Mapped cables against people online"),
            tr(language, "scLead", "{n} countries in {scope} with at least one mapped international cable. Spearman's ρ = {r} (all regions: {ra}). Faded: one or two cables. A description, not a cause.", { n: scatterSet.length, scope, r: Number.isFinite(rho) ? num(rho, language, 2) : "—", ra: num(rhoAll, language, 2) }),
            <div className="ws-scroll"><ScatterCard points={points} fits={[]} xDomain={[0, xMax]} yDomain={[0, 100]} xLabel={tr(language, "scX", "International cables (OSM)")} yLabel={tr(language, "scY", "People online (%)")}
              legend={REGIONS.filter((r) => scatterSet.some((c) => c.region === r)).map((r) => ({ label: tr(language, `reg_${r.replace(/\W/g, "")}`, r), color: REGION_COLOR[REGIONS.indexOf(r) % REGION_COLOR.length] }))}
              ariaLabel={tr(language, "scAria", "Scatter of mapped international cables and internet users by country")} hint={tr(language, "scHint", "Hover or focus a dot. Labelled: the four countries with most cables.")} /></div>, true)}
        </div>
      )}

      {/* Events, shown in both modes */}
      {card("events", `I · ${tr(language, "evEyebrow", "Events")}`, tr(language, "evTitle", "Two documented disruptions"),
        tr(language, "evLead", "Only events with a published source are listed. Countries named by the source."),
        <EventsTimeline events={EVENTS} language={language} />)}

      {!family && (
        <>
          {card("table", `J · ${tr(language, "tableEyebrow", "Every country")}`, tr(language, "tableTitle", "{n} countries and territories, sortable", { n: list.length }),
            tr(language, "tableLead", "OSM counts next to World Bank data. A dash means no World Bank value for 2019–2024."),
            <CountryTable list={list} language={language} />)}

          <CablesQuestions language={language} v={qv} />

          <section className="card takeaways">
            <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
            <ul>
              <li><strong>{tr(language, "t1Head", "The network keeps growing.")}</strong> {tr(language, "t1", "TeleGeography's totals rose from {a} systems in {ya} to {b} in {yb}, {g} a year on average.", { a: tgFirst.systems, ya: tgFirst.year, b: TG_LAST.systems, yb: TG_LAST.year, g: pc(cagr, language, 1) })}</li>
              <li><strong>{tr(language, "t2Head", "OSM is a sample.")}</strong> {tr(language, "t2", "It maps {i} international cables, ≈ {c} of TeleGeography's count, and {e} of them touch Europe & Central Asia.", { i: allIntl, c: pc(coverage, language), e: qv.eu })}</li>
              <li><strong>{tr(language, "t3Head", "People break cables more than nature.")}</strong> {tr(language, "t3", "Fishing and anchors caused {h} of recorded faults; abrasion, geology and icebergs {n}.", { h: pc(fault("Fishing") + fault("Anchor"), language, 1), n: pc(sum(NATURAL.map(fault)), language, 1) })}</li>
              <li><strong>{tr(language, "t4Head", "More cables, more people online, loosely.")}</strong> {tr(language, "t4", "Across {n} countries the rank correlation is {r}; mapping effort and income confound it.", { n: allScatter.length, r: num(rhoAll, language, 2) })}</li>
            </ul>
          </section>

          <CablesQuality language={language} v={{
            base: OSM_BASE.replace("T", " ").replace("Z", " UTC"), ways: CHECKS.osmWays, rels: CHECKS.osmRelations, power: CHECKS.powerWaysDropped, cables: CHECKS.cables,
            noland: CHECKS.cablesNoLanding, km: CHECKS.landKm, merge: CHECKS.mergeKm, ends: num(CHECKS.endpoints, language), landEnds: num(CHECKS.landingEndpoints, language),
            land: CHECKS.landings, landIntl: CHECKS.landingsIntl, withYear: CHECKS.cablesWithYear, nTg: TG_ROWS.length, wb: CHECKS.wbCountries,
          }} />
        </>
      )}

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "Everything is computed at build time into one JSON; the page calls no API. TeleGeography's cable dataset is licensed, so only the totals it publishes for each map edition are used. Cables come from OpenStreetMap through the Overpass API: telecom lines tagged as submarine or under water, power cables removed, ways grouped into cables by Wikidata link, cable relation or name. A landing point is a cable endpoint within {km} km of a Natural Earth country; points closer than {m} km are merged. A cable is international when its landing points fall in two or more countries.", { km: CHECKS.landKm, m: CHECKS.mergeKm })}</p>
          <p>{tr(language, "method2", "OSM coverage is uneven: it reflects where volunteers and imports (Finland's SYKE, New Zealand's LINZ charts) have mapped, so counts are lower bounds and rankings partly measure mapping effort. Internet users are the World Bank's most recent IT.NET.USER.ZS value (2019–2024), population SP.POP.TOTL. Fault shares come from one industry database (1959–2006) published by Carter et al. (2009).")}</p>
        </div>
        <p className="method__sources">
          {tr(language, "sources", "Attribution")}:{" "}
          <a href="https://www.openstreetmap.org/copyright" rel="noopener">© OpenStreetMap contributors</a> (ODbL)
          {" · "}<a href={TG.url} rel="noopener">TeleGeography</a> ({tr(language, "tgNote", "published totals only")})
          {" · "}<a href="https://data.worldbank.org/" rel="noopener">World Bank</a> (CC BY 4.0)
          {" · "}<a href="https://github.com/nvkelso/natural-earth-vector" rel="noopener">Natural Earth</a> ({tr(language, "pd", "public domain")})
          {" · "}<a href="https://www.wikidata.org/" rel="noopener">Wikidata</a> (CC0)
          {" · "}<a href="https://digitallibrary.un.org/record/681380" rel="noopener">ICPC/UNEP-WCMC 2009</a>
        </p>
        <CablesSources checkedOn={fmtDate("2026-12-02", language)} language={language} />
      </section>
    </div>
  );
}
