// Day 017 · Where do the world's musical instruments come from, and what are they made of?
// FULL mode (Friday): a bundled JSON (scripts/day-017/build.mjs, DuckDB over The Met's Open Access CSV), every one of the
// 5,009 instruments fetched on demand for the table, and live records with photos from The Met Collection API.
// 8 KPIs, a 3-D country globe, 10 charts, a featured-instrument gallery and two tables.
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../language.jsx";
import {
  type BarRow, type Column, type GPoint, type MapRow, type Series, type Slice, BarChartCard, CountryMap, DataTable, DonutCard, KpiCard, LineChartCard,
  StudyFacts, homeName, useHome, wilson,
} from "../kit";
import {
  type Country, type Family, type Featured, type Instrument, type Material, type MetObject, type Sound, type SoundRec, ACC_YEARS, BY_ISO, CAPTURED_AT, COUNTRIES, ERAS, SOUND_RECS,
  FAMILIES, FAMILY_COLOR, FEATURED, HIGHLIGHT, MATERIAL_COLOR, MATERIALS, META, OLDEST, REGION_KEYS, REGIONS, SOUNDS, UNPLACED, WESTERN, fetchMet, loadInstruments, metPage, thumbOf,
} from "./data";
import { tr, num, pc, fmtDate, year } from "./text";
import { DayQuality, DayQuestions, DaySources } from "./Research";
import { playVoice, stopVoice } from "./synth";

export { REFS } from "./Research";

const REG_SHORT: Record<string, string> = {
  "East Asia & Pacific": "East Asia & Pacific", "Europe & Central Asia": "Europe & Central Asia", "Latin America & Caribbean": "Latin America & Caribbean",
  "Middle East, North Africa, Afghanistan & Pakistan": "Middle East & North Africa", "North America": "North America", "South Asia": "South Asia", "Sub-Saharan Africa": "Sub-Saharan Africa",
};
const regKey = (r: string) => `reg_${r.replace(/\W/g, "")}`;

export default function InstrumentsDay() {
  const language: string = useLanguage();
  const home = useHome();
  const [region, setRegion] = useState("all");
  const [family, setFamily] = useState<Family | "all">("all");
  const [mat, setMat] = useState<Material>("bamboo");
  const [iso, setIso] = useState<string | null>(null);
  const [pick, setPick] = useState<number | null>((FEATURED.find((f) => f.pd) ?? FEATURED[0]).id);
  const [all, setAll] = useState<Instrument[] | null>(null);
  const [allError, setAllError] = useState(false);
  const [simOn, setSimOn] = useState<Sound | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  // One sound at a time: a table recording stops the simulation and vice versa.
  const togglePlay = (id: number, rec: SoundRec) => {
    stopVoice(); setSimOn(null);
    audio.current?.pause();
    if (playing === id) { setPlaying(null); return; }
    const a = new Audio(rec.mp3); audio.current = a; setPlaying(id);
    a.onended = () => setPlaying((cur) => (cur === id ? null : cur));
    a.play().catch(() => setPlaying(null));
  };
  useEffect(() => () => { audio.current?.pause(); stopVoice(); }, []);
  const simulate = (k: Sound) => {
    audio.current?.pause(); setPlaying(null);
    if (simOn === k) { stopVoice(); setSimOn(null); return; }
    setSimOn(k); void playVoice(k).then(() => setSimOn((cur) => (cur === k ? null : cur)));
  };
  const L = (v: number) => num(v, language);
  const P = (part: number, whole: number, d = 0) => pc(whole ? (100 * part) / whole : NaN, language, d);
  const Y = (y: number | null) => year(y, language, tr(language, "bce", "BCE"), tr(language, "ce", "CE"));
  const filtersOn = region !== "all" || family !== "all";

  // Instruments with a public-domain photo first, so the first pages of the table show pictures.
  useEffect(() => { loadInstruments().then((rows) => setAll([...rows].sort((a, b) => Number(b.pd) - Number(a.pd))), () => setAllError(true)); }, []);

  const regLabel = (r: string | null) => (r ? tr(language, regKey(r), REG_SHORT[r] ?? r) : tr(language, "placeUnknown", "Place unknown"));
  const famLabel = (f: Family) => tr(language, `fam_${f}`, { idiophone: "Idiophones (the body sounds)", membranophone: "Membranophones (drums)", chordophone: "Chordophones (strings)", aerophone: "Aerophones (wind)", unclassified: "Unclassified" }[f]);
  const famShort = (f: Family) => tr(language, `famS_${f}`, { idiophone: "Idiophones", membranophone: "Drums", chordophone: "Strings", aerophone: "Wind", unclassified: "Unclassified" }[f]);
  const soundLabel = (s: Sound) => tr(language, `snd_${s}`, {
    plucked: "Plucked strings", bowed: "Bowed strings", struckString: "Struck strings (piano, dulcimer)", edge: "Air across an edge (flutes, whistles)", reed: "Reeds (oboe, clarinet, bagpipe)",
    lips: "Buzzing lips (horns, didjeridu)", struck: "Struck bodies (bells, gongs, xylophones)", shaken: "Shaken (rattles)", pluckedIdio: "Plucked tongues (mbira)", drum: "Struck skins (drums)", other: "Other or unspecified",
  }[s]);
  const matLabel = (m: Material) => tr(language, `mat_${m}`, {
    wood: "Wood", bamboo: "Bamboo, cane and reed", gourd: "Gourd and coconut", skin: "Skin, gut and hair", animalHard: "Bone, horn, ivory and shell",
    metal: "Metal", earth: "Clay, stone and glass", fiber: "Silk, cotton and other fibres", synthetic: "Plastics and synthetics",
  }[m]);
  const cName = (code: string | null) => (code ? homeName(code, language) || BY_ISO.get(code)?.name || code : tr(language, "placeUnknown", "Place unknown"));
  const scope = region === "all" ? tr(language, "allRegions", "all regions") : regLabel(region);

  // ---- totals ----
  const N = META.instruments;
  const west = REGIONS.filter((r) => WESTERN.has(r.key)), rest = REGIONS.filter((r) => !WESTERN.has(r.key));
  const westN = west.reduce((a, r) => a + r.n, 0), westNamed = west.reduce((a, r) => a + r.named, 0);
  const restN = rest.reduce((a, r) => a + r.n, 0), restNamed = rest.reduce((a, r) => a + r.named, 0);
  const c19 = ERAS.find((e) => e.lo === 1800)!;
  const reg = (k: string) => REGIONS.find((r) => r.key === k)!;
  const eap = reg("East Asia & Pacific"), eca = reg("Europe & Central Asia"), lac = reg("Latin America & Caribbean"), mena = reg("Middle East, North Africa, Afghanistan & Pakistan"), ssa = reg("Sub-Saharan Africa");
  const mshare = (r: (typeof REGIONS)[number], m: Material) => (100 * r.mats[m]) / r.withMedium;
  const homeIso = home && BY_ISO.has(home) ? home : home ? "" : "MEX";
  const homeRow = homeIso ? BY_ISO.get(homeIso) : undefined;
  const oldest = OLDEST[0];
  const mex = BY_ISO.get("MEX")!;

  const facts = [
    { title: tr(language, "f1Head", "{p} came from one gift in 1889", { p: P(META.crosby, N) }),
      text: tr(language, "f1", "Mary Elizabeth Brown gave the museum instruments from every continent; {n} of the {t} instruments in this study carry the Crosby Brown credit line. What a museum holds says as much about its collectors as about the world's music.", { n: L(META.crosby), t: L(N) }) },
    { title: tr(language, "f2Head", "Each region has its own material signature"),
      text: tr(language, "f2", "Bamboo, cane or reed is named in {b} of East Asian and Pacific instruments against {be} of European ones; clay in {c} of Latin American ones (pre-Columbian whistles and flutes); skin in {s} of those from the Middle East and North Africa.", { b: pc(mshare(eap, "bamboo"), language), be: pc(mshare(eca, "bamboo"), language), c: pc(mshare(lac, "earth"), language), s: pc(mshare(mena, "skin"), language) }) },
    { title: tr(language, "f3Head", "Who gets a name"),
      text: tr(language, "f3", "The maker is named for {w} of the instruments from Europe and North America and for {r} of those from everywhere else. The catalogue remembers the workshop of a violin, rarely the maker of a kora or a drum.", { w: P(westNamed, westN), r: P(restNamed, restN) }) },
  ];

  // ---- A: map ----
  const famIdx = family === "all" ? -1 : FAMILIES.indexOf(family);
  const valueOf = (c: Country) => (famIdx < 0 ? c.n : c.families[famIdx]);
  const mapRows: MapRow[] = COUNTRIES.map((c) => ({
    iso3: c.iso, value: valueOf(c) || null,
    label: tr(language, "mapReadout", "{c}: {n} instruments ({f}); most common: {top}", { c: cName(c.iso), n: L(valueOf(c)), f: family === "all" ? tr(language, "allFamilies", "all families") : famShort(family), top: c.top.map((t) => `${t.name} (${t.n})`).join(", ") }),
  }));
  const featPoints: GPoint[] = FEATURED.filter((f) => f.lat != null).map((f) => ({ id: `f-${f.id}`, lon: f.lon!, lat: f.lat!, color: "#ffffff", size: 2.4, ring: true,
    label: tr(language, "featReadout", "{name} · {culture}, {y}", { name: f.name, culture: f.culture, y: Y(f.year) }) }));

  // The selected country stays described under the globe (a phone has no hover).
  const sel = iso ? BY_ISO.get(iso) : undefined;
  const pickedCountry = (
    <p className="mi-pick" aria-live="polite">
      {sel ? <><strong>{cName(sel.iso)}</strong>{" · "}{tr(language, "pickNote", "{n} instruments: strings {c}, wind {a}, idiophones {i}, drums {m}; maker named for {nm}; oldest: {o}; most common: {t}.", {
        n: L(sel.n), c: L(sel.families[2]), a: L(sel.families[3]), i: L(sel.families[0]), m: L(sel.families[1]), nm: P(sel.named, sel.n),
        o: sel.oldest ? `${sel.oldest.name}, ${Y(sel.oldest.year)}` : "—", t: sel.top.map((x) => `${x.name} (${x.n})`).join(", ") })}</>
        : tr(language, "pickHint", "Tap or click a country on the globe to see its instruments here.")}
    </p>
  );

  // ---- B: families by region (100 %) ----
  const famRows: BarRow[] = REGIONS.map((r) => ({
    id: r.key, label: regLabel(r.key), segments: FAMILIES.map((f) => (100 * r.families[f]) / r.n), highlight: region === r.key,
    readout: tr(language, "famRegReadout", "{r}: {n} instruments; strings {c}, wind {a}, idiophones {i}, drums {m}", { r: regLabel(r.key), n: L(r.n), c: P(r.families.chordophone, r.n), a: P(r.families.aerophone, r.n), i: P(r.families.idiophone, r.n), m: P(r.families.membranophone, r.n) }),
  }));

  // ---- C: families (donut, region filter) ----
  const famCount = (f: Family) => (region === "all" ? META.families[f] : REGIONS.find((r) => r.key === region)!.families[f]);
  const famTotal = FAMILIES.reduce((a, f) => a + famCount(f), 0);
  const famSlices: Slice[] = FAMILIES.filter((f) => famCount(f) > 0).map((f) => ({ key: f, label: famLabel(f), value: famCount(f), color: FAMILY_COLOR[f],
    readout: tr(language, "famReadout", "{f}: {n} instruments, {p} of {scope}", { f: famLabel(f), n: L(famCount(f)), p: P(famCount(f), famTotal, 1), scope }) }));

  // ---- D: how the sound is made ----
  const soundCount = (s: Sound) => (region === "all" ? META.sounds[s] : REGIONS.find((r) => r.key === region)!.sounds[s]);
  const soundTotal = SOUNDS.reduce((a, s) => a + soundCount(s), 0);
  const soundRows: BarRow[] = SOUNDS.filter((s) => s !== "other").map((s) => ({ id: s, label: soundLabel(s), segments: [soundCount(s)], highlight: s === "lips",
    readout: tr(language, "soundReadout", "{s}: {n} instruments, {p} of {scope}", { s: soundLabel(s), n: L(soundCount(s)), p: P(soundCount(s), soundTotal, 1), scope }) }))
    .sort((a, b) => b.segments[0] - a.segments[0]);

  // ---- E: one material across regions ----
  const matRows: BarRow[] = [...REGIONS].sort((a, b) => mshare(b, mat) - mshare(a, mat)).map((r) => ({
    id: r.key, label: regLabel(r.key), segments: [mshare(r, mat)], highlight: region === r.key,
    readout: tr(language, "matRegReadout", "{r}: {m} named in {n} of {t} catalogue entries ({p})", { r: regLabel(r.key), m: matLabel(mat).toLowerCase(), n: L(r.mats[mat]), t: L(r.withMedium), p: pc(mshare(r, mat), language, 1) }),
  }));

  // ---- F: materials overall (region filter) ----
  const matBase = region === "all" ? { mats: META.mats, withMedium: META.withMedium } : REGIONS.find((r) => r.key === region)!;
  const matAllRows: BarRow[] = MATERIALS.map((m) => ({ id: m, label: matLabel(m), segments: [(100 * matBase.mats[m]) / matBase.withMedium], highlight: m === mat,
    readout: tr(language, "matReadout", "{m}: named in {n} instruments, {p} of {scope}", { m: matLabel(m), n: L(matBase.mats[m]), p: pc((100 * matBase.mats[m]) / matBase.withMedium, language, 1), scope }) }))
    .sort((a, b) => b.segments[0] - a.segments[0]);

  // ---- G: eras ----
  const eraLabel = (e: (typeof ERAS)[number]) => (e.hi < 0 ? tr(language, "eraBce", "Before the Common Era") : e.lo === 0 ? `1–999 ${tr(language, "ce", "CE")}` : e.lo === 1000 ? "1000–1499" : e.lo === 2000 ? "2000–2025" : `${e.lo}s`.replace(/00s$/, "00s"));
  const eraRows: BarRow[] = ERAS.map((e) => ({ id: String(e.lo), label: eraLabel(e), segments: [e.western, e.n - e.western], highlight: e.lo === 1800,
    readout: tr(language, "eraReadout", "{e}: {n} instruments, {w} from Europe or North America and {o} from elsewhere or unplaced", { e: eraLabel(e), n: L(e.n), w: L(e.western), o: L(e.n - e.western) }) }));

  // ---- H: acquisitions ----
  const accSeries: Series[] = [
    { key: "all", label: tr(language, "accAll", "All"), color: "var(--ws-alphabet)", points: ACC_YEARS.map((a) => [a.y, a.n] as [number, number]) },
    { key: "crosby", label: tr(language, "accCrosby", "Crosby Brown"), color: "var(--copper)", bold: true, points: ACC_YEARS.map((a) => [a.y, a.crosby] as [number, number]) },
  ];

  // ---- I: named makers by region with 95 % intervals ----
  const namedRows: BarRow[] = [...REGIONS].sort((a, b) => b.named / b.n - a.named / a.n).map((r) => {
    const [lo, hi] = wilson(r.named, r.n);
    return { id: r.key, label: regLabel(r.key), segments: [(100 * r.named) / r.n], highlight: WESTERN.has(r.key),
      readout: tr(language, "namedReadout", "{r}: maker named for {k} of {n} instruments ({p}; 95% interval {lo}–{hi})", { r: regLabel(r.key), k: L(r.named), n: L(r.n), p: P(r.named, r.n), lo: pc(100 * lo, language), hi: pc(100 * hi, language) }) };
  });

  // ---- J: top countries ----
  const ranked = useMemo(() => [...COUNTRIES].filter((c) => valueOf(c) > 0).sort((a, b) => valueOf(b) - valueOf(a)), [family]); // eslint-disable-line react-hooks/exhaustive-deps
  const top = ranked.slice(0, 20), pinned = ranked.filter((c) => HIGHLIGHT.has(c.iso) && !top.includes(c));
  const ctyRow = (c: Country): BarRow => ({ id: c.iso, label: cName(c.iso), segments: [valueOf(c)], highlight: HIGHLIGHT.has(c.iso) || c.iso === iso,
    readout: tr(language, "ctyReadout", "{c}: {n} instruments; oldest {o}; most common {t}", { c: cName(c.iso), n: L(valueOf(c)), o: c.oldest ? `${c.oldest.name}, ${Y(c.oldest.year)}` : "—", t: c.top[0]?.name ?? "—" }) });

  // ---- K: oldest ----
  const oldRows: BarRow[] = OLDEST.slice(0, 10).map((o) => ({ id: String(o.id), label: `${o.name} · ${cName(o.iso)}`, segments: [2025 - o.year], highlight: !!o.iso && HIGHLIGHT.has(o.iso),
    readout: tr(language, "oldReadout", "{n} ({c}, {cty}): made about {y}, {a} years ago; {f}", { n: o.name, c: o.culture, cty: cName(o.iso), y: Y(o.year), a: L(2025 - o.year), f: famShort(o.family) }) }));

  // ---- tables ----
  const ctyColumns = useMemo<Column<Country>[]>(() => [
    { key: "name", label: tr(language, "colCountry", "Country or area"), value: (c) => cName(c.iso), render: (c) => <>{cName(c.iso)} <span className="mono ws-faint">{c.iso}</span></>, header: true },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (c) => regLabel(c.region), filter: (c) => regLabel(c.region) },
    { key: "n", label: tr(language, "colInstruments", "Instruments"), numeric: true, value: (c) => c.n, render: (c) => L(c.n) },
    ...(["chordophone", "aerophone", "idiophone", "membranophone"] as Family[]).map((f) => ({ key: f, label: famShort(f), numeric: true, value: (c: Country) => c.families[FAMILIES.indexOf(f)], render: (c: Country) => L(c.families[FAMILIES.indexOf(f)]) })),
    { key: "named", label: tr(language, "colNamed", "Maker named"), numeric: true, value: (c) => (100 * c.named) / c.n, render: (c) => P(c.named, c.n) },
    { key: "oldest", label: tr(language, "colOldest", "Oldest"), numeric: true, value: (c) => (c.oldest ? -c.oldest.year : null), render: (c) => (c.oldest ? `${c.oldest.name} · ${Y(c.oldest.year)}` : "—") },
    { key: "top", label: tr(language, "colTop", "Most common"), value: (c) => c.top.map((t) => t.name).join(", "), sortable: false },
  ], [language]); // eslint-disable-line react-hooks/exhaustive-deps

  const instColumns = useMemo<Column<Instrument>[]>(() => [
    { key: "photo", label: tr(language, "colPhoto", "Photo"), sortable: false, render: (o) => <MetThumb id={o.id} pd={o.pd} img={o.img} language={language} /> },
    { key: "listen", label: tr(language, "colListen", "Listen"), sortable: false, render: (o) => (o.snd >= 0
      ? <button type="button" className={`mi-play${playing === o.id ? " on" : ""}`} aria-label={tr(language, "playAria", "Play a recording of a {t}", { t: SOUND_RECS[o.snd].label })}
          onClick={(e) => { e.stopPropagation(); togglePlay(o.id, SOUND_RECS[o.snd]); }}>{playing === o.id ? "■" : "▶"}</button>
      : <span className="muted">—</span>) },
    { key: "name", label: tr(language, "colName", "Instrument"), value: (o) => o.name, header: true },
    { key: "culture", label: tr(language, "colCulture", "Culture"), value: (o) => o.culture || "—" },
    { key: "country", label: tr(language, "colCountry", "Country or area"), value: (o) => (o.iso ? cName(o.iso) : "—") },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (o) => regLabel(BY_ISO.get(o.iso)?.region ?? null), filter: (o) => regLabel(BY_ISO.get(o.iso)?.region ?? null) },
    { key: "year", label: tr(language, "colYear", "Earliest date"), numeric: true, value: (o) => (o.year == null ? null : -o.year), render: (o) => Y(o.year) },
    { key: "family", label: tr(language, "colFamily", "Family"), value: (o) => famShort(o.family), filter: (o) => famShort(o.family) },
    { key: "sound", label: tr(language, "colSound", "How it sounds"), value: (o) => soundLabel(o.sound), filter: (o) => soundLabel(o.sound) },
    { key: "mats", label: tr(language, "colMaterials", "Materials"), value: (o) => o.mats.map(matLabel).join(", ") || "—", sortable: false },
  ], [language, playing]); // eslint-disable-line react-hooks/exhaustive-deps
  const instFilters = useMemo(() => [
    { key: "sound", label: tr(language, "colListen", "Listen"), options: [{ value: "yes", label: tr(language, "recYes", "With a recording") }, { value: "no", label: tr(language, "recNo", "Without a recording") }], test: (o: Instrument, v: string) => (o.snd >= 0) === (v === "yes") },
    { key: "photo", label: tr(language, "colPhoto", "Photo"), options: [{ value: "yes", label: tr(language, "photoYes", "With a public-domain photo") }, { value: "no", label: tr(language, "photoNo", "Without a photo") }], test: (o: Instrument, v: string) => o.pd === (v === "yes") },
    { key: "material", label: tr(language, "colMaterial", "Material"), options: MATERIALS.map((m) => ({ value: m, label: matLabel(m) })), test: (o: Instrument, v: string) => o.mats.includes(v as Material) },
  ], [language]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const featText = (f: Featured) => tr(language, `feat_${f.key}`, {
    didjeridu: "Australia. A wooden tube played with buzzing lips, so the museum files it with trumpets; the player's vocal tract shapes its sound (Tarnopolsky et al. 2005).",
    kora: "Mandinka, West Africa. Gourd, skin, leather and wood: strings over a gourd body, classed as a harp in the Hornbostel–Sachs scheme.",
    shamisen: "Japan, 1891. Plucked silk strings over a wooden body faced with skin, with lacquer and red coral.",
    charango: "The Andes. A small plucked lute whose back is an armadillo shell, here from Bolivia.",
    charangoMx: "Mexico, 1875. The same armadillo-backed design, built north of the Andes with spruce, mahogany and rosewood.",
    seriRasp: "Probably Seri, of the Sonoran coast. A notched stick scraped to keep rhythm: an idiophone.",
    apacheFiddle: "Chiricahua Apache, 1888. A bowed fiddle of painted wood with a gut string, from the Apache homelands of Arizona and New Mexico.",
    gourdBanjo: "United States, about 1830. A banjo with a gourd body and sheepskin head, close to its West African ancestors.",
    colimaFlute: "Colima, western Mexico, about 200 BCE. A clay flute, one of the oldest instruments in the collection.",
    clappers: "Egypt, about 1580 BCE. A pair of wooden clappers: the oldest object in the collection.",
  }[f.key] ?? "");
  const pickRow = all?.find((o) => o.id === pick) ?? null;
  const pickFeat = FEATURED.find((f) => f.id === pick) ?? null;

  const qv = {
    n: L(N), cty: META.countries, crosby: P(META.crosby, N), crosbyN: L(META.crosby), c19: P(c19.n, N), w: P(westNamed, westN), r: P(restNamed, restN),
    bE: pc(mshare(eap, "bamboo"), language), bW: pc(mshare(eca, "bamboo"), language), cL: pc(mshare(lac, "earth"), language), sM: pc(mshare(mena, "skin"), language), sA: pc(mshare(ssa, "skin"), language), sW: pc(mshare(eca, "skin"), language),
    iA: P(ssa.families.idiophone + ssa.families.membranophone, ssa.n), iW: P(eca.families.idiophone + eca.families.membranophone, eca.n),
    old: Y(oldest.year), oldN: oldest.name, bce: META.bce, mex: L(mex.n), mexClay: P(mex.mats[MATERIALS.indexOf("earth")], mex.n), lips: L(META.sounds.lips),
  };

  return (
    <div className="viz lp fw ws mi">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "regionFilter", "Region")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "regionFilter", "Region")}>
            <button type="button" role="radio" aria-checked={region === "all"} className={region === "all" ? "on" : ""} onClick={() => setRegion("all")}>{tr(language, "all", "All")}</button>
            {REGION_KEYS.map((r) => <button key={r} type="button" role="radio" aria-checked={region === r} className={region === r ? "on" : ""} onClick={() => setRegion(r)}>{regLabel(r)}</button>)}
          </div>
        </div>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "familyFilter", "Family (map and ranking)")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "familyFilter", "Family (map and ranking)")}>
            <button type="button" role="radio" aria-checked={family === "all"} className={family === "all" ? "on" : ""} onClick={() => setFamily("all")}>{tr(language, "all", "All")}</button>
            {FAMILIES.filter((f) => f !== "unclassified").map((f) => (
              <button key={f} type="button" role="radio" aria-checked={family === f} className={family === f ? "on" : ""} onClick={() => setFamily(f)}>
                <span className="ws-dot" style={{ background: FAMILY_COLOR[f] }} aria-hidden="true" />{famShort(f)}
              </button>
            ))}
          </div>
        </div>
        <p className="muted fw-scope">{tr(language, "scopeNote", "Hornbostel–Sachs families sort instruments by what vibrates: the body itself (idiophones), a stretched skin (membranophones), strings (chordophones) or a column of air (aerophones). Data: The Met's Department of Musical Instruments.")}</p>
        <button type="button" className="gw-reset" disabled={!filtersOn} onClick={() => { setRegion("all"); setFamily("all"); }}>{tr(language, "reset", "Reset")}</button>
      </div>

      {/* Key numbers */}
      <section className="stats ds-stats sp-stats ws-stats mi-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiTotal", "Instruments")} value={L(N)} note={tr(language, "kpiTotalNote", "{c} countries and areas · The Met, New York", { c: META.countries })} />
        <KpiCard label={tr(language, "kpiCrosby", "From one 1889 gift")} value={P(META.crosby, N)} note={tr(language, "kpiCrosbyNote", "{n} · Crosby Brown Collection", { n: L(META.crosby) })} />
        <KpiCard label={tr(language, "kpi19", "Made in the 1800s")} value={P(c19.n, N)} note={tr(language, "kpi19Note", "{n} instruments by earliest date", { n: L(c19.n) })} />
        <KpiCard label={tr(language, "kpiOldest", "Oldest")} value={Y(oldest.year)} note={tr(language, "kpiOldestNote", "{n} · {c}", { n: oldest.name, c: cName(oldest.iso) })} />
        <KpiCard label={tr(language, "kpiNamed", "Maker named")} value={`${P(westNamed, westN)} · ${P(restNamed, restN)}`} note={tr(language, "kpiNamedNote", "Europe and North America · everywhere else")} />
        <KpiCard label={tr(language, "kpiWind", "Wind instruments")} value={P(META.families.aerophone, N)} note={tr(language, "kpiWindNote", "the largest family · {s} strings", { s: P(META.families.chordophone, N) })} />
        <KpiCard label={tr(language, "kpiWood", "Wood in the catalogue entry")} value={P(META.mats.wood, META.withMedium)} note={tr(language, "kpiWoodNote", "metal {m} · skin or gut {s}", { m: P(META.mats.metal, META.withMedium), s: P(META.mats.skin, META.withMedium) })} />
        <KpiCard label={homeRow ? cName(homeRow.iso) : tr(language, "kpiHomeNone", "Your country")} value={homeRow ? L(homeRow.n) : "0"}
          note={homeRow ? tr(language, "kpiHomeNote", "most common: {t} · oldest {o}", { t: homeRow.top[0]?.name ?? "—", o: homeRow.oldest ? Y(homeRow.oldest.year) : "—" }) : tr(language, "kpiHomeEmpty", "no instrument from here in this collection")} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {card("map", `A · ${tr(language, "mapEyebrow", "Around the world")}`, tr(language, "mapTitle", "Where the instruments come from"),
        tr(language, "mapLead", "Instruments per country of origin ({f}). White rings: the featured instruments below, from the didjeridu to the charango; copper outlines: Mexico, the United States and your country. Click a country to read it.", { f: family === "all" ? tr(language, "allFamilies", "all families") : famShort(family) }),
        <><CountryMap rows={mapRows} breaks={[5, 20, 60, 200]} legend={["1–5", "6–20", "21–60", "61–200", "> 200"]} highlight={HIGHLIGHT} selected={iso} onPick={setIso} points={featPoints} language={language}
          ariaLabel={tr(language, "mapAria", "Globe of musical instruments by country of origin")} hint={tr(language, "mapHint", "Drag to turn the globe; tap, hover or click a country.")} />
        {pickedCountry}</>, true)}

      <div className="fw-grid">
        {card("families", `B · ${tr(language, "famEyebrow", "What vibrates")}`, tr(language, "famTitle", "Each region favours different families"),
          tr(language, "famLead", "Share of each Hornbostel–Sachs family by region, in %. Sub-Saharan Africa: {a} idiophones and drums; Europe and Central Asia: {w}.", { a: qv.iA, w: qv.iW }),
          <BarChartCard rows={famRows} colors={FAMILIES.map((f) => FAMILY_COLOR[f])} legend={FAMILIES.map(famShort)} labelWidth={170} fmt={(v) => pc(v, language)}
            ariaLabel={tr(language, "famAria", "Instrument families by region")} hint={barHint} />)}

        {card("donut", `C · ${tr(language, "donutEyebrow", "Four families")}`, tr(language, "donutTitle", "Wind, strings, struck bodies and drums"),
          tr(language, "donutLead", "Instruments in {scope} by family. The scheme of Hornbostel and Sachs (1914) sorts them by what vibrates, which works for any culture.", { scope }),
          <DonutCard slices={famSlices} center={L(famTotal)} centerNote={tr(language, "donutCenter", "instruments")} ariaLabel={tr(language, "donutAria", "Instruments by family")} hint={tr(language, "donutHint", "Hover or focus a slice to read it.")} />)}

        {card("sound", `D · ${tr(language, "soundEyebrow", "Acoustics")}`, tr(language, "soundTitle", "How the sound is made"),
          tr(language, "soundLead", "Instruments in {scope} by the way the player sets them vibrating. Copper: buzzing lips, the family of the trumpet and the didjeridu.", { scope }),
          <>
            <BarChartCard rows={soundRows} colors={["var(--ws-alphabet)"]} labelWidth={230} fmt={L} ariaLabel={tr(language, "soundAria", "Instruments by sound production")} hint={barHint} />
            <div className="mi-sim">
              <p className="mono lp-eyebrow">{tr(language, "simTitle", "Hear a simulation")}</p>
              <div className="mi-sim__btns">
                {SOUNDS.filter((k) => k !== "other").map((k) => <button key={k} type="button" className={simOn === k ? "on" : ""} aria-pressed={simOn === k} onClick={() => simulate(k)}>
                  <span aria-hidden="true">{simOn === k ? "■" : "▶"}</span> {soundLabel(k)}</button>)}
              </div>
              <p className="muted mi-sim__note">{tr(language, "simNote", "Synthesized in your browser to show how each way of making sound behaves: a plucked string fades, a bowed one sustains, a bell rings with inharmonic overtones. These are simulations, not recordings; real recordings are in the instrument cards and the table below.")}</p>
            </div>
          </>)}

        {card("materials", `E · ${tr(language, "matEyebrow", "Materials")}`, tr(language, "matTitle", "What the instruments are made of"),
          tr(language, "matLead", "Share of catalogue entries in {scope} that name each material, in %. One instrument can name several; inlays and strings count. Chart F compares one material across regions.", { scope }),
          <BarChartCard rows={matAllRows} colors={["var(--ws-historic)"]} labelWidth={200} fmt={(v) => pc(v, language)}
            ariaLabel={tr(language, "matAria", "Materials named in the catalogue")} hint={barHint} />)}

        {card("matreg", `F · ${tr(language, "matRegEyebrow", "Environment")}`, tr(language, "matRegTitle", "{m}, region by region", { m: matLabel(mat) }),
          tr(language, "matRegLead", "Share of catalogue entries naming this material, by region, in %. Pick another material:"),
          <>
            <div className="seg__opts mi-mats" role="radiogroup" aria-label={tr(language, "colMaterial", "Material")}>
              {MATERIALS.map((m) => <button key={m} type="button" role="radio" aria-checked={mat === m} className={mat === m ? "on" : ""} onClick={() => setMat(m)}>
                <span className="ws-dot" style={{ background: MATERIAL_COLOR[m] }} aria-hidden="true" />{matLabel(m)}</button>)}
            </div>
            <BarChartCard rows={matRows} colors={[MATERIAL_COLOR[mat]]} labelWidth={170} fmt={(v) => pc(v, language)} ariaLabel={tr(language, "matRegAria", "One material by region")} hint={barHint} />
          </>)}

        {card("named", `G · ${tr(language, "namedEyebrow", "Documentation bias")}`, tr(language, "namedTitle", "Whose makers are remembered?"),
          tr(language, "namedLead", "Share of instruments with a named maker, by region, in %; the readout gives a 95% interval. Copper: Europe and North America."),
          <BarChartCard rows={namedRows} colors={["var(--ws-alphabet)"]} labelWidth={170} fmt={(v) => pc(v, language)} ariaLabel={tr(language, "namedAria", "Share of instruments with a named maker by region")} hint={barHint} />)}

        {card("eras", `H · ${tr(language, "eraEyebrow", "Antiquity")}`, tr(language, "eraTitle", "When the instruments were made"),
          tr(language, "eraLead", "Instruments by earliest date. Teal: Europe and North America; copper: everywhere else or unplaced. {c} date from the 1800s; the oldest are from Egypt, Peru, Mexico and China.", { c: qv.c19 }),
          <BarChartCard rows={eraRows} colors={["var(--ws-alphabet)", "var(--copper)"]} legend={[tr(language, "western", "Europe and North America"), tr(language, "elsewhere", "Elsewhere or unplaced")]} labelWidth={160} fmt={L}
            ariaLabel={tr(language, "eraAria", "Instruments by period")} hint={barHint} />)}

        {card("oldest", `I · ${tr(language, "oldEyebrow", "The oldest")}`, tr(language, "oldTitle", "The ten oldest instruments"),
          tr(language, "oldLead", "Approximate age in years. Clay whistles and flutes from western Mexico and Peru sit beside Egyptian clappers and a Chinese xun. Archaeology goes much further back: bone and ivory flutes over 35,000 years old (Conard et al. 2009)."),
          <BarChartCard rows={oldRows} colors={["var(--ws-syllabary)"]} labelWidth={210} fmt={L} ariaLabel={tr(language, "oldAria", "The oldest instruments, years")} hint={barHint} />)}

        {card("countries", `J · ${tr(language, "ctyEyebrow", "Countries")}`, tr(language, "ctyTitle", "Top 20 countries and areas"),
          tr(language, "ctyLead", "Instruments per country ({f}). Copper: Mexico, the United States and your country (below the rule when outside the top 20).", { f: family === "all" ? tr(language, "allFamilies", "all families") : famShort(family) }),
          <BarChartCard rows={[...top.map(ctyRow), ...pinned.map(ctyRow)]} pinnedFrom={pinned.length ? top.length : undefined} colors={[family === "all" ? "var(--ws-alphabet)" : FAMILY_COLOR[family]]} labelWidth={150} fmt={L}
            ariaLabel={tr(language, "ctyAria", "Countries by number of instruments")} hint={barHint} />)}

        {card("acq", `K · ${tr(language, "accEyebrow", "How the collection grew")}`, tr(language, "accTitle", "Instruments acquired, every five years"),
          tr(language, "accLead", "By accession year. The Crosby Brown gift arrived mostly in 1889 ({n} instruments that year) and still defines the collection.", { n: L(META.crosby1889) }),
          <LineChartCard series={accSeries} yFmt={L} xStep={20} ariaLabel={tr(language, "accAria", "Instruments acquired per five years")} hint={tr(language, "lineHint", "Hover or focus a year to read it.")} />, true)}
      </div>

      {card("featured", tr(language, "featEyebrow", "Ten instruments, live from The Met"), tr(language, "featTitle", "From the didjeridu to the charango"),
        tr(language, "featLead", "The four instruments of today's topic plus worked examples from Mexico, Sonora and Arizona. Pick one to load its record and photo from The Met Collection API."),
        <div className="mi-feature">
          <div className="mi-chips" role="listbox" aria-label={tr(language, "featTitle", "From the didjeridu to the charango")}>
            {FEATURED.map((f) => <button key={f.id} type="button" role="option" aria-selected={pick === f.id} className={pick === f.id ? "on" : ""} onClick={() => setPick(f.id)}>
              <strong>{f.name}</strong><span className="mono">{f.culture.split(",")[0]} · {Y(f.year)}</span></button>)}
          </div>
          {pick != null && <MetCard id={pick} language={language} note={pickFeat ? featText(pickFeat) : pickRow ? `${pickRow.culture} · ${cName(pickRow.iso)} · ${famShort(pickRow.family)}` : ""} title={pickFeat?.name ?? pickRow?.name ?? ""}
            rec={SOUND_RECS[(pickFeat ? pickFeat.snd : pickRow?.snd) ?? -1]} />}
        </div>, true)}

      {card("table", tr(language, "tableEyebrow", "Every country"), tr(language, "tableTitle", "{n} countries and areas, sortable", { n: COUNTRIES.length }),
        tr(language, "tableLead", "Search by name or code, filter by region. Mexico, the United States and your country stay pinned; {u} instruments have no country.", { u: L(UNPLACED.n) }),
        <DataTable rows={COUNTRIES} columns={ctyColumns} rowKey={(c) => c.iso} language={language} sort={{ key: "n" }} rank pageSize={25} selected={iso} onRowClick={(c) => setIso(c.iso)}
          search={(c) => `${cName(c.iso)} ${c.name} ${c.iso} ${c.top.map((t) => t.name).join(" ")}`} highlight={(c) => HIGHLIGHT.has(c.iso)} pin={(c) => HIGHLIGHT.has(c.iso) || c.iso === iso} />, true)}

      {card("all", tr(language, "allEyebrow", "Every instrument"), tr(language, "allTitle", "All {n} instruments", { n: L(N) }),
        tr(language, "allLead", "Loaded on demand from this site. Photos come live from The Met for the {p} instruments it publishes in the public domain; filter by photo to see only those. Search a name or culture (try kora, charango, Apache), filter by family, sound, region or material, and tap a row to see it larger above.", { p: L(META.pd) }),
        all ? <DataTable rows={all} columns={instColumns} rowKey={(o) => o.id} language={language} sort={null} pageSize={10} filters={instFilters} selected={pick} onRowClick={(o) => { setPick(o.id); document.querySelector(".mi-card")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}
          search={(o) => `${o.name} ${o.culture} ${o.iso ? cName(o.iso) : ""}`} highlight={(o) => HIGHLIGHT.has(o.iso)} />
          : <p className="muted">{allError ? tr(language, "allError", "The list could not be loaded. The charts above still work.") : tr(language, "loading", "Loading…")}</p>, true)}

      <DayQuestions language={language} v={qv} />

      <section className="card takeaways">
        <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
        <ul>
          <li><strong>{tr(language, "t1Head", "A museum is a sample, not a census.")}</strong> {tr(language, "t1", "{p} of the instruments come from one 1889 gift and {c} were made in the 1800s: this is the world's music as a New York collector could gather it.", { p: qv.crosby, c: qv.c19 })}</li>
          <li><strong>{tr(language, "t2Head", "Materials follow the land.")}</strong> {tr(language, "t2", "Bamboo in East Asia and the Pacific ({b}), clay in Latin America ({c}), skin in the Middle East and North Africa ({s}) and Africa ({a}): instruments are built from what grows and lives nearby.", { b: qv.bE, c: qv.cL, s: qv.sM, a: qv.sA })}</li>
          <li><strong>{tr(language, "t3Head", "Names are unequal.")}</strong> {tr(language, "t3", "A maker is named for {w} of Western instruments and {r} of the rest.", { w: qv.w, r: qv.r })}</li>
          <li><strong>{tr(language, "t4Head", "Mexico, Sonora and Arizona.")}</strong> {tr(language, "t4", "{n} instruments come from Mexico, {c} of them of clay, among them flutes from Colima from about 200 BCE; Sonora and Arizona appear through a Seri rasp, Apache fiddles and Hopi drums.", { n: qv.mex, c: qv.mexClay })}</li>
        </ul>
      </section>

      <DayQuality language={language} v={{ rec: L(META.records), n: L(N), out: L(META.leftOut), cty: L(META.placedCountry), cul: L(META.placedCulture), un: L(META.unmatched), none: L(META.noPlace), med: L(META.withMedium), named: L(META.named), pd: L(META.pd), unk: L(META.unknownYear), cp: L(META.copies), cf: L(META.centuryFixed) }} />

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "The source is The Metropolitan Museum of Art's Open Access dataset (CC0), department of Musical Instruments: {r} objects, of which {n} are instruments (accessories, models and prints left out). DuckDB reads the CSV ahead of time; this page loads one summary JSON, fetches the list of every instrument when it opens, and calls The Met Collection API only for the record you pick.", { r: L(META.records), n: L(N) })}</p>
          <p>{tr(language, "method2", "Families and ways of making sound come from the museum's Hornbostel–Sachs classification. Materials are words found in the medium field, so an inlay counts as much as a body. Countries are the museum's country field, mapped to ISO codes (a local model drafted 68 aliases, checked by hand), or the culture when it names a country; regions are World Bank regions. Dates are the earliest date of each object, often a century start (1801 means the 1800s).")}</p>
        </div>
        <p className="method__sources">
          {tr(language, "sources", "Attribution")}:{" "}
          <a href="https://github.com/metmuseum/openaccess" rel="noopener">The Metropolitan Museum of Art, Open Access</a> (CC0)
          {" · "}<a href="https://metmuseum.github.io/" rel="noopener">The Met Collection API</a> ({tr(language, "metApi", "records and public-domain images")})
          {" · "}{tr(language, "recCredit", "Recordings: Wikimedia Commons and Internet Archive (public domain, CC0, CC BY, CC BY-SA; author and license under each player)")}
          {" · "}<a href="https://www.naturalearthdata.com/" rel="noopener">Natural Earth</a> ({tr(language, "pd", "public domain")})
          {" · "}<a href="https://datahelpdesk.worldbank.org/knowledgebase/articles/906519" rel="noopener">World Bank</a> (CC BY 4.0)
          {" · "}{tr(language, "dataOf", "data of {d}", { d: fmtDate(CAPTURED_AT, language) })}
        </p>
        <DaySources checkedOn={fmtDate(CAPTURED_AT, language)} language={language} />
      </section>
    </div>
  );
}

/** One object loaded live from The Met Collection API (only public-domain photos are shown). */
function MetCard({ id, language, note, title, rec }: { id: number; language: string; note: string; title: string; rec?: SoundRec }) {
  const [obj, setObj] = useState<MetObject | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  useEffect(() => {
    const ctl = new AbortController();
    setState("loading"); setObj(null);
    fetchMet(id, ctl.signal).then((o) => { setObj(o); setState("ok"); }, (e) => { if (e?.name !== "AbortError") setState("error"); });
    return () => ctl.abort();
  }, [id]);
  return (
    <article className="mi-card" aria-live="polite">
      <div className="mi-photo">
        {state === "ok" && obj?.isPublicDomain && obj.primaryImageSmall
          ? <img src={obj.primaryImageSmall} alt={obj.title} />
          : <span className="muted">{state === "loading" ? tr(language, "loading", "Loading…") : state === "error" ? tr(language, "metError", "The Met's API did not answer.") : tr(language, "noPhoto", "No public-domain photo")}</span>}
      </div>
      <div className="mi-body">
        <h3>{obj?.title ?? (title || `#${id}`)}</h3>
        {note && <p>{note}</p>}
        {obj && <dl className="mi-dl">
          <dt>{tr(language, "colCulture", "Culture")}</dt><dd>{obj.culture || "—"}</dd>
          <dt>{tr(language, "metDate", "Date")}</dt><dd>{obj.objectDate || "—"}</dd>
          <dt>{tr(language, "colMaterials", "Materials")}</dt><dd>{obj.medium || "—"}</dd>
          <dt>{tr(language, "metSize", "Size")}</dt><dd>{obj.dimensions?.split("\n")[0] || "—"}</dd>
          <dt>{tr(language, "metCredit", "Credit")}</dt><dd>{obj.creditLine || "—"}</dd>
        </dl>}
        {rec ? <Recording rec={rec} language={language} /> : <p className="muted mi-norec">{tr(language, "noRec", "No open recording of this instrument type was found.")}</p>}
        <p className="mono"><a href={obj?.objectURL || metPage(id)} rel="noopener">{tr(language, "metOpen", "Open on metmuseum.org")}</a>{obj && !obj.isPublicDomain ? ` · ${tr(language, "notPd", "photo not in the public domain")}` : ""}</p>
      </div>
    </article>
  );
}

/** A small photo for a table row, fetched only when the row is shown and only when The Met publishes it. */
function MetThumb({ id, pd, img, language }: { id: number; pd: boolean; img: string; language: string }) {
  const [src, setSrc] = useState<string | null | undefined>(pd ? undefined : null);
  useEffect(() => {
    if (!pd) return;
    let live = true;
    thumbOf(id, img).then((u) => { if (live) setSrc(u); });
    return () => { live = false; };
  }, [id, pd, img]);
  return (
    <span className="mi-thumb">
      {src ? <img src={src} alt="" loading="lazy" /> : <span>{src === undefined ? "…" : tr(language, "noThumb", "no photo")}</span>}
    </span>
  );
}

/** An open-licensed recording of the instrument TYPE, with its author and license (required by CC BY and CC BY-SA). */
function Recording({ rec, language }: { rec: SoundRec; language: string }) {
  return (
    <div className="mi-rec">
      <p className="mono lp-eyebrow">{tr(language, "recTitle", "Listen: a {t} (a recording of the instrument type, not of this object)", { t: rec.label })}</p>
      <audio controls preload="none" src={rec.mp3} />
      <p className="muted mi-rec__credit">{rec.artist} · <a href={rec.licenseUrl ?? rec.page} rel="noopener">{rec.license}</a> · <a href={rec.page} rel="noopener">{rec.source}</a></p>
    </div>
  );
}
