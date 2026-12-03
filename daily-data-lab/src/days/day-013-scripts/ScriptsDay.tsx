import StudyFacts from "../StudyFacts.jsx";
import { useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import {
  type ScriptType, BY_CODE, BY_VERSION, CAPTURED_AT, CHECKS, ENCODED, HIGHLIGHT, KPIS, REGIONS, SCRIPTS, STATUS_COLOR, TYPES,
  TYPE_COLOR, UNENCODED, USERS_TOTAL, VERSIONS, sum,
} from "./data";
import { type BarRow, type Point, type Slice, BarChartCard, DonutCard, ScatterCard } from "../day-006-food-waste/Charts";
import { GlyphSamplesCard, KpiCard, ScriptsTable, StepLineCard, regionLabel, statusLabel, typeLabel } from "./Panels";
import { tr, num, pc, big, fmtDate, year } from "./text";
import { ScriptsQuality, ScriptsQuestions, ScriptsSources } from "./Research";
import { CountryMap, type MapRow, HOME_COUNTRIES, highlightSet, homeName } from "../kit";

/** Countries are outlined only for the visitor's own ("Your country"); ISO alpha-2 → alpha-3 for origins. */
const COUNTRY_HL = highlightSet([]);
const ISO3_OF = new Map(HOME_COUNTRIES.map((c) => [c.iso2, c.iso3]));

type Filter = ScriptType | "all";
const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

export default function ScriptsDay() {
  const language: string = useLanguage();
  const [type, setType] = useState<Filter>("all");
  const [picked, setPicked] = useState<string | null>(null);
  const inType = <T extends { type: ScriptType }>(s: T) => type === "all" || s.type === type;
  const list = useMemo(() => SCRIPTS.filter(inType), [type]); // eslint-disable-line react-hooks/exhaustive-deps
  const enc = list.filter((s) => s.encoded);
  // Map: scripts in view by the present-day country where they began (Wikidata place of origin).
  const mapRows = useMemo<MapRow[]>(() => {
    const by = new Map<string, string[]>();
    for (const s of list) { const iso = s.originTerritory && ISO3_OF.get(s.originTerritory); if (iso) by.set(iso, [...(by.get(iso) ?? []), s.name]); }
    return [...by].map(([iso3, names]) => ({ iso3, value: names.length, label: tr(language, "mapReadout", "{c}: {n} scripts began here ({list})", {
      c: homeName(iso3, language), n: names.length, list: names.slice(0, 6).join(", ") + (names.length > 6 ? ", …" : "") }) }));
  }, [list, language]);
  const tl = (t: ScriptType) => typeLabel(t, language);
  const scopeName = type === "all" ? tr(language, "allTypes", "all types") : tl(type);
  const pick = (code: string) => { setPicked(code); document.getElementById("ws-table")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  // ---- recomputed values (all from the bundle) ----
  const A = useMemo(() => {
    const han = BY_CODE.get("Hani")!, lat = BY_CODE.get("Latn")!, ara = BY_CODE.get("Arab")!, xsux = BY_CODE.get("Xsux")!, egyp = BY_CODE.get("Egyp")!, brai = BY_CODE.get("Brai")!;
    const wait = (c: string) => { const s = BY_CODE.get(c)!; return (s.unicodeYear ?? 0) - (s.originYear ?? 0) - (s.originYear! < 0 ? 1 : 0); };
    const biggest = [...BY_VERSION].filter((v) => v.version !== "1.1").sort((a, b) => b.added - a.added)[0]; // after the 1.1 baseline
    const living = ENCODED.filter((s) => s.status === "living");
    const top3 = ["Latn", "Hani", "Arab"].map((c) => BY_CODE.get(c)!.usersPrimary ?? 0);
    const sinceDigital = ENCODED.filter((s) => (s.unicodeYear ?? 0) >= 2010).length;
    const histAfter2000 = ENCODED.filter((s) => s.status === "historic" && (s.unicodeYear ?? 0) > 2000).length;
    const withUsers = ENCODED.filter((s) => s.users).length;
    const livingNoUsers = living.filter((s) => !s.users).length;
    return { han, lat, ara, xsux, egyp, brai, wait, biggest, living, top3, sinceDigital, histAfter2000, withUsers, livingNoUsers };
  }, []);
  const hanPct = (100 * A.han.charCount) / KPIS.encodedChars;

  const facts = [
    { title: tr(language, "f1Head", "More than half of Unicode is Chinese"), text: tr(language, "f1", "The Han script holds {n} of the {t} characters in Unicode {v}, {p} of everything encoded. Latin, read by more people than any other script, needs {l}.", { n: num(A.han.charCount, language), t: num(KPIS.encodedChars, language), v: VERSIONS.unicode.replace(/\.0$/, ""), p: pc(hanPct, language, 1), l: num(A.lat.charCount, language) }) },
    { title: tr(language, "f2Head", "Five thousand years to go digital"), text: tr(language, "f2", "Cuneiform began around {x} and reached Unicode in {xu}; Egyptian hieroglyphs, from about {e}, arrived in {eu}. Braille, invented in {b}, waited {bw} years, until Unicode {bv}.", { x: year(A.xsux.originYear, language), xu: A.xsux.unicodeYear!, e: year(A.egyp.originYear, language), eu: A.egyp.unicodeYear!, b: A.brai.originYear!, bw: A.wait("Brai"), bv: A.brai.unicodeVersion! }) },
    { title: tr(language, "f3Head", "Three scripts, most readers"), text: tr(language, "f3", "Latin, Han and Arabic account for {p} of the people CLDR counts as reading a language, while {n} scripts are encoded. {h} historic scripts arrived after 2000.", { p: pc(KPIS.pctLatinHanArabicUsers, language, 1), n: KPIS.unicodeScripts, h: A.histAfter2000 }) },
  ];

  // ---- charts ----
  const typeSlices: Slice[] = TYPES.map((t) => ({ t, n: ENCODED.filter((s) => s.type === t).length })).filter((x) => x.n).map(({ t, n }) => ({
    key: t, label: tl(t), value: n, color: type === "all" || type === t ? TYPE_COLOR[t] : "var(--ws-dim)",
    readout: tr(language, "typeReadout", "{t}: {n} of {all} encoded scripts ({ex})", { t: tl(t), n, all: ENCODED.length, ex: ENCODED.filter((s) => s.type === t).sort((a, b) => (b.users ?? 0) - (a.users ?? 0)).slice(0, 4).map((s) => s.name).join(", ") }),
  }));
  const statusSlices: Slice[] = (["living", "historic", "unrated"] as const).map((st) => ({ st, n: list.filter((s) => s.status === st).length })).filter((x) => x.n).map(({ st, n }) => ({
    key: st, label: statusLabel(st, language), value: n, color: STATUS_COLOR[st],
    readout: tr(language, "statusReadout", "{s}: {n} of {all} scripts ({enc} encoded)", { s: statusLabel(st, language), n, all: list.length, enc: list.filter((s) => s.status === st && s.encoded).length }),
  }));
  const usersRows: BarRow[] = [...enc].filter((s) => s.users).sort((a, b) => b.users! - a.users!).slice(0, 20).map((s) => ({
    id: s.code, label: s.name, segments: [s.users! / 1e6], highlight: HIGHLIGHT.includes(s.code),
    readout: tr(language, "usersReadout", "{s}: ≈ {u} readers in {l} languages and {t} territories (CLDR estimate)", { s: s.name, u: big(s.users, language), l: s.langs ?? 0, t: s.territories ?? 0 }),
  }));
  const charRows: BarRow[] = [...enc].sort((a, b) => b.charCount - a.charCount).slice(0, 20).map((s) => ({
    id: s.code, label: s.name, segments: [s.charCount], highlight: HIGHLIGHT.includes(s.code),
    readout: tr(language, "charsReadout", "{s}: {n} characters, first encoded in Unicode {v} ({y})", { s: s.name, n: num(s.charCount, language), v: s.unicodeVersion ?? "—", y: s.unicodeYear ?? "—" }),
  }));
  let cum = 0;
  const steps = BY_VERSION.map((v) => {
    const added = v.codes.filter((c) => inType(BY_CODE.get(c)!)).length;
    cum += added;
    return { x: v.version, year: v.year, y: cum, added, readout: tr(language, "stepReadout", "Unicode {v} ({y}): {c} scripts in total, {a} new{list}", { v: v.version, y: v.year ?? "—", c: cum, a: added, list: added ? `: ${v.codes.filter((c) => inType(BY_CODE.get(c)!)).map((c) => BY_CODE.get(c)!.name).join(", ")}` : "" }) };
  });
  const verTop = steps.filter((s) => s.x !== "1.1" && s.added > 0).sort((a, b) => b.added - a.added)[0];
  const verRows: BarRow[] = steps.filter((s) => s.added > 0).map((s) => ({ id: s.x, label: `${s.x} (${s.year ?? "—"})`, segments: [s.added], highlight: s.x === verTop?.x, readout: s.readout }));
  const points: Point[] = enc.filter((s) => s.originYear != null && s.unicodeYear != null).map((s) => ({
    id: s.code, label: s.name, x: s.originYear!, y: s.unicodeYear!, color: TYPE_COLOR[s.type], measured: s.originPrecision === "year" || s.originPrecision === "decade",
    highlight: HIGHLIGHT.includes(s.code),
    readout: tr(language, "scatterReadout", "{s} ({t}): began {o}{approx}, encoded in Unicode {v} ({y})", { s: s.name, t: tl(s.type), o: year(s.originYear, language), approx: s.originPrecision === "century" || s.originPrecision === "millennium" ? tr(language, "approx", " (approximate)") : "", v: s.unicodeVersion!, y: s.unicodeYear! }),
  }));
  const typesShown = TYPES.filter((t) => points.some((p) => BY_CODE.get(p.id)!.type === t));
  const regionRows: BarRow[] = REGIONS.map((r) => {
    const rs = enc.filter((s) => s.region === r);
    const l = rs.filter((s) => s.status === "living").length, h = rs.filter((s) => s.status === "historic").length, u = rs.length - l - h;
    return { id: r, label: regionLabel(r, language), segments: [l, h, u], readout: tr(language, "regionReadout", "{r}: {n} encoded scripts began here, {l} in modern use, {h} historic or not in customary use", { r: regionLabel(r, language), n: rs.length, l, h }) };
  }).filter((r) => r.segments[0] + r.segments[1] + r.segments[2] > 0);
  const oldest = [...list].filter((s) => s.originYear != null).sort((a, b) => a.originYear! - b.originYear!)[0];

  const qv = {
    scripts: KPIS.unicodeScripts, chars: num(KPIS.encodedChars, language), alpha: ENCODED.filter((s) => s.type === "alphabet").length, abjad: ENCODED.filter((s) => s.type === "abjad").length,
    abugida: ENCODED.filter((s) => s.type === "abugida").length, syll: ENCODED.filter((s) => s.type === "syllabary").length, logo: ENCODED.filter((s) => s.type === "logographic").length,
    feat: ENCODED.filter((s) => s.type === "featural").length, living: A.living.length, historic: ENCODED.filter((s) => s.status === "historic").length,
    p3: pc(KPIS.pctLatinHanArabicUsers, language, 1), lat: big(A.lat.users, language), han: big(A.han.users, language), ara: big(A.ara.users, language),
    total: big(USERS_TOTAL, language), withUsers: A.withUsers, livingNoUsers: A.livingNoUsers,
    big: A.biggest.version, bigY: A.biggest.year ?? "—", bigN: A.biggest.added, bigHist: A.biggest.codes.filter((c) => BY_CODE.get(c)!.status === "historic").length, first: BY_VERSION[0].added, since: A.sinceDigital, hanPct: pc(hanPct, language, 1),
    nw: A.withUsers, mw: med(ENCODED.filter((s) => s.users).map((s) => s.unicodeYear!)), no: ENCODED.length - A.withUsers, mo: med(ENCODED.filter((s) => !s.users).map((s) => s.unicodeYear!)),
    xw: A.wait("Xsux"), ew: A.wait("Egyp"), bw: A.wait("Brai"), unenc: UNENCODED.length,
  };

  return (
    <div className="viz lp fw ws">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "typeFilter", "Script type")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "typeFilter", "Script type")}>
            <button type="button" role="radio" aria-checked={type === "all"} className={type === "all" ? "on" : ""} onClick={() => setType("all")}>{tr(language, "all", "All")}</button>
            {TYPES.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={type === t} className={type === t ? "on" : ""} onClick={() => setType(t)}>
                <span className="ws-dot" style={{ background: TYPE_COLOR[t] }} aria-hidden="true" />{tl(t)}
              </button>
            ))}
          </div>
        </div>
        <p className="muted fw-scope">{tr(language, "scopeNote", "{n} scripts encoded in Unicode {v} plus {u} unencoded historic scripts with an ISO 15924 code. Types and origin years from Wikidata; readers are CLDR {c} estimates.", { n: KPIS.unicodeScripts, v: VERSIONS.unicode, u: UNENCODED.length, c: VERSIONS.cldr })}</p>
        <button type="button" className="gw-reset" disabled={!(type !== "all")} onClick={() => setType("all")}>{tr(language, "reset", "Reset")}</button>
      </div>

      {/* Key numbers */}
      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpiScripts", "Scripts in Unicode")} value={num(enc.length, language)}
          note={tr(language, "kpiScriptsNote", "{scope} · Unicode {v}, {d} · {n} added in 18.0", { scope: scopeName, v: VERSIONS.unicode, d: fmtDate(VERSIONS.unicodeDate, language), n: CHECKS.newIn18 })} />
        <KpiCard label={tr(language, "kpiChars", "Encoded characters")} value={num(type === "all" ? KPIS.encodedChars : sum(enc.map((s) => s.charCount)), language)}
          note={type === "all" ? tr(language, "kpiCharsNote", "matches the 18.0 release notes · {c} shared (punctuation, digits, symbols) and {i} inherited marks included", { c: num(CHECKS.common, language), i: num(CHECKS.inherited, language) })
            : tr(language, "kpiCharsNoteType", "in {scope} scripts · of {t} in all of Unicode", { scope: scopeName, t: num(KPIS.encodedChars, language) })} />
        <KpiCard label={tr(language, "kpiShare", "Readers: Latin + Han + Arabic")} value={pc(KPIS.pctLatinHanArabicUsers, language, 1)}
          note={tr(language, "kpiShareNote", "of ≈ {t} language-readers, CLDR estimate (people count once per language)", { t: big(USERS_TOTAL, language) })} />
        <KpiCard label={tr(language, "kpiHistoric", "Historic scripts")} value={num(list.filter((s) => s.status === "historic").length, language)}
          note={tr(language, "kpiHistoricNote", "{e} encoded (UAX #31: not in customary modern use) + {u} unencoded · {scope}", { e: list.filter((s) => s.status === "historic" && s.encoded).length, u: list.filter((s) => s.status === "historic" && !s.encoded).length, scope: scopeName })} />
        <KpiCard label={tr(language, "kpiOldest", "Oldest origin year")} value={oldest ? year(oldest.originYear, language) : "—"}
          note={oldest ? tr(language, "kpiOldestNote", "{s} (Wikidata) · {scope}", { s: oldest.name, scope: scopeName }) : "—"} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {/* A. Glyphs */}
      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">A · {tr(language, "glyphEyebrow", "Six scripts")}</p>
          <h2>{tr(language, "glyphTitle", "From clay to code: one character from each")}</h2>
          <p className="lp-sub">{tr(language, "glyphLead", "The sample character CLDR uses for each script, drawn with Google's Noto fonts (only these six glyphs are downloaded). Select one to find it in the table.")}</p>
        </div></div>
        <GlyphSamplesCard list={HIGHLIGHT.map((c) => BY_CODE.get(c)!)} active={type} onPick={pick} language={language} />
      </section>

      {/* Map: where scripts began */}
      <section className="card lp-panel">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">{tr(language, "mapEyebrow", "Where writing began")}</p>
          <h2>{tr(language, "mapTitle", "Where each script was born")}</h2>
          <p className="lp-sub">{tr(language, "mapLead", "{n} of the {t} scripts in view ({scope}) have a place of origin in Wikidata, shown by today's country. Copper outline: your country.", { n: mapRows.reduce((a, r) => a + (r.value ?? 0), 0), t: list.length, scope: scopeName })}</p>
        </div></div>
        <CountryMap language={language} rows={mapRows} highlight={COUNTRY_HL} breaks={[1, 2, 4, 8]} legend={["1", "2", "3–4", "5–8", "9+"]}
          ariaLabel={tr(language, "mapAria", "Map of writing systems by country of origin")} hint={tr(language, "mapHint", "Hover or tap a country to read it; drag to turn the globe.")} />
      </section>

      <div className="fw-grid">
        {/* B. Types */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">B · {tr(language, "typeEyebrow", "Typology")}</p>
            <h2>{tr(language, "typeTitle", "What kind of writing system?")}</h2>
            <p className="lp-sub">{tr(language, "typeLead", "Encoded scripts by type, from Wikidata's classes (four set editorially). An alphabet writes vowels and consonants; an abjad mostly consonants; an abugida consonants with attached vowel marks; a syllabary syllables; logographic signs words or morphemes; featural signs build letters from features of sounds.")}</p>
          </div></div>
          <DonutCard slices={typeSlices} center={num(type === "all" ? ENCODED.length : enc.length, language)} centerNote={scopeName}
            ariaLabel={tr(language, "typeAria", "Encoded scripts by type")} hint={tr(language, "donutHint", "Hover or focus a slice for examples.")} />
        </section>

        {/* C. Status */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">C · {tr(language, "statusEyebrow", "Living or historic")}</p>
            <h2>{tr(language, "statusTitle", "In modern use, or kept for the record?")}</h2>
            <p className="lp-sub">{tr(language, "statusLead", "Unicode's UAX #31 sorts encoded scripts into recommended and limited-use scripts (here: in modern use) and excluded scripts (historic or not in customary use). Unencoded scripts count as historic when Wikidata gives an end date or calls them undeciphered.")}</p>
          </div></div>
          <DonutCard slices={statusSlices} center={num(list.length, language)} centerNote={tr(language, "statusCenter", "scripts")}
            ariaLabel={tr(language, "statusAria", "Scripts by status")} hint={tr(language, "donutHint2", "Hover or focus a slice to read it.")} />
        </section>

        {/* D. Users */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">D · {tr(language, "usersEyebrow", "Readers")}</p>
            <h2>{tr(language, "usersTitle", "Top 20 scripts by estimated readers")}</h2>
            <p className="lp-sub">{tr(language, "usersLead", "CLDR-based estimate: for every territory and language, population × share speaking it × share who can write it (or the territory's literacy rate). Japanese counts in Han, Hiragana and Katakana; Korean in Hangul and Han.")}</p>
          </div></div>
          {usersRows.length ? <BarChartCard rows={usersRows} colors={["var(--ws-bar)"]} labelWidth={170} fmt={(v) => (v >= 1000 ? `${num(v / 1000, language, 2)} B` : `${num(v, language)} M`)}
            ariaLabel={tr(language, "usersAria", "Estimated readers by script, millions")} hint={tr(language, "barHint", "Hover or focus a row for details. Copper: the six scripts above.")} />
            : <p className="muted">{tr(language, "noUsers", "No CLDR population for scripts of this type.")}</p>}
        </section>

        {/* E. Characters */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">E · {tr(language, "charsEyebrow", "Repertoire")}</p>
            <h2>{tr(language, "charsTitle", "Top 20 scripts by encoded characters")}</h2>
            <p className="lp-sub">{tr(language, "charsLead", "Characters with each Script property value in the Unicode Character Database {v}. Logographic scripts need thousands of signs; alphabets need dozens plus accented and historic letters.", { v: VERSIONS.unicode })}</p>
          </div></div>
          <BarChartCard rows={charRows} colors={["var(--ws-bar)"]} labelWidth={170} fmt={(v) => num(v, language)}
            ariaLabel={tr(language, "charsAria", "Encoded characters by script")} hint={tr(language, "barHint", "Hover or focus a row for details. Copper: the six scripts above.")} />
        </section>

        {/* F. Cumulative */}
        <section className="card lp-panel fw-wide">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">F · {tr(language, "stepEyebrow", "Into the digital world")}</p>
            <h2>{tr(language, "stepTitle", "Scripts in Unicode, version by version")}</h2>
            <p className="lp-sub">{tr(language, "stepLead", "Cumulative count of {scope} scripts by the version that first gave them a character (DerivedAge.txt). Unicode 1.0 (1991) is folded into 1.1 (1993) by the data file.", { scope: scopeName })}</p>
          </div></div>
          <StepLineCard steps={steps} ariaLabel={tr(language, "stepAria", "Cumulative scripts by Unicode version")} yLabel={tr(language, "stepY", "Scripts")}
            hint={tr(language, "stepHint", "Hover or focus a version to list the scripts it added.")} />
        </section>

        {/* G. Per version */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">G · {tr(language, "verEyebrow", "Per release")}</p>
            <h2>{tr(language, "verTitle", "Scripts added in each version")}</h2>
            <p className="lp-sub">{tr(language, "verLead", "Versions that added at least one {scope} script. After the 1.1 baseline, Unicode {v} ({y}) added the most: {n}.", { scope: scopeName, v: verTop?.x ?? "—", y: verTop?.year ?? "—", n: verTop?.added ?? 0 })}</p>
          </div></div>
          <BarChartCard rows={verRows} colors={["var(--ws-bar)"]} labelWidth={90} fmt={(v) => num(v, language)}
            ariaLabel={tr(language, "verAria", "Scripts added per Unicode version")} hint={tr(language, "stepHint", "Hover or focus a version to list the scripts it added.")} />
        </section>

        {/* I. Region */}
        <section className="card lp-panel">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">H · {tr(language, "regionEyebrow", "Where they began")}</p>
            <h2>{tr(language, "regionTitle", "Encoded scripts by region of origin")}</h2>
            <p className="lp-sub">{tr(language, "regionLead", "Origin territory from CLDR scriptMetadata, grouped with the UN M49 regions in CLDR. South Asia's Brahmic family alone gives dozens of scripts.")}</p>
          </div></div>
          <BarChartCard rows={regionRows} colors={["var(--ws-living)", "var(--ws-historic)", "var(--ws-undec)"]} labelWidth={130} fmt={(v) => num(v, language)}
            legend={[statusLabel("living", language), statusLabel("historic", language), statusLabel("unrated", language)]}
            ariaLabel={tr(language, "regionAria", "Encoded scripts by region of origin")} hint={tr(language, "regionHint", "Hover or focus a region for its counts.")} />
        </section>

        {/* H. Timeline */}
        <section className="card lp-panel fw-wide">
          <div className="card__head"><div>
            <p className="mono lp-eyebrow">I · {tr(language, "tlEyebrow", "Timeline")}</p>
            <h2>{tr(language, "tlTitle", "When each script began, and when it reached Unicode")}</h2>
            <p className="lp-sub">{tr(language, "tlLead", "Origin year from Wikidata (inception or start time) against the year of the Unicode version that encoded it. Faded dots are dated only to the century or millennium. {m} encoded scripts have no origin year in Wikidata.", { m: enc.filter((s) => s.originYear == null).length })}</p>
          </div></div>
          <div className="ws-scroll">
            <ScatterCard points={points} fits={[]} xDomain={[-3600, 2030]} yDomain={[1990, 2030]} xTicks={[-3000, -2000, -1000, 1, 1000, 2000]}
              xFmt={(v) => year(v, language)} xLabel={tr(language, "tlX", "Origin year")} yLabel={tr(language, "tlY", "Year encoded")}
              legend={typesShown.map((t) => ({ label: tl(t), color: TYPE_COLOR[t] }))}
              ariaLabel={tr(language, "tlAria", "Origin year against Unicode year")} hint={tr(language, "tlHint", "Hover or focus a dot. Labelled: the six scripts above.")} />
          </div>
        </section>
      </div>

      {/* J. Table */}
      <section className="card lp-panel" id="ws-table">
        <div className="card__head"><div>
          <p className="mono lp-eyebrow">J · {tr(language, "tableEyebrow", "Every script")}</p>
          <h2>{tr(language, "tableTitle", "{n} writing systems, sortable", { n: list.length })}</h2>
        </div></div>
        <ScriptsTable list={list} selected={picked} onPick={setPicked} language={language} />
      </section>

      <ScriptsQuestions language={language} v={qv} />

      {/* Takeaways */}
      <section className="card takeaways">
        <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
        <ul>
          <li><strong>{tr(language, "t1Head", "Many scripts, few readers each.")}</strong> {tr(language, "t1", "Unicode {v} encodes {n} scripts, but Latin, Han and Arabic cover {p} of CLDR's language-readers; {w} scripts have any CLDR population at all.", { v: VERSIONS.unicode, n: KPIS.unicodeScripts, p: pc(KPIS.pctLatinHanArabicUsers, language, 1), w: A.withUsers })}</li>
          <li><strong>{tr(language, "t2Head", "Most encoded scripts are historic.")}</strong> {tr(language, "t2", "{h} of {n} are not in customary modern use (UAX #31), and {a} historic scripts were encoded after 2000: the digital record now reaches back to cuneiform.", { h: qv.historic, n: KPIS.unicodeScripts, a: A.histAfter2000 })}</li>
          <li><strong>{tr(language, "t3Head", "Abugidas lead by number, alphabets by readers.")}</strong> {tr(language, "t3", "{ab} abugidas, mostly of the Brahmic family, against {al} alphabets, yet the Latin alphabet alone has ≈ {lat} readers.", { ab: qv.abugida, al: qv.alpha, lat: qv.lat })}</li>
          <li><strong>{tr(language, "t4Head", "Encoding keeps going.")}</strong> {tr(language, "t4", "{s} scripts were added in 2010 or later; Unicode {v} added {k} more, including the first Proto-Cuneiform signs.", { s: A.sinceDigital, v: VERSIONS.unicode, k: CHECKS.newIn18 })}</li>
        </ul>
      </section>

      <ScriptsQuality language={language} v={{
        chars: num(CHECKS.chars, language), notes: num(CHECKS.charsReleaseNotes, language), c17: num(CHECKS.chars17, language), s17: CHECKS.scripts17, s: CHECKS.scripts, n18: CHECKS.newIn18,
        common: num(CHECKS.common, language), inh: num(CHECKS.inherited, language), cldr: num(CHECKS.cldrRows, language), lpLit: CHECKS.cldrLangLiteracy, unenc: CHECKS.unencoded,
        noYear: ENCODED.filter((s) => s.originYear == null).length, editorial: ENCODED.filter((s) => s.typeSource === "editorial").length,
      }} />

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "Scripts and characters come from the Unicode Character Database {v} (Scripts.txt, DerivedAge.txt, PropertyValueAliases.txt). The build expands every range into characters with DuckDB and stops unless the total, without the 65 control codes, equals the {t} characters of the Unicode {v} release notes, the characters up to 17.0 equal its notes ({c17}), and the scripts equal the 17.0 count plus the {n} new ones. Common (shared punctuation, digits, symbols) and Inherited (combining marks) are counted as characters but not as scripts. The version year is the first release of each major.minor version.", { v: VERSIONS.unicode, t: num(CHECKS.charsReleaseNotes, language), c17: num(CHECKS.chars17, language), n: CHECKS.newIn18 })}</p>
          <p>{tr(language, "method2", "Readers are CLDR {c} estimates, not counts: for each territory and language, population × populationPercent × the share who write it (the language's writingPercent, else its literacyPercent, else the territory's literacyPercent; this fallback is an assumption of this page), with the language's script from likelySubtags. CLDR notes that its per-language figures come largely from Ethnologue and are estimates. A bilingual reader counts in two scripts, so the total is not a count of people; the Latin + Han + Arabic share uses one script per language (Japanese → Han, Korean → Hangul). Status follows UAX #31 revision {r}; types, origin years and places of unencoded scripts come from Wikidata (CC0), queried {d}; Wikidata dates are approximations, often to the century.", { c: VERSIONS.cldr, r: VERSIONS.uax31Revision, d: fmtDate(CAPTURED_AT, language) })}</p>
        </div>
        <p className="method__sources">
          {tr(language, "sources", "Attribution")}:{" "}
          <a href="https://www.unicode.org/ucd/" rel="noopener">Unicode Character Database {VERSIONS.unicode}</a> (Unicode License v3)
          {" · "}<a href="https://cldr.unicode.org/" rel="noopener">Unicode CLDR {VERSIONS.cldr}</a> (Unicode License v3)
          {" · "}<a href="https://www.unicode.org/reports/tr31/" rel="noopener">UAX #31</a>
          {" · "}<a href="https://www.unicode.org/iso15924/" rel="noopener">ISO 15924</a>
          {" · "}<a href="https://www.wikidata.org/" rel="noopener">Wikidata</a> (CC0)
          {" · "}<a href="https://fonts.google.com/noto" rel="noopener">Noto fonts</a> (SIL OFL 1.1)
        </p>
        <ScriptsSources checkedOn={fmtDate("2026-11-30", language)} language={language} />
      </section>
    </div>
  );
}
