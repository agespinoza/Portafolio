import StudyFacts from "../StudyFacts.jsx";
import { useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import { COUNTRIES, EVENTS, SOURCES, TOTALS } from "./data";
import { type BarRow, BarChartCard, LineChartCard } from "../day-006-food-waste/Charts";
import { KpiCard } from "../day-005-endangered-languages/Panels";
import { tr, num } from "./text";

export const REFS: { text: string; doi?: string; url?: string }[] = [
  { text: "TeleGeography (2026). Global Submarine Cable Map.", url: "https://www.telegeography.com/research-services/global-submarine-cable-map" },
  { text: "World Bank (2026). Individuals using the Internet (% of population), IT.NET.USER.ZS, and Population, total, SP.POP.TOTL. CC BY 4.0.", url: "https://data.worldbank.org/indicator/IT.NET.USER.ZS" },
  { text: "Carter, L., Burnett, D., Drew, S., et al. (2009). Submarine Cables and the Oceans: Connecting the World. UNEP-WCMC Biodiversity Series No. 31. Cambridge: UNEP World Conservation Monitoring Centre / ICPC." },
  { text: "Starosielski, N. (2015). The Undersea Network. Durham, NC: Duke University Press." },
  { text: "Bischof, Z. S., Fontugne, R., & Bustamante, F. E. (2018). Untangling the world-wide mesh of undersea cables. Proceedings of the 17th ACM Workshop on Hot Topics in Networks (HotNets).", doi: "10.1145/3286062.3286074" },
  { text: "Speidel, U. (2022). When volcanoes go bang, submarine cables do … what? APNIC Blog, 1 March 2022.", url: "https://blog.apnic.net/2022/03/01/when-volcanoes-go-bang-submarine-cables-do-what/" },
  { text: "Cloudflare (2024). Q1 2024 Internet disruption summary. Cloudflare Blog.", url: "https://blog.cloudflare.com/q1-2024-internet-disruption-summary/" },
];

type SortKey = "country" | "region" | "internetUsers" | "population" | "online";
const BAR = "var(--ws-bar)";

export default function SubmarineCablesDay() {
  const language: string = useLanguage();
  const [region, setRegion] = useState("all");
  const [key, setKey] = useState<SortKey>("online");
  const [asc, setAsc] = useState(false);

  const regions = useMemo(() => [...new Set(COUNTRIES.map((c) => c.region))], []);
  const list = useMemo(() => COUNTRIES.filter((c) => region === "all" || c.region === region), [region]);
  const scope = region === "all" ? tr(language, "allRegions", "all regions") : region;

  const rows = useMemo(() => list.map((c) => ({ ...c, online: (c.population * c.internetUsers) / 100 })), [list]);
  const sorted = useMemo(() => [...rows].sort((a, b) => {
    const x = a[key], y = b[key];
    const c = typeof x === "string" ? x.localeCompare(String(y), language) : x - (y as number);
    return asc ? c : -c;
  }), [rows, key, asc, language]);

  const sys18 = TOTALS.y2018.systems, st18 = TOTALS.y2018.stations;
  const sys26 = TOTALS.y2026.systems, st26 = TOTALS.y2026.stations;
  const growth = (100 * (sys26 - sys18)) / sys18;
  const popSum = rows.reduce((a, c) => a + c.population, 0);
  const onlineSum = rows.reduce((a, c) => a + c.online, 0);
  const onlinePct = (100 * onlineSum) / popSum;
  const byRegion = [...new Set(COUNTRIES.map((c) => c.region))].map((r) => {
    const m = COUNTRIES.filter((c) => c.region === r);
    return { region: r, pct: (100 * m.reduce((a, c) => a + (c.population * c.internetUsers) / 100, 0)) / m.reduce((a, c) => a + c.population, 0) };
  }).sort((a, b) => b.pct - a.pct);

  const facts = [
    { title: tr(language, "f1Head", "Nearly double in eight years"), text: tr(language, "f1", "TeleGeography counted {a} systems and {b} landing stations in 2018. In 2026 it counts {c} and {d}.", { a: sys18, b: num(st18, language), c: sys26, d: num(st26, language) }) },
    { title: tr(language, "f2Head", "A volcano can cut a country off"), text: tr(language, "f2", "After the January 2022 eruption, Tonga's international cable was down for about five weeks and the country relied on satellite links (APNIC).") },
    { title: tr(language, "f3Head", "Cables run through ship traffic"), text: tr(language, "f3", "In February 2024 three Red Sea cables were damaged, believed to be by the anchor of a ship hit by a missile (Cloudflare Radar).") },
  ];

  const growthSeries = [
    { key: "systems", label: tr(language, "kpiSystemsLabel", "Systems"), color: "var(--ws-alphabet)", bold: true, points: [[2018, sys18], [2026, sys26]] as [number, number][] },
    { key: "stations", label: tr(language, "kpiStationsLabel", "Landing stations"), color: "var(--ws-abugida)", points: [[2018, st18], [2026, st26]] as [number, number][] },
  ];

  const countryRows: BarRow[] = [...rows].sort((a, b) => b.online - a.online).slice(0, 20).map((c) => ({
    id: c.iso, label: c.country, segments: [c.online / 1e6],
    readout: tr(language, "countryReadout", "{c}: {n} million people online ({u}% of {p} million)", { c: c.country, n: num(c.online / 1e6, language, 1), u: num(c.internetUsers, language, 1), p: num(c.population / 1e6, language, 1) }),
  }));
  const regionRows: BarRow[] = byRegion.map((r) => ({
    id: r.region, label: r.region, segments: [r.pct],
    readout: tr(language, "regionReadout", "{r}: {u}% of people online", { r: r.region, u: num(r.pct, language, 1) }),
  }));

  const head = (k: SortKey, label: string, isNum = false) => (
    <th scope="col" className={isNum ? "num" : undefined} aria-sort={key === k ? (asc ? "ascending" : "descending") : "none"}>
      <button type="button" className="ws-sort" onClick={() => { if (key === k) setAsc(!asc); else { setKey(k); setAsc(k === "country" || k === "region"); } }}>
        {label}{key === k ? (asc ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );

  return (
    <div className="viz lp fw ws">
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "regionLabel", "Region")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "regionLabel", "Region")}>
            <button type="button" role="radio" aria-checked={region === "all"} className={region === "all" ? "on" : ""} onClick={() => setRegion("all")}>{tr(language, "allRegionsCap", "All")}</button>
            {regions.map((r) => (
              <button key={r} type="button" role="radio" aria-checked={region === r} className={region === r ? "on" : ""} onClick={() => setRegion(r)}>{r}</button>
            ))}
          </div>
        </div>
        <p className="muted fw-scope">{tr(language, "scopeNote", "System and station totals are TeleGeography's published figures. People online and population come from the World Bank (most recent value, 2019–2025).")}</p>
        {region !== "all" && <button type="button" className="gw-reset" onClick={() => setRegion("all")}>{tr(language, "reset", "Reset")}</button>}
      </div>

      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiSystemsLabel", "Cable systems")} value={num(sys26, language)}
          note={tr(language, "kpiSystemsNote", "TeleGeography, 2026 · {n} in 2018", { n: sys18 })} />
        <KpiCard label={tr(language, "kpiStationsLabel", "Landing stations")} value={num(st26, language)}
          note={tr(language, "kpiStationsNote", "TeleGeography, 2026 · {n} in 2018", { n: num(st18, language) })} />
        <KpiCard label={tr(language, "kpiGrowthLabel", "Growth since 2018")} value={`+${num(growth, language)}%`}
          note={tr(language, "kpiGrowthNote", "systems, {a} → {b}", { a: sys18, b: sys26 })} />
        <KpiCard label={tr(language, "kpiPerSystem", "Stations per system")} value={num(st26 / sys26, language, 1)}
          note={tr(language, "kpiPerSystemNote", "{s} stations over {n} systems", { s: num(st26, language), n: sys26 })} />
        <KpiCard label={tr(language, "kpiOnlineLabel", "People online")} value={`${num(onlinePct, language, 1)}%`}
          note={tr(language, "kpiOnlineNote", "{n} million of {p} million · World Bank · {s}", { n: num(onlineSum / 1e6, language), p: num(popSum / 1e6, language), s: scope })} />
            </section>

      <StudyFacts facts={facts} language={language} />

      <div className="fw-grid">
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">A · {tr(language, "growthEyebrow", "Growth")}</p>
            <h2>{tr(language, "growthTitle", "Systems and landing stations, 2018 and 2026")}</h2>
          </div></div>
          <LineChartCard series={growthSeries} yFmt={(v) => num(v, language)} xStep={8}
            ariaLabel={tr(language, "growthAria", "TeleGeography totals of cable systems and landing stations in 2018 and 2026")}
            hint={tr(language, "lineHint", "Hover or focus a point to read it.")} />
        </section>

        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">B · {tr(language, "countriesEyebrow", "Demand")}</p>
            <h2>{tr(language, "chartCountriesTitle", "Top 20 countries by people online (millions)")}</h2>
            <p className="muted">{scope}</p>
          </div></div>
          <BarChartCard rows={countryRows} colors={[BAR]} fmt={(v) => num(v, language)} scroll
            ariaLabel={tr(language, "chartCountriesAria", "People online by country, in millions")} hint={tr(language, "barHint", "Hover or focus a bar to read it.")} />
        </section>

        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">C · {tr(language, "regionEyebrow", "Regions")}</p>
            <h2>{tr(language, "chartRegionTitle", "People online by World Bank region (%)")}</h2>
          </div></div>
          <BarChartCard rows={regionRows} colors={[BAR]} fmt={(v) => num(v, language, 1)} labelWidth={170}
            ariaLabel={tr(language, "chartRegionAria", "Share of people online by region")} hint={tr(language, "barHint", "Hover or focus a bar to read it.")} />
        </section>
      </div>

      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">D · {tr(language, "eventsEyebrow", "Events")}</p>
          <h2>{tr(language, "chartEventsTitle", "Two documented disruptions")}</h2>
        </div></div>
        <ol className="sc-events">
          {EVENTS.map((e) => (
            <li key={e.date}>
              <span className="mono">{e.date}</span>
              <h3>{e.event}</h3>
              <p>{e.cause}. {e.cableNames.join(", ")} · {e.affectedCountries.join(", ")}. {e.downtime ?? e.affectedServices}.</p>
              <p className="lp-small"><a href={e.source} target="_blank" rel="noopener">{e.sourceType}</a></p>
            </li>
          ))}
        </ol>
      </section>

      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">E · {tr(language, "tableEyebrow", "Table")}</p>
          <h2>{tr(language, "tableTitle", "Countries compared")}</h2>
        </div></div>
        <div className="lp-table-wrap">
          <table className="lp-table">
            <thead><tr>
              {head("country", tr(language, "colCountry", "Country"))}
              {head("region", tr(language, "colRegion", "Region"))}
              {head("internetUsers", tr(language, "colInternet", "Online (%)"), true)}
              {head("population", tr(language, "colPop", "Population"), true)}
              {head("online", tr(language, "colOnline", "People online"), true)}
            </tr></thead>
            <tbody>
              {sorted.map((c) => (
                <tr key={c.iso}>
                  <td>{c.country}</td><td>{c.region}</td>
                  <td className="num">{num(c.internetUsers, language, 1)}</td><td className="num">{num(c.population, language)}</td>
                  <td className="num">{num(c.online, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card lp-panel" aria-label={tr(language, "sourceAria", "Data sources and attribution")}>
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">{tr(language, "sourcesEyebrow", "Sources")}</p>
          <h2>{tr(language, "sourceAria", "Data sources and attribution")}</h2>
        </div></div>
        <ul className="sc-sources">
          <li>{SOURCES.telegeography}</li>
          <li>{SOURCES.worldbank}</li>
        </ul>
        <p className="lp-small">{tr(language, "dataNote", "Data compiled at build time; no live APIs in the browser. TeleGeography data beyond the published totals is licensed, so it is not used here.")}</p>
      </section>
    </div>
  );
}
