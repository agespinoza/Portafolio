import StudyFacts from "../StudyFacts.jsx";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import {
  type Category, type Country, type Place, BY_ID, BY_ISO, CATEGORIES, CHAINS, CHECKS, COLOURS, COUNTRIES, PERIOD, PLACE_PRODUCTS, PNAS, PRODUCTS,
  REGIONS, SYSTEMS, WORLD, binCounts, perDay, total,
} from "./data";
import { type BarRow, type Point, type Slice, BarChartCard, DonutCard, ScatterCard } from "../day-006-food-waste/Charts";
import { spearman } from "../day-014-submarine-cables/SubmarineCablesDay";
import { CountryTable, HOME_HL, KpiCard } from "./Panels";
import { CountryMap, homeName } from "../kit";
import { tr, num, pc, fmtDate } from "./text";
import { WaterQuality, WaterQuestions, WaterSources } from "./Research";

export { REFS } from "./Research";

type CatFilter = Category | "all";
const REGION_COLOR = ["var(--ws-alphabet)", "var(--ws-abjad)", "var(--ws-abugida)", "var(--ws-syllabary)", "var(--ws-logo)", "var(--ws-featural)", "var(--ws-living)"];
const TOTAL_EDGES = [0, 750, 1000, 1250, 1500, 1750, 2000, 2500, 3000];

export default function WaterFootprintDay() {
  const language: string = useLanguage();
  const [cat, setCat] = useState<CatFilter>("all");
  const [region, setRegion] = useState("all");
  const [family, setFamily] = useState(false);

  const catLabel = (c: Category) => tr(language, `cat_${c}`, { staples: "Staples", produce: "Fruit and vegetables", treats: "Drinks and treats", animal: "Animal products", fibre: "Fibres and leather" }[c]);
  const regionLabel = useCallback((r: string | null) => (r ? tr(language, `reg_${r.replace(/\W/g, "")}`, r) : tr(language, "regionOther", "Not in World Bank list")), [language]);
  const placeLabel = (p: Place) => tr(language, `place_${p}`, { World: "World average", Mexico: "Mexico", USA: "United States", Sonora: "Sonora", Arizona: "Arizona" }[p]);
  const pLabel = (id: string) => tr(language, `p_${id}`, BY_ID.get(id)!.label);
  const sysLabel = (s: string) => tr(language, `sys_${s.replace(/\W/g, "")}`, s);
  const colourLegend = [tr(language, "green", "Green (rain)"), tr(language, "blue", "Blue (rivers, aquifers)"), tr(language, "grey", "Grey (pollution)")];
  const L = (v: number) => num(v, language);

  const products = useMemo(() => PRODUCTS.filter((p) => cat === "all" || p.category === cat), [cat]);
  const list = useMemo(() => COUNTRIES.filter((c) => region === "all" || c.region === region), [region]);
  const scope = region === "all" ? tr(language, "allRegions", "all regions") : regionLabel(region);
  const catScope = cat === "all" ? tr(language, "allProducts", "all products") : catLabel(cat);

  // ---- recomputed values ----
  const mex = BY_ISO.get("MEX")!, usa = BY_ISO.get("USA")!;
  const w = (id: string) => total(BY_ID.get(id)!.byPlace.World);
  const blueShare = (id: string, p: Place) => { const v = BY_ID.get(id)!.byPlace[p]; return v ? (100 * v[1]) / total(v) : NaN; };
  const sorted = [...products].sort((a, b) => total(b.byPlace.World) - total(a.byPlace.World));
  const top = sorted[0], low = sorted[sorted.length - 1];
  const sys = (p: string, s: string) => SYSTEMS.find((x) => x.product === p && x.system === s)!;
  const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
  const withStress = COUNTRIES.filter((c) => c.waterStress != null);
  const rhoAll = spearman(withStress.map((c) => c.total), withStress.map((c) => c.waterStress!));
  const scatterSet = list.filter((c) => c.waterStress != null && c.waterStress > 0);
  const rho = scatterSet.length >= 3 ? spearman(scatterSet.map((c) => c.total), scatterSet.map((c) => c.waterStress!)) : NaN;

  const facts = [
    { title: tr(language, "f1Head", "A kilo of coffee, about {c} litres", { c: L(w("coffee")) }), text: tr(language, "f1", "Growing and roasting one kilo of coffee takes about {c} litres of water on average; one kilo of tomatoes takes {t}.", { c: L(w("coffee")), t: L(w("tomatoes")) }) },
    { title: tr(language, "f2Head", "About {d} litres a day per person", { d: L(Math.round(perDay(WORLD.total) / 5) * 5) }), text: tr(language, "f2", "That is the world average water footprint of what one person eats, drinks and uses ({m} m³ a year). Most of it is hidden in food: agriculture is {a}% of the total.", { m: L(WORLD.total), a: PNAS.agriculture }) },
    { title: tr(language, "f3Head", "Jeans start in a cotton field"), text: tr(language, "f3", "One kilo of cotton fabric needs about {f} litres of water. In Sonora, {s} of the cotton's water is irrigation water from rivers and aquifers.", { f: L(w("cottonfabric")), s: pc(blueShare("cottonlint", "Sonora"), language) }) },
  ];

  // ---- charts ----
  const productRows: BarRow[] = sorted.map((p) => {
    const v = p.byPlace.World!;
    return { id: p.id, label: pLabel(p.id), segments: [...v], highlight: p.id === "coffee" || p.id === "cottonfabric" || p.id === "beef",
      readout: tr(language, "prodReadout", "{p}: {t} L/kg on average ({g} green, {b} blue, {y} grey)", { p: pLabel(p.id), t: L(total(v)), g: L(v[0]), b: L(v[1]), y: L(v[2]) }) };
  });
  const chainRows: BarRow[] = CHAINS.flatMap((c) => c.ids.map((id) => {
    const v = BY_ID.get(id)!.byPlace.World!;
    return { id, label: pLabel(id), segments: [...v], readout: tr(language, "chainReadout", "{p}: {t} L/kg ({chain})", { p: pLabel(id), t: L(total(v)), chain: tr(language, `chain_${c.key}`, c.key) }) };
  }));
  const sysOrder = ["Grazing", "Mixed", "Industrial"] as const;
  const sysProducts = ["beef", "pork", "poultry", "milk", "eggs"];
  const sysRows: BarRow[] = sysProducts.flatMap((p) => sysOrder.map((s) => {
    const v = sys(p, s).wf;
    return { id: `${p}-${s}`, label: `${pLabel(p)} · ${sysLabel(s)}`, segments: [...v],
      readout: tr(language, "sysReadout", "{p}, {s} systems: {t} L/kg ({g} green, {b} blue, {y} grey)", { p: pLabel(p), s: sysLabel(s), t: L(total(v)), g: L(v[0]), b: L(v[1]), y: L(v[2]) }) };
  }));
  const placeRows: BarRow[] = PLACE_PRODUCTS.flatMap((id) => (["World", "Mexico", "Sonora", "USA", "Arizona"] as Place[]).filter((p) => BY_ID.get(id)!.byPlace[p]).map((p) => {
    const v = BY_ID.get(id)!.byPlace[p]!;
    return { id: `${id}-${p}`, label: `${pLabel(id)} · ${placeLabel(p)}`, segments: [...v], highlight: p === "Sonora" || p === "Arizona",
      readout: tr(language, "placeReadout", "{p} in {place}: {t} L/kg, {bs} blue", { p: pLabel(id), place: placeLabel(p), t: L(total(v)), bs: pc((100 * v[1]) / total(v), language) }) };
  }));
  const colourSlices: Slice[] = [
    { key: "green", label: colourLegend[0], value: PNAS.green, color: COLOURS[0], readout: tr(language, "colourReadout", "{c}: {v}% of humanity's water footprint, 1996–2005", { c: colourLegend[0], v: PNAS.green }) },
    { key: "blue", label: colourLegend[1], value: PNAS.blue, color: COLOURS[1], readout: tr(language, "colourReadout", "{c}: {v}% of humanity's water footprint, 1996–2005", { c: colourLegend[1], v: PNAS.blue }) },
    { key: "grey", label: colourLegend[2], value: PNAS.grey, color: COLOURS[2], readout: tr(language, "colourReadout", "{c}: {v}% of humanity's water footprint, 1996–2005", { c: colourLegend[2], v: PNAS.grey }) },
  ];
  const useSlices: Slice[] = ([["agri", WORLD.agri, "var(--wf-green)"], ["industrial", WORLD.industrial, "var(--ws-abugida)"], ["domestic", WORLD.domestic, "var(--wf-blue)"]] as const).map(([k, v, color]) => ({
    key: k, label: tr(language, `use_${k}`, { agri: "Agricultural products", industrial: "Industrial products", domestic: "Household water" }[k]), value: v, color,
    readout: tr(language, "useReadout", "{u}: {v} m³ per person a year, {p} of the world average", { u: tr(language, `use_${k}`, { agri: "Agricultural products", industrial: "Industrial products", domestic: "Household water" }[k]), v: L(v), p: pc((100 * v) / WORLD.total, language, 1) }),
  }));
  const topCountries: BarRow[] = [...list].sort((a, b) => b.total - a.total).slice(0, 20).map((c) => ({
    id: c.iso, label: c.name, segments: [c.green, c.blue, c.grey], highlight: c.iso === "MEX" || c.iso === "USA",
    readout: tr(language, "countryReadout", "{c}: {t} m³ per person a year ({d} L a day); {e} comes from other countries", { c: c.name, t: L(c.total), d: L(perDay(c.total)), e: pc(c.externalPct, language) }),
  }));
  const pinMx = !topCountries.some((r) => r.id === "MEX") && list.includes(mex);
  const pinUs = !topCountries.some((r) => r.id === "USA") && list.includes(usa);
  const pins = [pinMx ? mex : null, pinUs ? usa : null].filter((c): c is Country => !!c).map((c) => ({
    id: c.iso, label: c.name, segments: [c.green, c.blue, c.grey], highlight: true,
    readout: tr(language, "countryReadout", "{c}: {t} m³ per person a year ({d} L a day); {e} comes from other countries", { c: c.name, t: L(c.total), d: L(perDay(c.total)), e: pc(c.externalPct, language) }),
  }));
  const counts = binCounts(list.map((c) => c.total), TOTAL_EDGES);
  const binLabel = (i: number) => (i < TOTAL_EDGES.length - 1 ? `${L(TOTAL_EDGES[i])}–${L(TOTAL_EDGES[i + 1])}` : `≥ ${L(TOTAL_EDGES[i])}`);
  const histRows: BarRow[] = TOTAL_EDGES.map((_, i) => ({
    id: String(i), label: binLabel(i), segments: [counts[i]],
    highlight: [mex, usa].some((c) => list.includes(c) && c.total >= TOTAL_EDGES[i] && (i === TOTAL_EDGES.length - 1 || c.total < TOTAL_EDGES[i + 1])),
    readout: tr(language, "histReadout", "{b} m³ per person a year: {n} countries", { b: binLabel(i), n: counts[i] }),
  }));
  const points: Point[] = scatterSet.map((c) => ({
    id: c.iso, label: c.name, x: c.waterStress!, y: c.total, color: REGION_COLOR[Math.max(0, REGIONS.indexOf(c.region ?? "")) % REGION_COLOR.length],
    measured: true, highlight: c.iso === "MEX" || c.iso === "USA",
    readout: tr(language, "scatterReadout", "{c}: footprint {t} m³ per person (1996–2005), water stress {s} ({y})", { c: c.name, t: L(c.total), s: pc(c.waterStress!, language, 1), y: c.waterStressYear ?? "—" }),
  }));

  const qv = {
    np: PRODUCTS.length, nc: COUNTRIES.length, ns: withStress.length, lo: L(Math.min(...PRODUCTS.map((p) => total(p.byPlace.World)))), loName: pLabel([...PRODUCTS].sort((a, b) => total(a.byPlace.World) - total(b.byPlace.World))[0].id),
    hi: L(Math.max(...PRODUCTS.map((p) => total(p.byPlace.World)))), hiName: pLabel([...PRODUCTS].sort((a, b) => total(b.byPlace.World) - total(a.byPlace.World))[0].id),
    beef: L(w("beef")), lentils: L(w("lentils")), graze: L(total(sys("beef", "Grazing").wf)), ind: L(total(sys("beef", "Industrial").wf)),
    w: L(WORLD.total), wd: L(Math.round(perDay(WORLD.total))), mx: num(mex.total, language, 1), mxExt: pc(mex.externalPct, language), us: num(usa.total, language, 1), usExt: pc(usa.externalPct, language),
    med: L(med(COUNTRIES.map((c) => c.total))), fabric: L(w("cottonfabric")), seed: L(w("seedcotton")), coffee: L(w("coffee")),
    rho: num(rhoAll, language, 2), sonoraBlue: pc(blueShare("cottonlint", "Sonora"), language), azBlue: pc(blueShare("cottonlint", "Arizona"), language), worldBlue: pc(blueShare("cottonlint", "World"), language),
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
  const litre = (v: number) => (v >= 1000 ? `${num(v / 1000, language, 1)}k` : L(v));

  return (
    <div className="viz lp fw ws wf">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "catFilter", "Products")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "catFilter", "Products")}>
            <button type="button" role="radio" aria-checked={cat === "all"} className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>{tr(language, "all", "All")}</button>
            {CATEGORIES.map((c) => <button key={c} type="button" role="radio" aria-checked={cat === c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{catLabel(c)}</button>)}
          </div>
        </div>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "regionFilter", "Countries")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "regionFilter", "Countries")}>
            <button type="button" role="radio" aria-checked={region === "all"} className={region === "all" ? "on" : ""} onClick={() => setRegion("all")}>{tr(language, "all", "All")}</button>
            {REGIONS.map((r, i) => (
              <button key={r} type="button" role="radio" aria-checked={region === r} className={region === r ? "on" : ""} onClick={() => setRegion(r)}>
                <span className="ws-dot" style={{ background: REGION_COLOR[i % REGION_COLOR.length] }} aria-hidden="true" />{regionLabel(r)}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className={`sc-family${family ? " on" : ""}`} aria-pressed={family} onClick={() => setFamily(!family)}>
          {family ? tr(language, "familyOff", "Show all charts") : tr(language, "familyOn", "Family mode")}
        </button>
        <p className="muted fw-scope">{tr(language, "scopeNote", "Water footprints are model estimates by Mekonnen & Hoekstra for {p}: litres of water per kilo of product, and cubic metres per person per year of national consumption. Green is rainwater, blue is river and groundwater, grey is water needed to dilute pollution.", { p: PERIOD })}</p>
        <button type="button" className="gw-reset" disabled={!(cat !== "all" || region !== "all")} onClick={() => { setCat("all"); setRegion("all"); }}>{tr(language, "reset", "Reset")}</button>
      </div>

      {/* Key numbers */}
      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiWorld", "World, per person")} value={`${L(Math.round(perDay(WORLD.total)))} L`}
          note={tr(language, "kpiWorldNote", "a day · {m} m³ a year, {p}", { m: L(WORLD.total), p: PERIOD })} />
        <KpiCard label={tr(language, "kpiMexico", "Mexico, per person")} value={`${num(mex.total, language, 1)} m³`}
          note={tr(language, "kpiMexicoNote", "a year · {d} L a day · {e} from abroad", { d: L(Math.round(perDay(mex.total))), e: pc(mex.externalPct, language) })} />
        <KpiCard label={tr(language, "kpiUsa", "United States, per person")} value={`${num(usa.total, language, 1)} m³`}
          note={tr(language, "kpiUsaNote", "a year · {d} L a day · {e} from abroad", { d: L(Math.round(perDay(usa.total))), e: pc(usa.externalPct, language) })} />
        <KpiCard label={tr(language, "kpiAgri", "Linked to agriculture")} value={`${PNAS.agriculture}%`}
          note={tr(language, "kpiAgriNote", "of humanity's water footprint (Hoekstra & Mekonnen 2012)")} />
        <KpiCard label={tr(language, "kpiTop", "Thirstiest product")} value={top ? `${L(total(top.byPlace.World))} L/kg` : "—"}
          note={top ? tr(language, "kpiTopNote", "{p} · {scope} · lowest: {l}, {lv} L/kg", { p: pLabel(top.id), scope: catScope, l: pLabel(low.id), lv: L(total(low.byPlace.World)) }) : "—"} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {card("products", `A · ${tr(language, "prodEyebrow", "Litres per kilo")}`, tr(language, "prodTitle", "The water behind a kilo of everyday products"),
        tr(language, "prodLead", "Global averages for {scope} ({n} products), green + blue + grey. Copper: roasted coffee, cotton fabric and beef. 1 m³ per ton = 1 litre per kilo.", { scope: catScope, n: products.length }),
        <BarChartCard rows={productRows} colors={COLOURS} legend={colourLegend} labelWidth={190} scroll={productRows.length > 24} fmt={litre}
          ariaLabel={tr(language, "prodAria", "Water footprint per kilo of each product, litres")} hint={barHint} />, true)}

      {card("map", tr(language, "mapEyebrow", "Around the world"), tr(language, "mapTitle", "How much water each country's consumption uses"),
        tr(language, "mapLead", "Water footprint of national consumption, m³ per person a year, {p}, including water used abroad to make imports. Copper outlines: Mexico, the United States and your country.", { p: PERIOD }),
        <CountryMap language={language} highlight={HOME_HL}
          rows={COUNTRIES.map((c) => ({ iso3: c.iso, value: c.total, label: tr(language, "mapReadout", "{c}: {m} m³ per person a year ({d} L a day), {e} from abroad", { c: homeName(c.iso, language), m: L(c.total), d: L(Math.round(perDay(c.total))), e: pc(c.externalPct, language) }) }))}
          breaks={[1200, 1400, 1700, 2100]} legend={["< 1,200 m³", "1,200–1,400", "1,400–1,700", "1,700–2,100", "2,100+"]}
          ariaLabel={tr(language, "mapAria", "Map of water footprint per person by country")} hint={tr(language, "mapHint", "Hover or tap a country to read it; drag to turn the globe.")} />, true)}

      {!family && (
        <div className="fw-grid">
          {card("chains", `B · ${tr(language, "chainEyebrow", "From field to product")}`, tr(language, "chainTitle", "Processing concentrates the water"),
            tr(language, "chainLead", "The water of the harvest is assigned to the products made from it, so a kilo of roasted coffee, chocolate or cotton fabric carries more than a kilo of the raw crop."),
            <BarChartCard rows={chainRows} colors={COLOURS} legend={colourLegend} labelWidth={190} fmt={litre}
              ariaLabel={tr(language, "chainAria", "Water footprint along processing chains")} hint={barHint} />)}

          {card("systems", `C · ${tr(language, "sysEyebrow", "How animals are raised")}`, tr(language, "sysTitle", "Meat, milk and eggs by production system"),
            tr(language, "sysLead", "World averages by system. For meat and eggs, grazing has the largest footprint, mostly green rain; industrial systems use more blue and grey water (Mekonnen & Hoekstra 2012). For milk the three systems are close."),
            <BarChartCard rows={sysRows} colors={COLOURS} legend={colourLegend} labelWidth={200} fmt={litre}
              ariaLabel={tr(language, "sysAria", "Water footprint of animal products by production system")} hint={barHint} />)}

          {card("places", `D · ${tr(language, "placeEyebrow", "Sonora and Arizona")}`, tr(language, "placeTitle", "Same crop, different water"),
            tr(language, "placeLead", "Mexico, the United States, Sonora and Arizona against the world average. In the desert most of the water is blue: irrigation from rivers and aquifers. Copper: Sonora and Arizona."),
            <BarChartCard rows={placeRows} colors={COLOURS} legend={colourLegend} labelWidth={210} scroll fmt={litre}
              ariaLabel={tr(language, "placeAria", "Crop water footprints in Mexico, the United States, Sonora and Arizona")} hint={barHint} />)}

          {card("colours", `E · ${tr(language, "colEyebrow", "Three colours")}`, tr(language, "colTitle", "Humanity's water footprint by colour"),
            tr(language, "colLead", "{g} Gm³ a year in 1996–2005 (Hoekstra & Mekonnen 2012). Most of it is rain that falls on fields; blue water is what rivers and aquifers give up.", { g: L(PNAS.globalGm3) }),
            <DonutCard slices={colourSlices} center={`${L(PNAS.globalGm3)}`} centerNote={tr(language, "colCenter", "Gm³ a year")}
              ariaLabel={tr(language, "colAria", "Global water footprint by colour")} hint={tr(language, "donutHint", "Hover or focus a slice to read it.")} />)}

          {card("uses", `F · ${tr(language, "useEyebrow", "What it is for")}`, tr(language, "useTitle", "Food, goods or the tap?"),
            tr(language, "useLead", "The world average of {w} m³ per person a year, split by use. Household tap water is a small part; most water is embedded in food.", { w: L(WORLD.total) }),
            <DonutCard slices={useSlices} center={L(WORLD.total)} centerNote={tr(language, "useCenter", "m³ per person a year")}
              ariaLabel={tr(language, "useAria", "World water footprint per person by use")} hint={tr(language, "donutHint", "Hover or focus a slice to read it.")} />)}

          {card("countries", `G · ${tr(language, "ctyEyebrow", "Per person")}`, tr(language, "ctyTitle", "Top 20 countries by water footprint per person"),
            tr(language, "ctyLead", "Water footprint of national consumption in {scope}, m³ per person a year, including water used abroad to make imports. Copper: Mexico and the United States (shown below the rule when outside the top 20).", { scope }),
            <BarChartCard rows={[...topCountries, ...pins]} pinnedFrom={pins.length ? topCountries.length : undefined} colors={COLOURS} legend={colourLegend} labelWidth={170} fmt={L}
              ariaLabel={tr(language, "ctyAria", "Countries by water footprint per person")} hint={barHint} />)}

          {card("hist", `H · ${tr(language, "histEyebrow", "Distribution")}`, tr(language, "histTitle", "How footprints per person are spread"),
            tr(language, "histLead", "{n} countries in {scope} by m³ per person a year. The world average is {w}; copper marks the bins of Mexico and the United States.", { n: list.length, scope, w: L(WORLD.total) }),
            <BarChartCard rows={histRows} colors={["var(--wf-blue)"]} labelWidth={110} fmt={L}
              ariaLabel={tr(language, "histAria", "Histogram of water footprint per person")} hint={barHint} />)}

          {card("scatter", `I · ${tr(language, "scEyebrow", "Footprint and scarcity")}`, tr(language, "scTitle", "Footprint per person against water stress"),
            tr(language, "scLead", "{n} countries in {scope}. Water stress is freshwater withdrawn as a share of available resources (World Bank, SDG 6.4.2), on a log scale. Spearman's ρ = {r} (all regions: {ra}). A description, not a cause.", { n: scatterSet.length, scope, r: Number.isFinite(rho) ? num(rho, language, 2) : "—", ra: num(rhoAll, language, 2) }),
            <div className="ws-scroll"><ScatterCard points={points} fits={[]} logX xDomain={[0.1, 5000]} xTicks={[0.1, 1, 10, 100, 1000]} xFmt={(v) => pc(v, language, v < 1 ? 1 : 0)}
              yDomain={[0, 4000]} xLabel={tr(language, "scX", "Water stress (% of available freshwater withdrawn)")} yLabel={tr(language, "scY", "m³ per person a year")}
              legend={REGIONS.filter((r) => scatterSet.some((c) => c.region === r)).map((r) => ({ label: regionLabel(r), color: REGION_COLOR[REGIONS.indexOf(r) % REGION_COLOR.length] }))}
              ariaLabel={tr(language, "scAria", "Scatter of water footprint per person and water stress")} hint={tr(language, "scHint", "Hover or focus a dot. Labelled: Mexico and the United States.")} /></div>, true)}
        </div>
      )}

      {!family && (
        <>
          {card("table", `J · ${tr(language, "tableEyebrow", "Every country")}`, tr(language, "tableTitle", "{n} countries, sortable", { n: list.length }),
            tr(language, "tableLead", "Water footprint of consumption per person (1996–2005) and the share from abroad, next to the latest World Bank water stress. Mexico and the United States are shaded."),
            <CountryTable list={list} regionLabel={regionLabel} language={language} />)}

          <WaterQuestions language={language} v={qv} />

          <section className="card takeaways">
            <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
            <ul>
              <li><strong>{tr(language, "t1Head", "Most water is invisible.")}</strong> {tr(language, "t1", "Of the {w} m³ a person uses a year, {h} m³ are household water; the rest is embedded in food and goods.", { w: L(WORLD.total), h: L(WORLD.domestic) })}</li>
              <li><strong>{tr(language, "t2Head", "What we eat matters most.")}</strong> {tr(language, "t2", "Beef averages {b} L/kg against {l} for lentils and {t} for tomatoes.", { b: L(w("beef")), l: L(w("lentils")), t: L(w("tomatoes")) })}</li>
              <li><strong>{tr(language, "t3Head", "Water crosses borders in trade.")}</strong> {tr(language, "t3", "{m} of Mexico's footprint and {u} of the United States' comes from water used in other countries.", { m: pc(mex.externalPct, language), u: pc(usa.externalPct, language) })}</li>
              <li><strong>{tr(language, "t4Head", "The desert runs on blue water.")}</strong> {tr(language, "t4", "Cotton in Sonora is {s} blue water and in Arizona {a}, against {g} worldwide.", { s: qv.sonoraBlue, a: qv.azBlue, g: qv.worldBlue })}</li>
            </ul>
          </section>

          <WaterQuality language={language} v={{ np: PRODUCTS.length, nc: CHECKS.countries, w: L(CHECKS.worldTotal), pw: L(CHECKS.popWeightedMean), ns: CHECKS.countriesWithStress }} />
        </>
      )}

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "Everything is computed at build time into one JSON; the page calls no API. Product footprints come from Mekonnen & Hoekstra's appendices on 4TU.ResearchData: Report 47 (126 crops and their derived products, a daily soil-water model on a 5 by 5 arc-minute grid) and Report 48 (animal products from feed, drinking and service water, by grazing, mixed and industrial systems). National footprints per person are the consumption accounts of Report 50 (1996–2005), which include the virtual water in imports and exclude that in exports.")}</p>
          <p>{tr(language, "method2", "The {n} products were chosen by hand as everyday items; their HS codes are listed in the build script. A kilo of a derived product (flour, chocolate, fabric) carries the water of the crop it came from, divided by product and value fractions. Water stress (SDG 6.4.2), agricultural withdrawals and renewable resources are the World Bank's most recent values (2015–2024), so they are about 20 years newer than the footprints.", { n: PRODUCTS.length })}</p>
        </div>
        <p className="method__sources">
          {tr(language, "sources", "Attribution")}:{" "}
          <a href="https://doi.org/10.4121/uuid:dc22b665-8c86-4ab4-b3ed-d4eb084b4c6e" rel="noopener">Mekonnen & Hoekstra, 4TU.ResearchData</a> ({tr(language, "terms", "4TU General Terms of Use")})
          {" · "}<a href="https://data.worldbank.org/indicator/ER.H2O.FWST.ZS" rel="noopener">World Bank</a> (CC BY 4.0)
          {" · "}<a href="https://doi.org/10.1073/pnas.1109936109" rel="noopener">Hoekstra & Mekonnen 2012</a>
        </p>
        <WaterSources checkedOn={fmtDate("2026-12-02", language)} language={language} />
      </section>
    </div>
  );
}
