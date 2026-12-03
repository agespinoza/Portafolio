// Day 016 · Where do meteorites fall, and where are they found?
// SIMPLE mode (Thursday): one JSON from scripts/day-016, 11 charts on the kit, one 3-D globe, 5 KPIs, a country table.
import { type ReactNode, useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import {
  type BarRow, type Column, type GPoint, type Point, type Series, type Slice, BarChartCard, DataGlobe, DataTable, DonutCard, KpiCard,
  LineChartCard, ScatterCard, StudyFacts, equalEarth, filterFrom, homeName, spearman, useHome,
} from "../kit";
import {
  type Country, type Group, type Named, type Setting, BY_ISO, CAPTURED_AT, CELLS, COUNTRIES, FALL_COLOR, FALLS_BY_DECADE, FIND_COLOR, FINDS_BY_YEAR,
  GROUP_COLOR, GROUPS, H_SHARE, HEAVIEST, HIGHLIGHT, MASS_BINS, MASS_EDGES, MEDIAN_MASS, META, SETTING_COLOR, SETTING_KEYS, SETTINGS, SHOWCASE, SONORA_ARIZONA,
} from "./data";
import { tr, num, pc, fmtDate } from "./text";
import { DayQuality, DayQuestions, DaySources } from "./Research";

export { REFS } from "./Research";

type Recovery = "all" | "falls" | "finds";
const R = 150, FW = equalEarth(180, 0, R)[0], FH = -equalEarth(0, 90, R)[1];

export default function MeteoritesDay() {
  const language: string = useLanguage();
  const home = useHome();
  const [recovery, setRecovery] = useState<Recovery>("all");
  const [setting, setSetting] = useState<Setting | "all">("all");
  const [hover, setHover] = useState("");
  const L = (v: number) => num(v, language);
  const P = (part: number, whole: number, d = 0) => pc(whole ? (100 * part) / whole : NaN, language, d);

  const setLabel = (s: Setting) => tr(language, `set_${s}`, { antarctica: "Antarctica", desert: "Hot deserts", elsewhere: "Elsewhere", unknown: "Place unknown" }[s]);
  const grpLabel = (g: Group) => tr(language, `grp_${g}`, {
    ordinary: "Ordinary chondrites", carbonaceous: "Carbonaceous chondrites", otherChondrite: "Other chondrites", achondrite: "Achondrites (asteroids)",
    moonMars: "From the Moon or Mars", stonyIron: "Stony-irons", iron: "Irons", unclassified: "Unclassified",
  }[g]);
  const recLabel = (r: Recovery) => tr(language, `rec_${r}`, { all: "All", falls: "Seen falling (falls)", finds: "Found later (finds)" }[r]);
  const cName = (iso: string | null) => (!iso ? tr(language, "placeUnknown", "place unknown") : iso === "ATA" ? setLabel("antarctica") : homeName(iso, language) || BY_ISO.get(iso)?.name || iso);
  const kgFmt = (kg: number | null) => (kg == null ? "—" : kg >= 1000 ? `${num(kg / 1000, language, kg >= 10000 ? 0 : 1)} t` : kg >= 1 ? `${num(kg, language, kg >= 100 ? 0 : 1)} kg` : `${num(kg * 1000, language, 0)} g`);
  const gFmt = (g: number) => kgFmt(g / 1000);
  const count = (f: number, d: number) => (recovery === "falls" ? f : recovery === "finds" ? d : f + d);
  const scope = `${recovery === "all" ? tr(language, "allMeteorites", "all meteorites") : recLabel(recovery).toLowerCase()}${setting === "all" ? "" : ` · ${setLabel(setting)}`}`;
  const filtersOn = recovery !== "all" || setting !== "all";

  // ---- totals ----
  const total = META.valid, ata = SETTINGS.find((s) => s.key === "antarctica")!, des = SETTINGS.find((s) => s.key === "desert")!;
  const fallsPerYear = META.fallsRecent / 60;
  const iron = GROUPS.find((g) => g.key === "iron")!, ironKg = iron.kgFalls + iron.kgFinds;
  const homeIso = home && BY_ISO.has(home) ? home : home ? "" : "MEX";
  const homeRow = homeIso ? BY_ISO.get(homeIso) : undefined;
  const allende = SHOWCASE.find((s) => s.name === "Allende")!, diablo = SHOWCASE.find((s) => s.name === "Canyon Diablo")!;
  const landMkm2 = META.worldLandKm2 / 1e6;
  const expected1kg = 9 * landMkm2;
  const firstBig = FINDS_BY_YEAR.find((y) => y.antarctica >= 100) ?? FINDS_BY_YEAR[0]; // Halliday et al. 1989: about 9 events a year drop ≥ 1 kg per million km²

  const facts = [
    { title: tr(language, "f1Head", "{p} were picked up on Antarctic ice", { p: P(ata.finds, total) }),
      text: tr(language, "f1", "{n} of the {t} known meteorites come from Antarctica, and nobody saw any of them fall: moving ice gathers them in blue-ice stranding zones, where dark stones stand out.", { n: L(ata.finds), t: L(total) }) },
    { title: tr(language, "f2Head", "Irons: {c} of the stones, {m} of the weight", { c: P(iron.falls + iron.finds, total, 1), m: P(ironKg, META.totalKg) }),
      text: tr(language, "f2", "Iron meteorites survive weathering and look unlike any Earth rock, so the giants are irons: Hoba in Namibia ({h}) and Canyon Diablo in Arizona ({d}), the meteorite of Meteor Crater.", { h: kgFmt(HEAVIEST[0].kg), d: kgFmt(diablo.kg) }) },
    { title: tr(language, "f3Head", "About {n} falls a year are seen and kept", { n: L(Math.round(fallsPerYear)) }),
      text: tr(language, "f3", "From 1950 to 2009 the catalogue gained {n} witnessed falls, one of them Allende, which fell on Chihuahua, Mexico, in 1969 ({a} recorded). Camera networks suggest about {e} meteorite falls of at least 1 kg reach land every year.", { n: L(META.fallsRecent), a: kgFmt(allende.kg), e: L(Math.round(expected1kg / 100) * 100) }) },
  ];

  // ---- A: settings ----
  const settingRows: BarRow[] = SETTINGS.map((s) => ({
    id: s.key, label: setLabel(s.key), segments: [s.falls, s.finds], highlight: setting === s.key,
    readout: tr(language, "setReadout", "{s}: {n} meteorites ({p}), {f} seen falling and {d} found later", { s: setLabel(s.key), n: L(s.falls + s.finds), p: P(s.falls + s.finds, total, 1), f: L(s.falls), d: L(s.finds) }),
  }));
  const fallFind = [recLabel("falls"), recLabel("finds")];

  // ---- B: globe ----
  const cells = useMemo(() => CELLS.filter((c) => (setting === "all" || SETTING_KEYS[c[4]] === setting) && count(c[2], c[3]) > 0), [recovery, setting]); // eslint-disable-line react-hooks/exhaustive-deps
  const maxCell = Math.max(1, ...cells.map((c) => count(c[2], c[3])));
  const points = useMemo<GPoint[]>(() => [
    ...cells.map((c) => {
      const n = count(c[2], c[3]);
      return { id: `${c[0]},${c[1]}`, lon: c[0], lat: c[1], color: SETTING_COLOR[SETTING_KEYS[c[4]]], size: 1.4 + 6 * Math.sqrt(n / maxCell), ring: !!c[5] && HIGHLIGHT.has(c[5]),
        label: tr(language, "cellReadout", "{place} ({lat}°, {lon}°): {n} meteorites, {f} falls; heaviest {h}", { place: cName(c[5] || null), lat: num(c[1], language), lon: num(c[0], language), n: L(n), f: L(c[2]), h: c[6] || "—" }) };
    }),
    ...SHOWCASE.filter((s) => s.lat != null).map((s) => ({ id: `s-${s.name}`, lon: s.lon!, lat: s.lat!, color: "#ffffff", size: 2.2, ring: true,
      label: tr(language, "showReadout", "{name} ({place}): {kg}, {g}, {how} {y}", { name: s.name, place: cName(s.iso), kg: kgFmt(s.kg), g: grpLabel(s.group), how: s.fell ? tr(language, "fellIn", "fell in") : tr(language, "foundIn", "found in"), y: s.year ?? "—" }) })),
  ], [cells, maxCell, language]); // eslint-disable-line react-hooks/exhaustive-deps
  const flat = <svg className="cmap__flat" viewBox={`${-FW} ${-FH} ${2 * FW} ${2 * FH}`} role="img" aria-label={tr(language, "mapAria", "Map of meteorite finds and falls in 2-degree cells, coloured by setting")}>
    <rect x={-FW} y={-FH} width={2 * FW} height={2 * FH} className="cmap__sea" />
    {points.map((p) => { const [x, y] = equalEarth(p.lon, p.lat, R); return <circle key={p.id} cx={x} cy={y} r={Math.max(0.8, (p.size ?? 2) * 0.7)} style={{ fill: p.color, opacity: 0.75 }} onMouseEnter={() => setHover(p.label ?? "")} onMouseLeave={() => setHover("")} />; })}
  </svg>;

  // ---- C: countries ----
  const list = useMemo(() => COUNTRIES.filter((c) => setting === "all" || c.setting === setting), [setting]);
  const ranked = [...list].sort((a, b) => count(b.falls, b.finds) - count(a.falls, a.finds) || b.falls + b.finds - (a.falls + a.finds));
  const top = ranked.slice(0, 20);
  const pinned = ranked.filter((c) => HIGHLIGHT.has(c.iso) && !top.includes(c));
  const ctyRow = (c: Country): BarRow => ({
    id: c.iso, label: cName(c.iso), segments: recovery === "finds" ? [0, c.finds] : recovery === "falls" ? [c.falls, 0] : [c.falls, c.finds], highlight: HIGHLIGHT.has(c.iso),
    readout: tr(language, "ctyReadout", "{c}: {n} meteorites ({f} falls, {d} finds), {kg} in all; heaviest {h}", { c: cName(c.iso), n: L(c.falls + c.finds), f: L(c.falls), d: L(c.finds), kg: kgFmt(c.kg), h: c.heaviest ? `${c.heaviest.name}, ${kgFmt(c.heaviest.kg)}` : "—" }),
  });

  // ---- D: composition by count; E: by mass ----
  const compSlices: Slice[] = GROUPS.filter((g) => count(g.falls, g.finds) > 0).map((g) => ({
    key: g.key, label: grpLabel(g.key), value: count(g.falls, g.finds), color: GROUP_COLOR[g.key],
    readout: tr(language, "grpReadout", "{g}: {n} meteorites, {p} of {scope}", { g: grpLabel(g.key), n: L(count(g.falls, g.finds)), p: P(count(g.falls, g.finds), GROUPS.reduce((a, x) => a + count(x.falls, x.finds), 0), 1), scope: recovery === "all" ? tr(language, "allMeteorites", "all meteorites") : recLabel(recovery).toLowerCase() }),
  }));
  const massRows: BarRow[] = [...GROUPS].sort((a, b) => b.kgFalls + b.kgFinds - (a.kgFalls + a.kgFinds)).map((g) => ({
    id: g.key, label: grpLabel(g.key), segments: [g.kgFalls / 1000, g.kgFinds / 1000], highlight: g.key === "iron",
    readout: tr(language, "massGrpReadout", "{g}: {t} recorded ({p} of all mass) from {n} meteorites ({c} of the count)", { g: grpLabel(g.key), t: kgFmt(g.kgFalls + g.kgFinds), p: P(g.kgFalls + g.kgFinds, META.totalKg, 1), n: L(g.falls + g.finds), c: P(g.falls + g.finds, total, 1) }),
  }));

  // ---- F: composition by how they were recovered (100 % bars) ----
  const mixKeys: { key: "falls" | "antarctica" | "desert" | "elsewhere"; get: (g: (typeof GROUPS)[number]) => number }[] = [
    { key: "falls", get: (g) => g.falls },
    { key: "antarctica", get: (g) => g.antarctica },
    { key: "desert", get: (g) => g.desert },
    { key: "elsewhere", get: (g) => g.elsewhere },
  ];
  const mixLabel = (k: string) => (k === "falls" ? tr(language, "mixFalls", "Seen falling") : tr(language, "mixFinds", "Found · {s}", { s: setLabel(k as Setting) }));
  const mixRows: BarRow[] = mixKeys.map(({ key, get }) => {
    const vals = GROUPS.map(get); // finds by setting exclude falls
    const sum = vals.reduce((a, b) => a + b, 0);
    const ironP = (100 * vals[GROUPS.findIndex((g) => g.key === "iron")]) / sum;
    return { id: key, label: mixLabel(key), segments: vals.map((v) => (100 * v) / sum),
      readout: tr(language, "mixReadout", "{k}: {n} meteorites; ordinary chondrites {o}, irons {i}, Moon or Mars {m}", { k: mixLabel(key), n: L(sum), o: pc((100 * vals[0]) / sum, language, 1), i: pc(ironP, language, 1), m: pc((100 * vals[4]) / sum, language, 1) }) };
  });

  // ---- G: mass histogram ----
  const massLabel = (i: number) => (i === 0 ? `< ${gFmt(MASS_EDGES[1])}` : i === MASS_EDGES.length - 1 ? `≥ ${gFmt(MASS_EDGES[i])}` : `${gFmt(MASS_EDGES[i])}–${gFmt(MASS_EDGES[i + 1])}`);
  const histRows: BarRow[] = MASS_BINS.map((b, i) => ({
    id: String(i), label: massLabel(i), segments: recovery === "finds" ? [0, b.finds] : recovery === "falls" ? [b.falls, 0] : [b.falls, b.finds],
    readout: tr(language, "histReadout", "{b}: {f} falls and {d} finds ({a} of them from Antarctica)", { b: massLabel(i), f: L(b.falls), d: L(b.finds), a: L(b.antarctica) }),
  }));

  // ---- H: falls per decade; I: finds per year ----
  const decadeRows: BarRow[] = FALLS_BY_DECADE.filter((d) => d.decade <= 2000).map((d) => ({
    id: String(d.decade), label: `${d.decade}s`, segments: [d.n], highlight: d.decade === 1960,
    readout: tr(language, "decReadout", "{d}s: {n} witnessed falls recorded ({y} a year)", { d: d.decade, n: L(d.n), y: num(d.n / 10, language, 1) }),
  }));
  const yearSeries: Series[] = (["antarctica", "desert", "elsewhere"] as const).map((s) => ({
    key: s, label: setLabel(s), color: SETTING_COLOR[s], bold: s === "antarctica", points: FINDS_BY_YEAR.map((y) => [y.year, y[s]] as [number, number]),
  }));

  // ---- J: heaviest ----
  const heavyRows: BarRow[] = HEAVIEST.slice(0, 20).map((h: Named) => ({
    id: h.name, label: h.name, segments: [(h.kg ?? 0) / 1000], highlight: !!h.iso && HIGHLIGHT.has(h.iso),
    readout: tr(language, "heavyReadout", "{name} ({place}): {kg}, {g}, {how} {y}", { name: h.name, place: cName(h.iso), kg: kgFmt(h.kg), g: grpLabel(h.group), how: h.fell ? tr(language, "fellIn", "fell in") : tr(language, "foundIn", "found in"), y: h.year ?? "—" }),
  }));

  // ---- K: falls and people ----
  const scat = COUNTRIES.filter((c) => c.iso !== "ATA" && c.density != null && c.areaKm2 != null && c.areaKm2 >= 20000 && c.fallsPerMkm2 != null && c.falls > 0);
  const rho = spearman(scat.map((c) => c.density!), scat.map((c) => c.fallsPerMkm2!));
  const rhoV = rho;
  const scatPts: Point[] = scat.map((c) => ({
    id: c.iso, label: cName(c.iso), x: c.density!, y: Math.min(c.fallsPerMkm2!, 150), color: SETTING_COLOR[c.setting], measured: c.falls >= 5, highlight: HIGHLIGHT.has(c.iso),
    readout: tr(language, "scReadout", "{c}: {f} witnessed falls, {r} per million km²; {d} people per km²", { c: cName(c.iso), f: L(c.falls), r: num(c.fallsPerMkm2!, language, 1), d: num(c.density!, language, 0) }),
  }));

  // ---- L: H chondrites ----
  const hRows: BarRow[] = (["falls", "antarctica", "desert", "elsewhere"] as const).map((k) => ({
    id: k, label: mixLabel(k), segments: [(100 * H_SHARE[k].h) / H_SHARE[k].n], highlight: k === "desert",
    readout: tr(language, "hReadout", "{k}: {h} of {n} ordinary chondrites are H group ({p})", { k: mixLabel(k), h: L(H_SHARE[k].h), n: L(H_SHARE[k].n), p: P(H_SHARE[k].h, H_SHARE[k].n, 1) }),
  }));

  // ---- table ----
  const columns = useMemo<Column<Country>[]>(() => [
    { key: "name", label: tr(language, "colCountry", "Country or area"), value: (c) => cName(c.iso), render: (c) => <>{cName(c.iso)} <span className="mono ws-faint">{c.iso}</span></>, header: true },
    { key: "setting", label: tr(language, "colSetting", "Setting"), value: (c) => setLabel(c.setting), filter: (c) => setLabel(c.setting) },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (c) => (c.region ? tr(language, `reg_${c.region.replace(/\W/g, "")}`, c.region) : "—") },
    { key: "total", label: tr(language, "colTotal", "Meteorites"), numeric: true, value: (c) => c.falls + c.finds, render: (c) => L(c.falls + c.finds) },
    { key: "falls", label: tr(language, "colFalls", "Falls"), numeric: true, value: (c) => c.falls, render: (c) => L(c.falls) },
    { key: "finds", label: tr(language, "colFinds", "Finds"), numeric: true, value: (c) => c.finds, render: (c) => L(c.finds) },
    { key: "kg", label: tr(language, "colMass", "Total mass"), numeric: true, value: (c) => c.kg, render: (c) => kgFmt(c.kg) },
    { key: "heaviest", label: tr(language, "colHeaviest", "Heaviest"), value: (c) => c.heaviest?.name ?? null, render: (c) => (c.heaviest ? `${c.heaviest.name} · ${kgFmt(c.heaviest.kg)}` : "—") },
    { key: "iron", label: tr(language, "colIron", "Irons"), numeric: true, value: (c) => c.groups.iron, render: (c) => L(c.groups.iron) },
    { key: "fpm", label: tr(language, "colFpm", "Falls per million km²"), numeric: true, value: (c) => c.fallsPerMkm2, render: (c) => (c.fallsPerMkm2 == null ? "—" : num(c.fallsPerMkm2, language, 1)) },
  ], [language]); // eslint-disable-line react-hooks/exhaustive-deps
  const filters = useMemo(() => [filterFrom(COUNTRIES, "region", tr(language, "colRegion", "Region"), (c) => c.region, (r) => tr(language, `reg_${r.replace(/\W/g, "")}`, r), language)], [language]);

  const card = (id: string, eyebrow: string, heading: string, lead: string, body: ReactNode, wide = false) => (
    <section className={`card lp-panel${wide ? " fw-wide" : ""}`} key={id}>
      <div className="card__head"><div>
        <p className="mono lp-eyebrow">{eyebrow}</p>
        <h2>{heading}</h2>
        <p className="lp-sub">{lead}</p>
      </div></div>
      {body}
    </section>
  );
  const barHint = tr(language, "barHint", "Hover or focus a row for details.");
  const sa = SONORA_ARIZONA;

  const qv = {
    n: L(total), ata: P(ata.finds, total), des: P(des.falls + des.finds, total), ataN: L(ata.finds), desN: L(des.falls + des.finds),
    medA: gFmt(MEDIAN_MASS.antarctica), medF: gFmt(MEDIAN_MASS.falls), medD: gFmt(MEDIAN_MASS.desert),
    ironC: P(iron.falls + iron.finds, total, 1), ironM: P(ironKg, META.totalKg), ironFalls: P(iron.falls, META.falls, 1),
    ironElse: P(iron.elsewhere, GROUPS.reduce((a, g) => a + g.elsewhere, 0), 1), ironAta: P(iron.antarctica, ata.finds + ata.falls, 1),
    hF: P(H_SHARE.falls.h, H_SHARE.falls.n), hA: P(H_SHARE.antarctica.h, H_SHARE.antarctica.n), hD: P(H_SHARE.desert.h, H_SHARE.desert.n), hE: P(H_SHARE.elsewhere.h, H_SHARE.elsewhere.n),
    rho: Number.isFinite(rhoV) ? num(rhoV, language, 2) : "—", ns: scat.length, fy: num(fallsPerYear, language, 1), fr: L(META.fallsRecent),
    land: L(Math.round(landMkm2)), exp: L(Math.round(expected1kg / 100) * 100), sa: sa.length, sa1: sa[0]?.name ?? "—", sa1kg: kgFmt(sa[0]?.kg ?? null),
    saMx: sa.filter((s) => s.iso === "MEX").length, saUs: sa.filter((s) => s.iso === "USA").length,
  };

  return (
    <div className="viz lp fw ws mt">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "recFilter", "Recovered as")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "recFilter", "Recovered as")}>
            {(["all", "falls", "finds"] as Recovery[]).map((r) => <button key={r} type="button" role="radio" aria-checked={recovery === r} className={recovery === r ? "on" : ""} onClick={() => setRecovery(r)}>{recLabel(r)}</button>)}
          </div>
        </div>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "setFilter", "Setting")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "setFilter", "Setting")}>
            <button type="button" role="radio" aria-checked={setting === "all"} className={setting === "all" ? "on" : ""} onClick={() => setSetting("all")}>{tr(language, "all", "All")}</button>
            {SETTING_KEYS.filter((s) => s !== "unknown").map((s) => (
              <button key={s} type="button" role="radio" aria-checked={setting === s} className={setting === s ? "on" : ""} onClick={() => setSetting(s)}>
                <span className="ws-dot" style={{ background: SETTING_COLOR[s] }} aria-hidden="true" />{setLabel(s)}
              </button>
            ))}
          </div>
        </div>
        <p className="muted fw-scope">{tr(language, "scopeNote", "A fall is a meteorite seen coming down and then collected; a find is one picked up later with no witness. Hot deserts here are the Sahara, Arabia, the Atacama and Australia, assigned by country.")}</p>
        <button type="button" className="gw-reset" disabled={!filtersOn} onClick={() => { setRecovery("all"); setSetting("all"); }}>{tr(language, "reset", "Reset")}</button>
      </div>

      {/* Key numbers */}
      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiTotal", "Known meteorites")} value={L(total)}
          note={tr(language, "kpiTotalNote", "{f} falls · {d} finds · catalogue to {y}", { f: L(META.falls), d: L(META.finds), y: META.lastYear })} />
        <KpiCard label={tr(language, "kpiAta", "Found in Antarctica")} value={P(ata.finds, total)} note={tr(language, "kpiAtaNote", "{n} meteorites · median {m}", { n: L(ata.finds), m: gFmt(MEDIAN_MASS.antarctica) })} />
        <KpiCard label={tr(language, "kpiDesert", "Found in hot deserts")} value={P(des.falls + des.finds, total)} note={tr(language, "kpiDesertNote", "{n} · Sahara, Arabia, Atacama, Australia", { n: L(des.falls + des.finds) })} />
        <KpiCard label={tr(language, "kpiFalls", "Witnessed falls a year")} value={num(fallsPerYear, language, 1)} note={tr(language, "kpiFallsNote", "1950–2009 average · {n} falls", { n: L(META.fallsRecent) })} />
        <KpiCard label={homeRow ? tr(language, "kpiHome", "{c}", { c: cName(homeRow.iso) }) : tr(language, "kpiHomeNone", "Your country")}
          value={homeRow ? L(homeRow.falls + homeRow.finds) : "0"}
          note={homeRow ? tr(language, "kpiHomeNote", "{f} falls · heaviest {h}", { f: L(homeRow.falls), h: homeRow.heaviest ? `${homeRow.heaviest.name}, ${kgFmt(homeRow.heaviest.kg)}` : "—" }) : tr(language, "kpiHomeEmpty", "no meteorite recorded in this table")} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {card("map", `A · ${tr(language, "mapEyebrow", "Around the world")}`, tr(language, "mapTitle", "Where meteorites have been recovered"),
        tr(language, "mapLead", "{n} meteorites with coordinates in 2° cells ({scope}); dot size grows with the count. Blue: Antarctica, orange: hot deserts, green: elsewhere. White rings: famous meteorites such as Allende and Canyon Diablo; copper rings: cells in Mexico, the United States and your country.", { n: L(cells.reduce((a, c) => a + count(c[2], c[3]), 0)), scope }),
        <figure className="chart">
          <DataGlobe points={points} ariaLabel={tr(language, "mapAria", "Map of meteorite finds and falls in 2-degree cells, coloured by setting")}
            onHover={(h) => setHover(h?.label ?? "")} fallback={flat} />
          <figcaption className="legend cmap__legend">
            {SETTING_KEYS.filter((s) => s !== "unknown").map((s) => <span key={s}><i style={{ background: SETTING_COLOR[s] }} />{setLabel(s)}</span>)}
          </figcaption>
          <p className="readout" aria-live="polite">{hover || tr(language, "mapHint", "Drag to turn the globe; hover a dot to read it.")}</p>
        </figure>, true)}

      <div className="fw-grid">
        {card("settings", `B · ${tr(language, "setEyebrow", "Ice and sand")}`, tr(language, "setTitle", "Most meteorites come from Antarctica and hot deserts"),
          tr(language, "setLead", "Every valid meteorite by where it was recovered. Copper: seen falling; teal: found later. Antarctica has no witnessed falls; almost all falls are in populated places."),
          <BarChartCard rows={settingRows} colors={[FALL_COLOR, FIND_COLOR]} legend={fallFind} labelWidth={130} fmt={L}
            ariaLabel={tr(language, "setAria", "Meteorites by collection setting, falls and finds")} hint={barHint} />)}

        {card("countries", `C · ${tr(language, "ctyEyebrow", "Countries")}`, tr(language, "ctyTitle", "Top 20 countries and areas"),
          tr(language, "ctyLead", "Ranked by {scope}. Copper: Mexico, the United States and your country (below the rule when outside the top 20).", { scope }),
          <BarChartCard rows={[...top.map(ctyRow), ...pinned.map(ctyRow)]} pinnedFrom={pinned.length ? top.length : undefined} colors={[FALL_COLOR, FIND_COLOR]} legend={fallFind} labelWidth={150} fmt={L}
            ariaLabel={tr(language, "ctyAria", "Countries by number of meteorites")} hint={barHint} />)}

        {card("composition", `D · ${tr(language, "compEyebrow", "What they are made of")}`, tr(language, "compTitle", "Mostly stony chondrites"),
          tr(language, "compLead", "Composition groups of {scope}, simplified from the official classes. Ordinary chondrites are stony meteorites from asteroids that never melted.", { scope: recovery === "all" ? tr(language, "allMeteorites", "all meteorites") : recLabel(recovery).toLowerCase() }),
          <DonutCard slices={compSlices} center={L(compSlices.reduce((a, s) => a + s.value, 0))} centerNote={tr(language, "compCenter", "meteorites")}
            ariaLabel={tr(language, "compAria", "Meteorites by composition group")} hint={tr(language, "donutHint", "Hover or focus a slice to read it.")} />)}

        {card("mass", `E · ${tr(language, "massEyebrow", "Weight")}`, tr(language, "massTitle", "Irons carry most of the weight"),
          tr(language, "massLead", "Recorded mass by group, in tonnes. Irons are {c} of the meteorites but {m} of the {t} recorded.", { c: qv.ironC, m: qv.ironM, t: kgFmt(META.totalKg) }),
          <BarChartCard rows={massRows} colors={[FALL_COLOR, FIND_COLOR]} legend={fallFind} labelWidth={180} fmt={(v) => (v >= 10 ? L(v) : num(v, language, 1))}
            ariaLabel={tr(language, "massAria", "Recorded mass by composition group, tonnes")} hint={barHint} />)}

        {card("mix", `F · ${tr(language, "mixEyebrow", "A biased sample")}`, tr(language, "mixTitle", "Falls, ice finds and desert finds differ"),
          tr(language, "mixLead", "Share of each composition group, in %. Outside Antarctica and the deserts, irons are {e} of finds against {f} of falls: an iron is easy to spot and slow to rust away.", { e: qv.ironElse, f: qv.ironFalls }),
          <BarChartCard rows={mixRows} colors={GROUPS.map((g) => GROUP_COLOR[g.key])} legend={GROUPS.map((g) => grpLabel(g.key))} labelWidth={170} fmt={(v) => pc(v, language)}
            ariaLabel={tr(language, "mixAria", "Composition of falls and of finds by setting")} hint={barHint} />)}

        {card("hist", `G · ${tr(language, "histEyebrow", "Size")}`, tr(language, "histTitle", "Most finds are pebbles; most falls weigh kilos"),
          tr(language, "histLead", "Meteorites by recorded mass (log bins). Median: {a} for Antarctic finds, {d} for desert finds, {f} for falls. Small dark stones are easy to see on ice.", { a: qv.medA, d: qv.medD, f: qv.medF }),
          <BarChartCard rows={histRows} colors={[FALL_COLOR, FIND_COLOR]} legend={fallFind} labelWidth={120} fmt={L}
            ariaLabel={tr(language, "histAria", "Histogram of meteorite mass")} hint={barHint} />)}

        {card("decades", `H · ${tr(language, "decEyebrow", "Frequency")}`, tr(language, "decTitle", "Witnessed falls per decade"),
          tr(language, "decLead", "Falls recorded by year of fall, 1800–2009. From 1940 to 2009 the catalogue gained {y} a year on average, with no upward trend. Copper: the 1960s, decade of Allende.", { y: num(FALLS_BY_DECADE.filter((d) => d.decade >= 1940 && d.decade <= 2000).reduce((a, d) => a + d.n, 0) / 70, language, 1) }),
          <BarChartCard rows={decadeRows} colors={[FALL_COLOR]} labelWidth={70} fmt={L}
            ariaLabel={tr(language, "decAria", "Witnessed meteorite falls per decade")} hint={barHint} />)}

        {card("years", `I · ${tr(language, "yearEyebrow", "Expeditions")}`, tr(language, "yearTitle", "Finds per year since 1950"),
          tr(language, "yearLead", "Year of find by setting. Antarctic finds in this table jump from a handful to {n} in {y}; desert finds rise in the 1990s and 2000s. Recent years are incomplete because classification takes time.", { n: L(firstBig.antarctica), y: firstBig.year }),
          <LineChartCard series={yearSeries} yFmt={L} xStep={10} ariaLabel={tr(language, "yearAria", "Meteorite finds per year by setting")} hint={tr(language, "lineHint", "Hover or focus a year to read it.")} />)}

        {card("heavy", `J · ${tr(language, "heavyEyebrow", "Giants")}`, tr(language, "heavyTitle", "The 20 heaviest meteorites"),
          tr(language, "heavyLead", "Total recorded mass, tonnes. Copper: Mexico, the United States and your country; Mexico has two of the heaviest, Chupaderos and Bacubirito."),
          <BarChartCard rows={heavyRows} colors={[GROUP_COLOR.iron]} labelWidth={150} fmt={(v) => num(v, language, v >= 10 ? 0 : 1)}
            ariaLabel={tr(language, "heavyAria", "The heaviest meteorites, tonnes")} hint={barHint} />)}

        {card("hshare", `K · ${tr(language, "hEyebrow", "A test from the literature")}`, tr(language, "hTitle", "Are desert finds richer in H chondrites?"),
          tr(language, "hLead", "Share of the H group among ordinary (H and L/LL) chondrites, in %. Hutzler et al. (2016) report an excess of H in hot-desert finds compared with falls and Antarctic finds."),
          <BarChartCard rows={hRows} colors={["var(--ws-bar)"]} labelWidth={170} fmt={(v) => pc(v, language)}
            ariaLabel={tr(language, "hAria", "Share of H chondrites among ordinary chondrites by recovery")} hint={barHint} />)}

        {card("scatter", `L · ${tr(language, "scEyebrow", "Falls and people")}`, tr(language, "scTitle", "Are falls seen where people live?"),
          tr(language, "scLead", "{n} countries larger than 20,000 km² with at least one witnessed fall: falls per million km² against people per km² (World Bank, log scale). Spearman's ρ = {r}. Faded: fewer than 5 falls. Values above 150 are drawn at 150.", { n: scat.length, r: qv.rho }),
          <div className="ws-scroll"><ScatterCard points={scatPts} fits={[]} logX xDomain={[1, 1500]} xTicks={[1, 10, 100, 1000]} xFmt={(v) => L(v)} yDomain={[0, 150]}
            xLabel={tr(language, "scX", "People per km²")} yLabel={tr(language, "scY", "Falls per million km²")}
            legend={(["desert", "elsewhere"] as const).map((s) => ({ label: setLabel(s), color: SETTING_COLOR[s] }))}
            ariaLabel={tr(language, "scAria", "Scatter of witnessed falls per area against population density")} hint={tr(language, "scHint", "Hover or focus a dot. Labelled: Mexico and the United States.")} /></div>, true)}
      </div>

      {card("table", tr(language, "tableEyebrow", "Every country"), tr(language, "tableTitle", "{n} countries and areas, sortable", { n: COUNTRIES.length }),
        tr(language, "tableLead", "Meteorites placed in each country by their coordinates or by the collection area in their name. Search by name or code, filter by setting or region. Mexico, the United States and your country stay pinned."),
        <DataTable rows={COUNTRIES} columns={columns} rowKey={(c) => c.iso} language={language} sort={{ key: "total" }} rank pageSize={25}
          search={(c) => `${cName(c.iso)} ${c.name} ${c.iso} ${c.heaviest?.name ?? ""}`} filters={filters} highlight={(c) => HIGHLIGHT.has(c.iso)} pin={(c) => HIGHLIGHT.has(c.iso)} />, true)}

      <DayQuestions language={language} v={qv} />

      <section className="card takeaways">
        <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
        <ul>
          <li><strong>{tr(language, "t1Head", "Where we look decides what we find.")}</strong> {tr(language, "t1", "Antarctica ({a}) and hot deserts ({d}) hold most known meteorites, not because more fall there but because they last and stand out there.", { a: qv.ata, d: qv.des })}</li>
          <li><strong>{tr(language, "t2Head", "Falls follow people.")}</strong> {tr(language, "t2", "Witnessed falls per area rise with population density (Spearman's ρ = {r} across {n} countries): someone has to see the fireball.", { r: qv.rho, n: qv.ns })}</li>
          <li><strong>{tr(language, "t3Head", "Count and weight tell different stories.")}</strong> {tr(language, "t3", "Irons are {c} of meteorites but {m} of the recorded mass; the typical Antarctic find weighs {a}.", { c: qv.ironC, m: qv.ironM, a: qv.medA })}</li>
          <li><strong>{tr(language, "t4Head", "Sonora and Arizona.")}</strong> {tr(language, "t4", "{n} meteorites are recorded in the Sonora–Arizona box ({mx} in Mexico, {us} in the United States); the heaviest is {h} ({kg}).", { n: qv.sa, mx: qv.saMx, us: qv.saUs, h: qv.sa1, kg: qv.sa1kg })}</li>
        </ul>
      </section>

      <DayQuality language={language} v={{ rec: L(META.records), valid: L(META.valid), relict: META.relict, xy: L(META.withCoords), pref: L(META.placedByPrefix), area: L(META.placedByArea), none: META.noPlace, mass: L(META.withMass), year: L(META.withYear), last: META.lastYear }} />

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "One JSON is built ahead of time; the page calls no API. The source is NASA's Meteorite Landings table on data.nasa.gov, compiled from The Meteoritical Society's Meteoritical Bulletin Database: {r} records, of which {v} are valid meteorites (relicts, heavily weathered remnants, are left out). It stops in {y}; tens of thousands of meteorites approved since then are not included.", { r: L(META.records), v: L(META.valid), y: META.lastYear })}</p>
          <p>{tr(language, "method2", "Countries come from coordinates tested against Natural Earth outlines (points up to 250 km off a simplified coast go to the nearest country; latitudes south of 60° are Antarctica). Rows without coordinates take the country of their named collection area when at least 95% of same-named rows with coordinates agree, or a hand list of Antarctic ice fields; Northwest Africa and Sahara finds are Saharan but their country is unknown. Hot deserts are a country-level proxy. Composition groups simplify the official classes. The fall-rate comparison uses Halliday et al. (1989) and World Bank land area ({l} million km², {y}).", { l: qv.land, y: META.worldLandYear })}</p>
        </div>
        <p className="method__sources">
          {tr(language, "sources", "Attribution")}:{" "}
          <a href="https://data.nasa.gov/dataset/meteorite-landings" rel="noopener">NASA, Meteorite Landings</a> ({tr(language, "nasaTerms", "public access; license not specified; data from The Meteoritical Society")})
          {" · "}<a href="https://www.naturalearthdata.com/" rel="noopener">Natural Earth</a> ({tr(language, "pd", "public domain")})
          {" · "}<a href="https://data.worldbank.org/indicator/AG.LND.TOTL.K2" rel="noopener">World Bank</a> (CC BY 4.0)
          {" · "}{tr(language, "dataOf", "data of {d}", { d: fmtDate(CAPTURED_AT, language) })}
        </p>
        <DaySources checkedOn={fmtDate(CAPTURED_AT, language)} language={language} />
      </section>
    </div>
  );
}
