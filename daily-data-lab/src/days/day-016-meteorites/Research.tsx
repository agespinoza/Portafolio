// Day 016 research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// Checked on 2026-12-03: the five DOIs resolve and match Crossref (titles, authors, years). Abstracts were read via OpenAlex;
// the figures quoted below were located in them by the local model (small profile) and checked by hand against the text:
// Halliday et al. 1989 (about 9 events a year drop ≥ 1 kg per million km²), Bland et al. 1996 (36–116 falls over 10 g per
// 10⁶ km² a year from New Mexico, Sahara and Nullarbor finds; flux steady over 50,000 years), Evatt et al. 2020 (fall
// frequency varies with latitude), Tollenaar et al. 2022 (about 600 stranding zones; less than 15% of Antarctic surface
// meteorites recovered), Hutzler et al. 2016 (Atacama dense collection area, 168 meteorites > 10 g per km² after pairing;
// hot-desert finds show an overabundance of H chondrites unlike falls and Antarctic finds). Harvey (2003) was dropped:
// no abstract could be read.
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../kit";
import { MESSAGES_RESEARCH } from "./messages.research";

export const REFS: Reference[] = [
  { text: "Halliday, I., Blackwell, A. T., & Griffin, A. A. (1989). The flux of meteorites on the Earth's surface. Meteoritics, 24(3), 173–178.", doi: "10.1111/j.1945-5100.1989.tb00959.x" },
  { text: "Bland, P. A., Smith, T. B., Jull, A. J. T., Berry, F. J., Bevan, A. W. R., Cloudt, S., & Pillinger, C. T. (1996). The flux of meteorites to the Earth over the last 50 000 years. Monthly Notices of the Royal Astronomical Society, 283(2), 551–565.", doi: "10.1093/mnras/283.2.551" },
  { text: "Hutzler, A., Gattacceca, J., Rochette, P., Braucher, R., Carro, B., Christensen, E. J., et al. (2016). Description of a very dense meteorite collection area in western Atacama: Insight into the long-term composition of the meteorite flux to Earth. Meteoritics & Planetary Science, 51(3), 468–482.", doi: "10.1111/maps.12607" },
  { text: "Evatt, G. W., Smedley, A. R. D., Joy, K. H., Hunter, L., Tey, W. H., Abrahams, I. D., & Gerrish, L. (2020). The spatial flux of Earth's meteorite falls found via Antarctic data. Geology, 48(7), 683–687.", doi: "10.1130/G46733.1" },
  { text: "Tollenaar, V., Zekollari, H., Lhermitte, S., Tax, D. M. J., Debaille, V., Goderis, S., Claeys, P., & Pattyn, F. (2022). Unexplored Antarctic meteorite collection sites revealed through machine learning. Science Advances, 8(4), eabj8138.", doi: "10.1126/sciadv.abj8138" },
  { text: "NASA (2015, modified 2023). Meteorite Landings. data.nasa.gov, from The Meteoritical Society's Meteoritical Bulletin Database.", url: "https://data.nasa.gov/dataset/meteorite-landings" },
];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "Each answer is tagged by where it comes from. The catalogue counts meteorites that people recovered and classified, so it measures searching as much as falling.",
  q1: "Where are meteorites recovered?",
  a1: "Of {n} valid meteorites, {ata} ({ataN}) were found in Antarctica and {des} ({desN}) in hot deserts. Both keep stones for a long time and show them against a plain surface; Bland et al. (1996) dated hot-desert finds from New Mexico, the Sahara and the Nullarbor up to about 50,000 years old.",
  q2: "Why is Antarctica so productive, and how much is left?",
  a2: "Moving ice concentrates meteorites in blue-ice stranding zones. Tollenaar et al. (2022) mapped about 600 such zones with machine learning and estimate that less than 15% of the meteorites on the surface of the ice sheet have been recovered. In this table the median Antarctic find weighs {medA}, against {medF} for falls.",
  q3: "Do the meteorites we find match the ones that fall?",
  a3: "No. Irons are {ironC} of all meteorites and {ironM} of the recorded mass, but {ironFalls} of witnessed falls. Among finds outside Antarctica and the deserts irons reach {ironElse}: probably because on farmland a heavy, metallic stone that resists rust is the one that gets noticed. On the ice, where every dark stone is visible, irons are {ironAta}.",
  q4: "Are hot-desert finds richer in H chondrites?",
  a4: "Hutzler et al. (2016) report an overabundance of H chondrites in hot-desert finds, unlike falls and Antarctic finds. Here the H share among ordinary chondrites is {hF} for falls, {hA} for Antarctic finds, {hD} for desert finds and {hE} for other finds: a small excess in deserts and a larger one in other finds, a pattern the country-level desert proxy may blur.",
  q5: "Are witnessed falls a map of where people live?",
  a5: "A hypothesis the data supports but cannot prove: across {ns} countries, witnessed falls per million km² rise with population density (Spearman's ρ = {rho}). Evatt et al. (2020) show that the real fall rate also varies with latitude, higher near the equator and lower at the poles, so not every difference is about observers.",
  q6: "How many meteorites fall each year?",
  a6: "Camera networks found that about 9 events a year drop at least 1 kg of meteorites on each million km² (Halliday et al. 1989); over {land} million km² of land that is roughly {exp} falls a year. The catalogue gained {fr} witnessed falls from 1950 to 2009, about {fy} a year: well under 1% of such falls are seen and kept.",
  p1: "{rec} records in NASA's table; {valid} valid meteorites kept, {relict} relicts left out; data to {last}.",
  p2: "Place: {xy} with coordinates; {pref} placed by the country of same-named rows with coordinates (≥ 95% agreement, at least 3 rows); {area} by named Antarctic ice fields or as Saharan trade finds; {none} with no place.",
  p3: "Mass recorded for {mass}; year for {year}. Masses are the total known weight of each meteorite, including all its pieces.",
  p4: "Composition groups simplify the official classes (for example L6, H5, CM2, Iron IIIAB) into eight groups by pattern matching; the 12 most common classes are all ordinary chondrites except CM2.",
  d1: "Build pipeline: one cached CSV download, country assignment against Natural Earth outlines (a new shared helper, scripts/lib/geo.mjs), World Bank land area and population, one JSON; no live API in the browser.",
  d2: "Recovery and setting filters; 5 KPIs including your country; a 3-D globe of 2° cells; 11 charts; a country table with search, filters, sorting and pages.",
  d3: "Mexico, the United States and your country highlighted everywhere; the Sonora–Arizona box and famous meteorites (Allende, Canyon Diablo, Bacubirito) as worked examples.",
  n1: "Update to the current Meteoritical Bulletin Database, which has many more meteorites approved after 2013, once a bulk export with clear terms is available.",
  n2: "Pairing: pieces of one fall found apart are counted separately, which inflates Antarctic and desert counts.",
  n3: "A desert mask from climate data instead of the country-level proxy.",
  srcNasa: "every known meteorite to 2013: name, class, mass, fall or find, year, coordinates", srcNe: "country outlines", srcWb: "names, regions, land area, population",
  limNasa: "stops in 2013; 30% without coordinates; pieces not paired", limNe: "1:110m, simplified coasts", limWb: "recent values, while falls span two centuries",
  useNasa: "used: every chart, KPIs, table", useNe: "used: country of each meteorite", useWb: "used: chart L, table, fall-rate estimate", usePapers: "used: questions 1–6, chart K",
};
const tr = makeTr("meteoritesResearch", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function DayQuestions({ v, language }: { v: V; language: string }) {
  const tags: Question["tag"][] = ["data", "lit", "data", "lit", "hyp", "lit"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, `q${i + 1}`), a: T(language, `a${i + 1}`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function DayQuality({ v, language }: { v: V; language: string }) {
  return (
    <QualityPanel language={language}
      provenance={["p1", "p2", "p3", "p4"].map((k) => T(language, k, v))}
      done={["d1", "d2", "d3"].map((k) => T(language, k))}
      pending={["n1", "n2", "n3"].map((k) => T(language, k))} />
  );
}

export function DaySources({ checkedOn, language }: { checkedOn: string; language: string }) {
  const S = (k: string) => T(language, k);
  const sources: Source[] = [
    { inst: "NASA · The Meteoritical Society", title: "Meteorite Landings (Meteoritical Bulletin Database extract)", url: "https://data.nasa.gov/dataset/meteorite-landings", pub: "2015 (modified 2023)", cover: S("srcNasa"), license: "Public access; license not specified", limits: S("limNasa"), use: S("useNasa") },
    { inst: "Natural Earth", title: "Admin-0 countries 1:110m", url: "https://www.naturalearthdata.com/", pub: "1:110m", cover: S("srcNe"), license: "Public domain", limits: S("limNe"), use: S("useNe") },
    { inst: "World Bank", title: "WDI: AG.LND.TOTL.K2, SP.POP.TOTL and country API", url: "https://data.worldbank.org/indicator/AG.LND.TOTL.K2", pub: "2026", cover: S("srcWb"), license: "CC BY 4.0", limits: S("limWb"), use: S("useWb") },
    { inst: "Meteoritics, MNRAS, MAPS, Geology, Science Advances", title: "Halliday et al. 1989; Bland et al. 1996; Hutzler et al. 2016; Evatt et al. 2020; Tollenaar et al. 2022", url: "https://doi.org/10.1126/sciadv.abj8138", pub: "1989–2022", cover: "—", license: "©", limits: "—", use: S("usePapers") },
  ];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
