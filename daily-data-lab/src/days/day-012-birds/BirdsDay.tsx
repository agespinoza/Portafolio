import StudyFacts from "../StudyFacts.jsx";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import {
  type Iucn, BY_ID, CAPTURED_AT, DATASETS, EFFORT, FLYWAYS, FW_RECORDS, IUCN_COLOR, IUCN_ORDER, LIT, SPECIES,
  CELLS, EXCLUDED, FW_EFFORT, OCC, globalRate, isThreatened, peakOf, sonAzRate, sum,
} from "./data";
import { type BarRow, type Slice, BarChartCard, DonutCard } from "../day-006-food-waste/Charts";
import MigrationMap, { type MapMode, VIEWS } from "./MigrationMap";
import { CellProfile, ConnectingDays, HeatmapCard, KpiCard, RankingTable, SpeciesProfile, TrackPlayer, iucnLabel, regionLabel, spName } from "./Panels";
import { tr, num, pc, big, fmtDate, monthName } from "./text";
import { BirdQuality, BirdQuestions, BirdSources } from "./Research";
import SKY from "../../../data/day-010-dark-skies/day-010.json";

const K = LIT.kirby2008;
const DECL_SHORT: Record<string, string> = {
  nnw: "migrants to the tropics, west", nne: "migrants to the tropics, east", tzw: "temperate migrants, west",
  pa: "Europe–Africa migrants", aewa: "AEWA waterbirds", rap: "migratory raptors", asiawb: "Asian waterbirds", rapas: "Asian migratory raptors",
};
const SKY_DATA = SKY as unknown as { countries: { iso3: string; pop: number[] }[]; gan: { azson: { az: number; son: number } }; raster: { checks: Record<string, number> } };
const skyPop = (iso3: string) => SKY_DATA.countries.find((c) => c.iso3 === iso3)?.pop[4] ?? null;

export default function BirdsDay() {
  const language: string = useLanguage();
  const [sp, setSp] = useState("arctic-tern");
  const [month, setMonth] = useState(6);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<MapMode>("count");
  const [flyways, setFlyways] = useState(true);
  const [view, setView] = useState("world");
  const [cell, setCell] = useState<number | null>(null);
  const [heatMode, setHeatMode] = useState<"count" | "rate">("rate");
  const [declineView, setDeclineView] = useState<"declines" | "threatened">("declines");
  const s = BY_ID.get(sp)!;
  const mName = monthName(month, language);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setMonth((m) => (m % 12) + 1), 1100);
    return () => window.clearInterval(t);
  }, [playing]);
  const pick = (id: string) => { setSp(id); setCell(null); document.getElementById("bd-map")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const playTern = () => {
    if (playing && sp === "arctic-tern") { setPlaying(false); return; }
    setSp("arctic-tern"); setView("world"); setCell(null); setMode("count"); setPlaying(true);
    document.getElementById("bd-map")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ---- values for KPIs, facts, takeaways and research (all recomputed from the bundle) ----
  const A = useMemo(() => {
    const n = sum(SPECIES.map((x) => x.total));
    const noMonth = sum(SPECIES.map((x) => x.noMonth));
    const thr = SPECIES.filter((x) => isThreatened(x.iucnStatus));
    const nt = SPECIES.filter((x) => x.iucnStatus === "NT");
    const move = SPECIES.filter((x) => (x.shiftKm ?? 0) > 2000).length;
    const cross = SPECIES.filter((x) => x.migratoryType === "trans-equatorial").length;
    const rawPeaks = SPECIES.map((x) => x.peakMonth), effPeaks = SPECIES.map((x) => peakOf(globalRate(x)));
    const mode1 = (a: number[]) => { const c = new Map<number, number>(); a.forEach((v) => c.set(v, (c.get(v) ?? 0) + 1)); return [...c.entries()].sort((p, q) => q[1] - p[1])[0][0]; };
    const sa = SPECIES.filter((x) => sum(x.sonAz) > 0);
    const saRecs = sum(sa.map((x) => sum(x.sonAz)));
    const azB = sum(EFFORT.arizona), soB = sum(EFFORT.sonora);
    const topSa = [...sa].sort((a, b) => Math.max(...sonAzRate(b)) - Math.max(...sonAzRate(a)))[0];
    const passer = sa.filter((x) => x.order === "Passeriformes");
    const passPeaks = [...new Set(passer.map((x) => peakOf(sonAzRate(x))))].sort((a, b) => a - b);
    const spring = sa.filter((x) => [3, 4, 5].includes(peakOf(sonAzRate(x)))).length;
    const autumn = sa.filter((x) => [8, 9, 10].includes(peakOf(sonAzRate(x)))).length;
    const crane = BY_ID.get("sandhill-crane")!;
    // Winter months: from July onwards, the run of months holding at least 5% of the crane's Sonora–Arizona records.
    const craneTot = sum(crane.sonAz), fromJuly = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6].filter((m) => crane.sonAz[m - 1] >= 0.05 * craneTot);
    const craneWin = fromJuly;
    const cellsTotal = CELLS.length, rows = sum(Object.values(OCC).map((ms) => sum(ms.map((a) => a.length / 2))));
    return { n, noMonth, thr, nt, move, cross, rawPeak: mode1(rawPeaks), effPeaks: new Set(effPeaks).size, sa, saRecs, azB, soB, topSa, passer, passPeaks, spring, autumn, crane, craneWin, cellsTotal, rows };
  }, []);
  const tern = { egevang: LIT.egevang2010.km, fijn: LIT.fijn2013.km, fijnSd: LIT.fijn2013.kmSd, days: LIT.fijn2013.daysAway, nE: LIT.egevang2010.tracked, nF: LIT.fijn2013.tracked };
  const sRate = globalRate(s);
  const fwTop = Object.entries(FW_RECORDS[sp]).sort((a, b) => b[1] - a[1])[0];
  const fwName = (id: string) => tr(language, `fw_${id}`, FLYWAYS.find((f) => f.id === id)?.name ?? id);

  const facts = [
    { title: tr(language, "f1Head", "A tern flies the world twice a year"), text: tr(language, "f1", "Arctic terns from the Netherlands flew about {km} km between two breeding seasons (Fijn et al. 2013): {x} times around the Equator, for a bird that weighs less than 125 grams (Egevang et al. 2010).", { km: num(tern.fijn, language), x: num(tern.fijn / 40075, language, 1) }) },
    { title: tr(language, "f2Head", "Birdwatchers migrate too"), text: tr(language, "f2", "GBIF gets {hi} bird records in its busiest month ({mHi}) and {lo} in its quietest ({mLo}). Counting a species' share of all bird records, instead of its raw records, is what this page does to tell bird seasons from birdwatching seasons.", {
      hi: big(Math.max(...EFFORT.monthly), language), mHi: monthName(peakOf(EFFORT.monthly), language), lo: big(Math.min(...EFFORT.monthly), language), mLo: monthName(EFFORT.monthly.indexOf(Math.min(...EFFORT.monthly)) + 1, language),
    }) },
    { title: tr(language, "f3Head", "Cranes winter in the desert"), text: tr(language, "f3", "Sandhill cranes are recorded in Sonora and Arizona mostly from {a} to {b}: {n} records in those months, against {s} from June to August. They come from the north to spend the winter.", {
      a: monthName(A.craneWin[0], language), b: monthName(A.craneWin[A.craneWin.length - 1], language), n: num(sum(A.craneWin.map((m) => A.crane.sonAz[m - 1])), language), s: num(sum([5, 6, 7].map((i) => A.crane.sonAz[i])), language),
    }) },
  ];

  // ---- charts ----
  const counts = IUCN_ORDER.map((c) => ({ c, n: SPECIES.filter((x) => x.iucnStatus === c).length })).filter((x) => x.n);
  const slices: Slice[] = counts.map(({ c, n }) => ({ key: c, label: iucnLabel(c as Iucn, language), value: n, color: IUCN_COLOR[c as Iucn],
    readout: tr(language, "donutReadout", "{c}: {n} of {t} species ({list})", { c: iucnLabel(c as Iucn, language), n, t: SPECIES.length, list: SPECIES.filter((x) => x.iucnStatus === c).map((x) => spName(x, language)).join(", ") }) }));
  const declineRows: BarRow[] = declineView === "declines"
    ? K.declines.filter((d) => d.kind !== "fall").map((d) => ({ id: d.id, label: `${regionLabel(d.region, language)} · ${tr(language, `decl_${d.id}_s`, DECL_SHORT[d.id] ?? d.id)}`, segments: [d.pct], highlight: d.id === "nnw", readout: `${tr(language, `decl_${d.id}`, d.label)}: ${d.pct}%` }))
    : K.table2.map((t) => ({ id: t.region, label: regionLabel(t.region, language), segments: [(100 * t.total[0]) / t.total[1]], highlight: t.region === "americas",
      readout: tr(language, "t2Readout", "{r}: {k} of {n} migratory species threatened or near threatened (landbirds {l}, waterbirds {w}, soaring birds {s})", {
        r: regionLabel(t.region, language), k: t.total[0], n: t.total[1], l: `${t.landbirds[0]}/${t.landbirds[1]}`, w: `${t.waterbirds[0]}/${t.waterbirds[1]}`, s: `${t.soaring[0]}/${t.soaring[1]}` }) }));
  const threatRows: BarRow[] = K.figure2.threats.map(([id, label, v]) => ({ id, label: tr(language, `thr_${id}`, label), segments: [v], highlight: id === "pollution",
    readout: tr(language, "thrReadout", "{t}: about {v}% of the 177 threatened and near-threatened migrants", { t: tr(language, `thr_${id}`, label), v: num(v, language) }) }));

  const fwRows: BarRow[] = FLYWAYS.map((f) => ({ f, n: FW_RECORDS[sp][f.id], e: FW_EFFORT[f.id] })).filter((x) => x.n > 0).map(({ f, n, e }) => ({
    id: f.id, label: fwName(f.id), segments: [e ? (1e4 * n) / e : 0],
    readout: tr(language, "fwReadout", "{f}: {n} records of {s}, {r} per 10,000 bird records", { f: fwName(f.id), n: num(n, language), s: spName(s, language), r: num(e ? (1e4 * n) / e : 0, language, 1) }) }));
  const sky = SKY_DATA.raster.checks;
  const conn = {
    saBirds: num(A.azB + A.soB, language), ratio: num(A.azB / Math.max(1, A.soB), language), az: num(SKY_DATA.gan.azson.az, language), son: num(SKY_DATA.gan.azson.son, language),
    night: A.passer.map((x) => spName(x, language)).join(", "), peaks: A.passPeaks.map((m) => monthName(m, language)).join(", "),
    phx: num(sky.Phoenix, language, 1), tus: num(sky.Tucson, language, 1), kp: num(sky["Kitt Peak"], language, 3),
    pct: pc(skyPop("MEX"), language, 1), us: pc(skyPop("USA"), language, 1),
  };
  const rv = {
    n: num(A.n, language), move: A.move, tern: num(BY_ID.get("arctic-tern")!.shiftKm ?? 0, language), cross: A.cross, rawPeak: monthName(A.rawPeak, language), peaks: A.effPeaks,
    thr: A.thr.length, nt: A.nt.length, agri: num(K.figure2.threats[0][2], language), bio: num(K.figure2.threats[1][2], language), pol: num(K.figure2.threats[3][2], language),
    cli: num(K.figure2.threats.find((t) => t[0] === "climate")![2], language), runge: LIT.runge2015.adequatelyProtectedPct,
    nSa: A.sa.length, recs: num(A.saRecs, language), ratio: conn.ratio, topSa: spName(A.topSa, language), spring: A.spring, autumn: A.autumn,
  };

  return (
    <div className="viz lp fw sp bd">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <label className="select bd-species">
          <span className="mono">{tr(language, "species", "Species")}</span>
          <select value={sp} onChange={(e) => { setSp(e.target.value); setCell(null); }}>
            {[...SPECIES].sort((a, b) => spName(a, language).localeCompare(spName(b, language), language)).map((x) => (
              <option key={x.id} value={x.id}>{spName(x, language)} ({x.iucnStatus})</option>
            ))}
          </select>
        </label>
        <div className="seg bd-months">
          <span className="mono">{tr(language, "month", "Month")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "month", "Month")}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={month === m} className={month === m ? "on" : ""} onClick={() => { setMonth(m); setPlaying(false); }}>{monthName(m, language, "short")}</button>
            ))}
          </div>
        </div>
        <button type="button" className={`bd-play${playing ? " on" : ""}`} onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
          {playing ? tr(language, "pause", "❚❚ Pause") : tr(language, "play", "▶ Play the year")}
        </button>
        <div className="seg">
          <span className="mono">{tr(language, "colour", "Colour by")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "colour", "Colour by")}>
            <button type="button" role="radio" aria-checked={mode === "count"} className={mode === "count" ? "on" : ""} onClick={() => setMode("count")}>{tr(language, "modeCount", "Records")}</button>
            <button type="button" role="radio" aria-checked={mode === "rate"} className={mode === "rate" ? "on" : ""} onClick={() => setMode("rate")}>{tr(language, "modeRate", "Per 10,000 bird records")}</button>
          </div>
        </div>
        <p className="muted fw-scope">{tr(language, "scopeNote", "GBIF records 2000–2025 (CC0 and CC BY 4.0), 25 migratory species. The Arctic tern opens first; Sonora–Arizona has its own map view and heatmap.")}</p>
        {(sp !== "arctic-tern" || month !== 6 || mode !== "count" || view !== "world") && <button type="button" className="gw-reset" onClick={() => { setSp("arctic-tern"); setMonth(6); setMode("count"); setView("world"); setCell(null); setPlaying(false); }}>{tr(language, "reset", "Reset")}</button>}
      </div>

      {/* Key numbers */}
      <section className="stats ds-stats sp-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiDecl", "Migrants declining, western N. America")} value={`${K.declines.find((d) => d.id === "nnw")!.pct}%`}
          note={tr(language, "kpiDeclNote", "Nearctic–Neotropical migrants, 1980–2005 · {e}% in the east (Kirby et al. 2008)", { e: K.declines.find((d) => d.id === "nne")!.pct })} />
        <KpiCard label={tr(language, "kpiLost", "Birds lost in North America")} value={`≈ ${big(3e9, language)}`}
          note={tr(language, "kpiLostNote", "since 1970, {p}% of the 1970 abundance (Rosenberg et al. 2019)", { p: LIT.rosenberg2019.lostPct })} />
        <KpiCard label={tr(language, "kpiTern", "Arctic tern, one year")} value={`≈ ${num(tern.fijn, language)} km`}
          note={tr(language, "kpiTernNote", "± {sd} km, {n} tracked terns (Fijn et al. 2013); > {e} km (Egevang et al. 2010)", { sd: num(tern.fijnSd, language), n: tern.nF, e: num(tern.egevang, language) })} />
        <KpiCard label={tr(language, "kpiGbif", "GBIF records mapped")} value={big(A.n, language)}
          note={tr(language, "kpiGbifNote", "25 species, 2000–2025 · baseline {a} bird records", { a: big(EFFORT.total, language) })} />
        <KpiCard label={tr(language, "kpiFlyways", "Flyways drawn")} value={num(FLYWAYS.length, language)}
          note={tr(language, "kpiFlywaysNote", "USFWS administrative flyways · {s}: most US records in the {f}", { s: spName(s, language), f: fwTop && fwTop[1] > 0 ? fwName(fwTop[0]) : "—" })} />
        <KpiCard label={tr(language, "kpiProt", "Migrants fully protected")} value={`${LIT.runge2015.adequatelyProtectedPct}%`}
          note={tr(language, "kpiProtNote", "of {n} species covered at every stage of the year, vs {m}% of non-migrants (Runge et al. 2015)", { n: num(LIT.runge2015.species, language), m: LIT.runge2015.nonMigratoryPct })} />
        <KpiCard label={tr(language, "kpiPeak", "Peak month, effort-corrected")} value={monthName(peakOf(sRate), language)}
          note={tr(language, "kpiPeakNote", "{s} · raw records peak in {r}", { s: spName(s, language), r: monthName(s.peakMonth, language) })} />
        <KpiCard label={tr(language, "kpiThr", "Migrants threatened or NT")} value={`${K.threatenedOrNTPct}%`}
          note={tr(language, "kpiThrNote", "{k} of {n} species, 2008 (Kirby et al.) · this sample: {t} threatened, {nt} NT", { k: K.threatenedOrNT, n: num(K.migratorySpecies, language), t: A.thr.length, nt: A.nt.length })} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {/* A. Map */}
      <section className="card lp-panel" id="bd-map">
        <div className="card__head">
          <div>
            <p className="mono lp-eyebrow">A · {tr(language, "mapEyebrow", "Migration map")}</p>
            <h2>{tr(language, "mapTitle", "{s} in {m}", { s: spName(s, language), m: mName })}</h2>
            <p className="lp-sub">{tr(language, "mapLead", "GBIF records in H3 hexagons (resolution 3, about 12,400 km²). Press play to watch the year; switch to records per 10,000 bird records to correct for where people birdwatch.")}</p>
          </div>
          <div className="lp-views" role="group" aria-label={tr(language, "mapViews", "Map view")}>
            {VIEWS.map((v) => <button key={v.id} type="button" aria-pressed={view === v.id} className={view === v.id ? "on" : ""} onClick={() => setView(v.id)}>{tr(language, v.key, v.label)}</button>)}
          </div>
        </div>
        <div className="lp-views ds-layers" role="group" aria-label={tr(language, "layers", "Layers")}>
          <button type="button" aria-pressed={flyways} className={flyways ? "on" : ""} onClick={() => setFlyways((f) => !f)}>{tr(language, "layerFlyways", "US flyways (USFWS)")}</button>
        </div>
        <div className="lp-map-grid">
          <MigrationMap species={sp} label={spName(s, language)} month={month} monthLabel={mName} mode={mode} flyways={flyways} view={view}
            selected={cell} onSelect={setCell} language={language} />
          <aside className="lp-side">
            {cell != null ? <CellProfile s={s} idx={cell} onClose={() => setCell(null)} language={language} /> : <SpeciesProfile s={s} month={month} language={language} />}
          </aside>
        </div>
      </section>

      {/* B. Arctic tern */}
      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">B · {tr(language, "trackEyebrow", "Track player")}</p>
          <h2>{tr(language, "trackTitle", "The Arctic tern's year, pole to pole")}</h2>
          <p className="lp-sub">{tr(language, "trackLead", "Median latitude of the month's GBIF records for the Arctic tern and the species you selected, next to the distances measured with geolocators.")}</p>
        </div></div>
        <TrackPlayer species={s} month={month} playing={playing} onPlayTern={playTern} onMonth={(m) => { setMonth(m); setPlaying(false); }} tern={tern} language={language} />
      </section>

      <div className="fw-grid">
        {/* C. IUCN */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">C · {tr(language, "donutEyebrow", "Red List")}</p>
            <h2>{tr(language, "donutTitle", "IUCN status of the 25 species")}</h2>
            <p className="lp-sub">{tr(language, "donutLead", "IUCN Red List category from the IUCN checklist in GBIF. A teaching sample chosen across flyways, not all migratory birds.")}</p>
          </div></div>
          <DonutCard slices={slices} center={`${A.thr.length + A.nt.length}/${SPECIES.length}`} centerNote={tr(language, "donutCenter", "T + NT")}
            ariaLabel={tr(language, "donutAria", "Species by IUCN category")} hint={tr(language, "donutHint", "Hover or focus a slice to list its species.")} />
        </section>

        {/* D. Declines by flyway region */}
        <section className="card lp-panel">
          <div className="card__head">
            <div>
              <p className="mono lp-eyebrow">D · {tr(language, "declEyebrow", "By flyway region")}</p>
              <h2>{declineView === "declines" ? tr(language, "declTitle", "Share of migrants declining, by flyway region") : tr(language, "thrTitle2", "Share of migrants threatened or near threatened")}</h2>
              <p className="lp-sub">{declineView === "declines" ? tr(language, "declLead", "Survey results summarised by Kirby et al. (2008). Each bar is a different survey, group and period, so compare with care.") : tr(language, "thrLead2", "Kirby et al. (2008), Table 2: threatened and near-threatened migratory species by broad flyway region, 2008.")}</p>
            </div>
            <div className="seg">
              <div className="seg__opts" role="radiogroup" aria-label={tr(language, "declSwitch", "Measure")}>
                <button type="button" role="radio" aria-checked={declineView === "declines"} className={declineView === "declines" ? "on" : ""} onClick={() => setDeclineView("declines")}>{tr(language, "declBtn", "Declining")}</button>
                <button type="button" role="radio" aria-checked={declineView === "threatened"} className={declineView === "threatened" ? "on" : ""} onClick={() => setDeclineView("threatened")}>{tr(language, "thrBtn", "Threatened + NT")}</button>
              </div>
            </div>
          </div>
          <BarChartCard rows={declineRows} colors={["var(--bd-bar)"]} labelWidth={300} fmt={(v) => `${num(v, language)}%`}
            ariaLabel={tr(language, "declAria", "Percentage by flyway region")} hint={tr(language, "barHint", "Hover or focus a row to read its source.")} />
        </section>

        {/* E. Sonora–Arizona heatmap */}
        <section className="card lp-panel fw-wide">
          <div className="card__head">
            <div>
              <p className="mono lp-eyebrow">E · {tr(language, "heatEyebrow", "Sonora–Arizona")}</p>
              <h2>{tr(language, "heatTitle", "Which species pass through Sonora and Arizona, and when")}</h2>
              <p className="lp-sub">{tr(language, "heatLead", "{n} of the 25 species have records in Sonora (GADM MEX.26) or Arizona (USA.3). Arizona has {r} times as many bird records as Sonora, so reading per 10,000 bird records is fairer than raw counts.", { n: A.sa.length, r: conn.ratio })}</p>
            </div>
            <div className="seg">
              <div className="seg__opts" role="radiogroup" aria-label={tr(language, "colour", "Colour by")}>
                <button type="button" role="radio" aria-checked={heatMode === "rate"} className={heatMode === "rate" ? "on" : ""} onClick={() => setHeatMode("rate")}>{tr(language, "modeRate", "Per 10,000 bird records")}</button>
                <button type="button" role="radio" aria-checked={heatMode === "count"} className={heatMode === "count" ? "on" : ""} onClick={() => setHeatMode("count")}>{tr(language, "modeCount", "Records")}</button>
              </div>
            </div>
          </div>
          <HeatmapCard mode={heatMode} onPick={(id) => { pick(id); setView("sonaz"); }} language={language} />
        </section>

        {/* F. Threats */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">F · {tr(language, "thrEyebrow", "Why they decline")}</p>
            <h2>{tr(language, "thrTitle", "Main threats to threatened and near-threatened migrants")}</h2>
            <p className="lp-sub">{tr(language, "thrLead", "Percentage of 177 species affected by each threat class, read from Figure 2 of Kirby et al. (2008) (±1 point). A species can face several threats.")}</p>
          </div></div>
          <BarChartCard rows={threatRows} colors={["var(--bd-bar)"]} labelWidth={300} fmt={(v) => `${num(v, language)}%`}
            ariaLabel={tr(language, "thrAria", "Threats by share of species affected")} hint={tr(language, "barHint", "Hover or focus a row to read its source.")} />
        </section>

        {/* F2. US flyways for the selected species */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">F · {tr(language, "fwEyebrow", "US flyways")}</p>
            <h2>{tr(language, "fwTitle", "{s}: records in each US flyway, all months", { s: spName(s, language) })}</h2>
            <p className="lp-sub">{tr(language, "fwLead", "GBIF records whose H3 cell centre falls in a USFWS administrative flyway, and the same as records per 10,000 bird records in that flyway. Flyways are management units drawn on state lines, not bird routes.")}</p>
          </div></div>
          {fwRows.length ? <BarChartCard rows={fwRows} colors={["var(--bd-bar)"]} labelWidth={200} fmt={(v) => num(v, language, 1)}
            ariaLabel={tr(language, "fwAria", "Records per 10,000 bird records by US flyway")} hint={tr(language, "fwHint", "Bars: records per 10,000 bird records. Hover a row for the raw count.")} />
            : <p className="muted">{tr(language, "fwNone", "No records of this species in the four US flyways.")}</p>}
        </section>
      </div>

      {/* G. Ranking */}
      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">G · {tr(language, "tableEyebrow", "Ranking")}</p>
          <h2>{tr(language, "tableTitle", "The 25 species by seasonal shift, status and records")}</h2>
        </div></div>
        <RankingTable selected={sp} onPick={pick} language={language} />
      </section>

      <ConnectingDays v={conn} language={language} />

      <BirdQuestions language={language} v={rv} />

      {/* Takeaways */}
      <section className="card takeaways">
        <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
        <ul>
          <li><strong>{tr(language, "t1Head", "Records follow people.")}</strong> {tr(language, "t1", "All-bird records peak in {m}; Arizona has {r} times as many as Sonora. Dividing by them changes the peak month of {k} of 25 species.", { m: monthName(peakOf(EFFORT.monthly), language), r: conn.ratio, k: SPECIES.filter((x) => peakOf(globalRate(x)) !== x.peakMonth).length })}</li>
          <li><strong>{tr(language, "t2Head", "Long journeys, short records.")}</strong> {tr(language, "t2", "{move} of 25 species move their median latitude by more than 2,000 km in a year, but the Arctic tern's GBIF shift ({km} km) is a fraction of the {f} km measured with geolocators: records gather where people watch.", { move: A.move, km: rv.tern, f: num(tern.fijn, language) })}</li>
          <li><strong>{tr(language, "t3Head", "Declines are documented, not mapped here.")}</strong> {tr(language, "t3", "{thr} of the 25 species are threatened and {nt} near threatened; the literature puts 62–65% of Nearctic–Neotropical migrants in decline and agriculture behind about {agri}% of threatened migrants' problems.", { thr: A.thr.length, nt: A.nt.length, agri: rv.agri })}</li>
          <li><strong>{tr(language, "t4Head", "Protection breaks along the chain.")}</strong> {tr(language, "t4", "Only {p}% of migratory birds are covered at every stage of the year (Runge et al. 2015).", { p: rv.runge })}</li>
        </ul>
      </section>

      <BirdQuality language={language} v={{ n: num(A.n, language), noMonth: num(A.noMonth, language), cells: num(A.cellsTotal, language), rows: num(A.rows, language), aves: num(EFFORT.total, language), exS: num(EXCLUDED.speciesRecords, language), exD: EXCLUDED.datasets }} />

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "GBIF records of 25 migratory bird species, 2000–2025, with coordinates, no geospatial issue and an open licence (CC0 1.0 or CC BY 4.0; CC BY-NC records are excluded, and so are {exS} records from {exD} datasets whose own metadata say CC BY-NC), were read without downloading rows: monthly counts from the occurrence-search facets and positions from the bins of GBIF's ad-hoc map tiles (each at the centroid of its records), which DuckDB assigned to H3 resolution-3 cells. The build stops unless every species and month adds up exactly to GBIF's own count. All bird records with the same filters are the observer-effort baseline.", { exS: num(EXCLUDED.speciesRecords, language), exD: EXCLUDED.datasets })}</p>
          <p>{tr(language, "method2", "Seasonal shift is the range of the monthly median latitude of records (months with at least 50 records) × 111.2 km. Sonora and Arizona use GADM level-1 regions MEX.26 and USA.3. IUCN categories come from the IUCN Red List checklist in GBIF. Flyway polygons are the USFWS administrative flyways; BirdLife's global flyways and Movebank tracks need permissions that were not available. Literature numbers are in scripts/day-012/literature.json. Snapshot built {date}.", { date: fmtDate(CAPTURED_AT, language) })}</p>
        </div>
        <p className="method__sources">
          {tr(language, "sources", "Attribution")}:{" "}
          <a href="https://www.gbif.org/" rel="noopener">GBIF.org</a> {tr(language, "gbifNote", "and the datasets below")}
          {" · "}<a href="https://doi.org/10.15468/0qnb58" rel="noopener">IUCN Red List via GBIF</a> (CC BY 4.0)
          {" · "}<a href="https://ebird.org/" rel="noopener">eBird, Cornell Lab of Ornithology</a> {tr(language, "ebirdNote", "(EOD dataset on GBIF)")}
          {" · "}<a href="https://www.arcgis.com/home/item.html?id=857fe0c9f3fc4e848e905fb24c487d36" rel="noopener">USFWS flyways</a>
          {" · "}{tr(language, "movebankNote", "Movebank and BirdLife: reviewed, not used")}
        </p>
        <details className="bd-datasets">
          <summary>{tr(language, "dsTitle", "GBIF datasets contributing the most records ({n})", { n: DATASETS.length })}</summary>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead><tr><th scope="col">{tr(language, "dsName", "Dataset")}</th><th scope="col">{tr(language, "dsPublisher", "Publisher")}</th><th scope="col" className="num">{tr(language, "dsRecords", "Records")}</th><th scope="col">{tr(language, "dsLicense", "Licence")}</th><th scope="col">DOI</th></tr></thead>
              <tbody>
                {DATASETS.map((d) => (
                  <tr key={d.key}>
                    <td><a href={`https://www.gbif.org/dataset/${d.key}`} target="_blank" rel="noopener">{d.title}</a></td><td>{d.publisher}</td>
                    <td className="num">{num(d.records, language)}</td><td>{d.license?.replace(/^https?:\/\/creativecommons\.org\/(licenses|publicdomain)\//, "").replace(/\/legalcode$/, "")}</td>
                    <td>{d.doi ? <a href={`https://doi.org/${d.doi}`} target="_blank" rel="noopener">{d.doi}</a> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lp-small">{tr(language, "dsNote", "Top ten datasets per species by records (GBIF dataset facet); together they hold most, not all, of the records.")}</p>
        </details>
        <BirdSources checkedOn={fmtDate("2026-11-29", language)} language={language} />
      </section>
    </div>
  );
}
