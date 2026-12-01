import StudyFacts from "../StudyFacts.jsx";
import { useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import { CABLE_BY_YEAR, CABLE_LENGTH_BINS, COUNTRIES, EVENTS, FAULT_CAUSES, KPI, SOURCES } from "./data";
import { type BarRow, type Point, type Slice, BarChartCard, DonutCard, LineChartCard, ScatterCard } from "../day-006-food-waste/Charts";
import { KpiCard } from "../day-005-endangered-languages/Panels";
import { tr, num, pc } from "./text";

export const REFS: { text: string; doi?: string; url?: string }[] = [
  { text: "TeleGeography (2026). Global Submarine Cable Map.", url: "https://www.telegeography.com/research-services/global-submarine-cable-map" },
  { text: "OpenStreetMap contributors (2026). Submarine cable data via the Overpass API. © OpenStreetMap contributors, ODbL 1.0.", url: "https://www.openstreetmap.org/copyright" },
  { text: "World Bank (2026). Individuals using the Internet (% of population), IT.NET.USER.ZS.", url: "https://data.worldbank.org/indicator/IT.NET.USER.ZS" },
  { text: "Carter, L., Burnett, D., Drew, S., et al. (2009). Submarine Cables and the Oceans: Connecting the World. UNEP-WCMC Biodiversity Series No. 31. Cambridge: UNEP World Conservation Monitoring Centre / ICPC." },
  { text: "Starosielski, N. (2015). The Undersea Network. Durham, NC: Duke University Press." },
  { text: "Bischof, Z. S., Fontugne, R., & Bustamante, F. E. (2018). Untangling the world-wide mesh of undersea cables. Proceedings of the 17th ACM Workshop on Hot Topics in Networks (HotNets).", doi: "10.1145/3286062.3286074" },
  { text: "Speidel, U. (2022). When volcanoes go bang, submarine cables do … what? APNIC Blog, 1 March 2022.", url: "https://blog.apnic.net/2022/03/01/when-volcanoes-go-bang-submarine-cables-do-what/" },
  { text: "Cloudflare (2024). Q1 2024 Internet disruption summary. Cloudflare Blog.", url: "https://blog.cloudflare.com/q1-2024-internet-disruption-summary/" },
];

type SortKey = "country" | "region" | "cables" | "landingStations" | "internetUsers" | "population";
const BAR = "var(--ws-bar)";
const FAULT_COLORS = ["var(--ws-alphabet)", "var(--ws-abugida)", "var(--ws-abjad)", "var(--ws-logo)", "var(--ws-syllabary)", "var(--ws-undec)"];

export default function SubmarineCablesDay() {
  const language: string = useLanguage();
  const [region, setRegion] = useState("all");
  const [key, setKey] = useState<SortKey>("landingStations");
  const [asc, setAsc] = useState(false);

  const regions = useMemo(() => [...new Set(COUNTRIES.map((c) => c.region))], []);
  const list = useMemo(() => COUNTRIES.filter((c) => region === "all" || c.region === region), [region]);
  const scope = region === "all" ? tr(language, "allRegions", "all regions") : region;

  const sorted = useMemo(() => [...list].sort((a, b) => {
    const x = a[key], y = b[key];
    const c = typeof x === "string" ? x.localeCompare(String(y), language) : x - (y as number);
    return asc ? c : -c;
  }), [list, key, asc, language]);

  const sys18 = 366, st18 = 1006;
  const growth = (100 * (KPI.systems - sys18)) / sys18;

  const facts = [
    { title: tr(language, "f1Head", "Nearly double in eight years"), text: tr(language, "f1", "TeleGeography counted {a} systems and {b} landing stations in 2018. In 2026 it counts {c} and {d}.", { a: sys18, b: num(st18, language), c: KPI.systems, d: num(KPI.landingStations, language) }) },
    { title: tr(language, "f2Head", "A volcano can cut a country off"), text: tr(language, "f2", "After the January 2022 eruption, Tonga's international cable was down for about five weeks and the country relied on satellite links (APNIC).") },
    { title: tr(language, "f3Head", "Cables run through ship traffic"), text: tr(language, "f3", "In February 2024 three Red Sea cables were damaged, believed to be by the anchor of a ship hit by a missile (Cloudflare Radar).") },
  ];

  const growthSeries = [
    { key: "systems", label: tr(language, "kpiSystemsLabel", "Systems"), color: "var(--ws-alphabet)", bold: true, points: [[2018, sys18], [2026, KPI.systems]] as [number, number][] },
    { key: "stations", label: tr(language, "kpiStationsLabel", "Landing stations"), color: "var(--ws-abugida)", points: [[2018, st18], [2026, KPI.landingStations]] as [number, number][] },
  ];

  const countryRows: BarRow[] = [...list].sort((a, b) => b.landingStations - a.landingStations).slice(0, 20).map((c) => ({
    id: c.iso, label: c.country, segments: [c.landingStations],
    readout: tr(language, "countryReadout", "{c}: {s} landing stations, {n} cables", { c: c.country, s: c.landingStations, n: c.cables }),
  }));
  const lengthRows: BarRow[] = CABLE_LENGTH_BINS.map((b) => ({ id: b.bin, label: b.bin, segments: [b.count], readout: `${b.bin}: ${b.count}` }));
  const yearRows: BarRow[] = CABLE_BY_YEAR.map((y) => ({ id: String(y.year), label: String(y.year), segments: [y.count], readout: `${y.year}: ${y.count}` }));
  const faultTotal = FAULT_CAUSES.reduce((a, f) => a + f.count, 0);
  const faultSlices: Slice[] = FAULT_CAUSES.map((f, i) => ({
    key: f.cause, label: f.cause, value: f.count, color: FAULT_COLORS[i % FAULT_COLORS.length],
    readout: `${f.cause}: ${f.count} (${pc((100 * f.count) / faultTotal, language)})`,
  }));
  const points: Point[] = list.map((c) => ({
    id: c.iso, label: c.country, x: c.internetUsers, y: c.landingStations, color: "var(--ws-alphabet)", measured: true,
    readout: tr(language, "scatterReadout", "{c}: {u}% of people online, {s} landing stations", { c: c.country, u: num(c.internetUsers, language, 1), s: c.landingStations }),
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
        <p className="muted fw-scope">{tr(language, "scopeNote", "Totals are TeleGeography's published figures. Per-country, year, length and fault-cause figures are provisional until the OpenStreetMap (not official) and World Bank build is rerun.")}</p>
        {region !== "all" && <button type="button" className="gw-reset" onClick={() => setRegion("all")}>{tr(language, "reset", "Reset")}</button>}
      </div>

      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiSystemsLabel", "Cable systems")} value={num(KPI.systems, language)}
          note={tr(language, "kpiSystemsNote", "TeleGeography, 2026 · {n} in 2018", { n: sys18 })} />
        <KpiCard label={tr(language, "kpiStationsLabel", "Landing stations")} value={num(KPI.landingStations, language)}
          note={tr(language, "kpiStationsNote", "TeleGeography, 2026 · {n} in 2018", { n: num(st18, language) })} />
        <KpiCard label={tr(language, "kpiGrowthLabel", "Growth since 2018")} value={`+${num(growth, language)}%`}
          note={tr(language, "kpiGrowthNote", "systems, {a} → {b}", { a: sys18, b: KPI.systems })} />
        <KpiCard label={tr(language, "kpiPerSystem", "Stations per system")} value={num(KPI.landingStations / KPI.systems, language, 1)}
          note={tr(language, "kpiPerSystemNote", "{s} stations over {n} systems", { s: num(KPI.landingStations, language), n: KPI.systems })} />
        <KpiCard label={tr(language, "kpiVulnerableLabel", "Countries with 1–2 cables")} value={String(KPI.countriesWithSingleCable + KPI.countriesWithTwoCables)}
          note={tr(language, "kpiVulnerableNote", "{a} with one, {b} with two · provisional", { a: KPI.countriesWithSingleCable, b: KPI.countriesWithTwoCables })} />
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
            <p className="mono lp-eyebrow">B · {tr(language, "countriesEyebrow", "Countries")}</p>
            <h2>{tr(language, "chartCountriesTitle", "Top 20 countries by landing stations")}</h2>
            <p className="muted">{scope}</p>
          </div></div>
          <BarChartCard rows={countryRows} colors={[BAR]} fmt={(v) => num(v, language)} scroll
            ariaLabel={tr(language, "chartCountriesAria", "Landing stations by country")} hint={tr(language, "barHint", "Hover or focus a bar to read it.")} />
        </section>

        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">C · {tr(language, "lengthEyebrow", "Length")}</p>
            <h2>{tr(language, "chartLengthTitle", "Cable length distribution")}</h2>
          </div></div>
          <BarChartCard rows={lengthRows} colors={[BAR]} fmt={(v) => num(v, language)} labelWidth={110}
            ariaLabel={tr(language, "chartLengthAria", "Number of cables by length band")} hint={tr(language, "barHint", "Hover or focus a bar to read it.")} />
        </section>

        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">D · {tr(language, "yearEyebrow", "Ready for service")}</p>
            <h2>{tr(language, "chartYearTitle", "Cables by ready-for-service year")}</h2>
          </div></div>
          <BarChartCard rows={yearRows} colors={[BAR]} fmt={(v) => num(v, language)} labelWidth={60}
            ariaLabel={tr(language, "chartYearAria", "Cables by ready-for-service year, 2015 to 2025")} hint={tr(language, "barHint", "Hover or focus a bar to read it.")} />
        </section>

        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">E · {tr(language, "faultEyebrow", "Faults")}</p>
            <h2>{tr(language, "chartFaultsTitle", "Cable faults by cause")}</h2>
          </div></div>
          <DonutCard slices={faultSlices} center={num(faultTotal, language)} centerNote={tr(language, "faultCenter", "faults")}
            ariaLabel={tr(language, "chartFaultsAria", "Cable faults by cause")} hint={tr(language, "donutHint", "Hover or focus a slice to read it.")} />
        </section>

        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">F · {tr(language, "scatterEyebrow", "Connectivity")}</p>
            <h2>{tr(language, "chartScatterTitle", "People online vs. landing stations")}</h2>
            <p className="muted">{scope}</p>
          </div></div>
          <ScatterCard points={points} fits={[]} xDomain={[40, 100]} yDomain={[0, 50]}
            xLabel={tr(language, "xInternet", "People using the internet (%) · World Bank")} yLabel={tr(language, "yStations", "Landing stations")}
            legend={[{ label: tr(language, "legendCountry", "Country"), color: "var(--ws-alphabet)" }]}
            ariaLabel={tr(language, "chartScatterAria", "Internet users versus landing stations by country")} hint={tr(language, "dotHint", "Hover or focus a dot to read it.")} />
        </section>
      </div>

      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">G · {tr(language, "eventsEyebrow", "Events")}</p>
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
          <p className="mono lp-eyebrow">H · {tr(language, "tableEyebrow", "Table")}</p>
          <h2>{tr(language, "tableTitle", "Countries compared")}</h2>
        </div></div>
        <div className="lp-table-wrap">
          <table className="lp-table">
            <thead><tr>
              {head("country", tr(language, "colCountry", "Country"))}
              {head("region", tr(language, "colRegion", "Region"))}
              {head("cables", tr(language, "colCables", "Cables"), true)}
              {head("landingStations", tr(language, "colStations", "Landing stations"), true)}
              {head("internetUsers", tr(language, "colInternet", "Online (%)"), true)}
              {head("population", tr(language, "colPop", "Population"), true)}
            </tr></thead>
            <tbody>
              {sorted.map((c) => (
                <tr key={c.iso}>
                  <td>{c.country}</td><td>{c.region}</td>
                  <td className="num">{c.cables}</td><td className="num">{c.landingStations}</td>
                  <td className="num">{num(c.internetUsers, language, 1)}</td><td className="num">{num(c.population, language)}</td>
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
          <li>{SOURCES.osm}</li>
          <li>{SOURCES.worldbank}</li>
        </ul>
        <p className="lp-small">{tr(language, "dataNote", "Data compiled at build time. No live APIs in the browser. OpenStreetMap figures are community-mapped, not official.")}</p>
      </section>
    </div>
  );
}
