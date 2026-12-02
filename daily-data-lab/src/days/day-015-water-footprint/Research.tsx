// Day 015 research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// Checked on 2026-12-02: the four DOIs resolve at doi.org and match Crossref (titles, authors, volumes, pages). Abstracts
// were read: Hoekstra & Mekonnen 2012 (Europe PMC: 9,087 Gm3/y, 74% green, 11% blue, 15% grey; agriculture 92%; one-fifth
// for export; 1,385 m3/y per consumer; USA 2,842, China 1,071, India 1,089; cereals 27%, meat 22%, milk 7%), Mekonnen &
// Hoekstra 2011 (crop categories from about 200 m3/t for sugar crops to 4,000 for pulses; crop production 78% green,
// 12% blue, 10% grey), Mekonnen & Hoekstra 2012 (nearly one-third of agriculture's water footprint is animal products;
// beef per calorie 20 times cereals; industrial systems use more blue and grey water) and Chapagain et al. 2006 (University
// of Twente record: 256 Gm3/y for cotton consumption, 42% blue, 39% green, 19% dilution; 84% of the EU25's footprint abroad).
// The 92% agricultural share was located in the abstract by the local model (small profile) and checked by hand.
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../Research";
import { MESSAGES_RESEARCH } from "./messages.research";

export const REFS: Reference[] = [
  { text: "Hoekstra, A. Y., & Mekonnen, M. M. (2012). The water footprint of humanity. Proceedings of the National Academy of Sciences, 109(9), 3232–3237.", doi: "10.1073/pnas.1109936109" },
  { text: "Mekonnen, M. M., & Hoekstra, A. Y. (2011). The green, blue and grey water footprint of crops and derived crop products. Hydrology and Earth System Sciences, 15, 1577–1600.", doi: "10.5194/hess-15-1577-2011" },
  { text: "Mekonnen, M. M., & Hoekstra, A. Y. (2012). A global assessment of the water footprint of farm animal products. Ecosystems, 15, 401–415.", doi: "10.1007/s10021-011-9517-8" },
  { text: "Chapagain, A. K., Hoekstra, A. Y., Savenije, H. H. G., & Gautam, R. (2006). The water footprint of cotton consumption: An assessment of the impact of worldwide consumption of cotton products on the water resources in the cotton producing countries. Ecological Economics, 60(1), 186–203.", doi: "10.1016/j.ecolecon.2005.11.027" },
  { text: "Mekonnen, M. M., & Hoekstra, A. Y. (2013). Water footprint per ton of crop or derived crop product at national and sub-national level (m3/ton) (1996–2005). 4TU.ResearchData (Report 47, Appendix II).", doi: "10.4121/uuid:dc22b665-8c86-4ab4-b3ed-d4eb084b4c6e" },
  { text: "Mekonnen, M. M., & Hoekstra, A. Y. (2013). Water footprint of animal products (m3/ton). Period 1996–2005. 4TU.ResearchData (Report 48, Appendix V).", doi: "10.4121/uuid:a1103d8b-765a-42ac-98a3-23a43a4fd122" },
  { text: "Mekonnen, M. M., & Hoekstra, A. Y. (2013). The green, blue, grey and total water footprint related to consumption in m3/cap/yr. 4TU.ResearchData (Report 50, Appendices VIII–IX).", doi: "10.4121/uuid:b545019e-0336-4593-8d24-bf6be697c971" },
  { text: "World Bank (2026). World Development Indicators: ER.H2O.FWST.ZS, ER.H2O.FWAG.ZS, ER.H2O.FWTL.K3, ER.H2O.INTR.PC, SP.POP.TOTL. CC BY 4.0.", url: "https://data.worldbank.org/indicator/ER.H2O.FWST.ZS" },
];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "Each answer is tagged by where it comes from. Water footprints are model estimates for 1996–2005, the most recent global, product-level accounting that is openly available.",
  q1: "How much water is behind a kilo of everyday products?",
  a1: "Across the {np} products shown, the global average runs from {lo} L/kg ({loName}) to {hi} L/kg ({hiName}). Mekonnen & Hoekstra (2011) find the same order by crop category, from about 200 m³ per ton for sugar crops to 4,000 for pulses, with coffee, tea, cocoa, nuts and fibres among the largest per ton.",
  q2: "Why do animal products need so much water?",
  a2: "Beef averages {beef} L/kg against {lentils} for lentils. Mekonnen & Hoekstra (2012) trace this to feed: nearly one-third of agriculture's water footprint is linked to animal products, and beef needs 20 times more water per calorie than cereals and starchy roots. In this data grazing beef needs {graze} L/kg, mostly green rainwater, and industrial beef {ind} L/kg with more blue and grey water.",
  q3: "How much water does a person use, and where does it come from?",
  a3: "The world average is {w} m³ a year, about {wd} litres a day; agriculture is 92% of the global water footprint (Hoekstra & Mekonnen 2012). Per person, {mx} m³ in Mexico ({mxExt} from other countries) and {us} m³ in the United States ({usExt} external). Across {nc} countries the median is {med} m³.",
  q4: "What is the water footprint of jeans and coffee?",
  a4: "Cotton fabric averages {fabric} L/kg, more than twice seed cotton ({seed}), because the plant's water is assigned to the fibre. Chapagain et al. (2006) estimated that worldwide cotton consumption required 256 Gm³ of water a year (1997–2001), 42% of it blue irrigation water. Roasted coffee averages {coffee} L/kg, almost all green rainwater on the farm.",
  q5: "Do people in water-stressed countries have smaller footprints?",
  a5: "A hypothesis the page can only describe: across {ns} countries with both values, the rank correlation (Spearman) between the per-person footprint and the World Bank's water stress is {rho}. Footprints of consumption include imported (virtual) water, so a dry country can consume a lot of water grown elsewhere.",
  q6: "Is desert farming in Sonora and Arizona more blue?",
  a6: "Yes in this data: blue water is {sonoraBlue} of cotton lint's footprint in Sonora and {azBlue} in Arizona, against {worldBlue} for the world average. Irrigated agriculture relies on rivers and aquifers where rain is scarce; Mekonnen & Hoekstra (2011) report that globally irrigated agriculture's footprint is 40% blue.",
  p1: "Products: {np} everyday products chosen by hand (HS codes listed in scripts/day-015/build.py) from Report 47 Appendix II (crops, 5 by 5 arc-minute model) and Report 48 Appendix V (animal products, weighted average of production systems); m³ per ton equals litres per kg.",
  p2: "Countries: water footprint of national consumption per person, Report 50 Appendix VIII, {nc} countries plus the world row ({w} m³). The population-weighted mean of the country rows is {pw} m³, close to the world row, which also covers places without a country row.",
  p3: "World Bank: most recent 2015–2024 value of water stress (SDG 6.4.2), agricultural share of withdrawals and renewable internal freshwater per person for {ns} countries; names matched by hand for 27 countries (Serbia and Montenegro kept as one, without World Bank values).",
  p4: "Colours: green = rainwater evaporated by crops, blue = surface and groundwater consumed, grey = water needed to dilute pollution to standards. All values are model estimates for 1996–2005 and are not measured per farm.",
  d1: "Build pipeline: fetch.sh (4TU, World Bank), parse.py (openpyxl, xlrd) to CSV, DuckDB joins and aggregates in build.py, one JSON; no live API in the browser.",
  d2: "Category and region filters; 5 KPIs; litres per kilo, processing chains, production systems, places, colours, uses, top 20 countries, distribution, footprint against stress; sortable table; family mode.",
  d3: "Mexico, the United States, Sonora and Arizona highlighted with the sub-national columns of the crop accounts.",
  n1: "A per-serving view (a cup of coffee, a pair of jeans) needs cited conversion weights; only per-kilo values are shown here.",
  n2: "Recent national footprints: the open global accounts stop at 2005; newer studies use different models and are not comparable without care.",
  n3: "Blue water scarcity by river basin (monthly), to show where a blue footprint actually hurts.",
  srcCrops: "crop and derived-product footprints", srcAnim: "animal-product footprints by system", srcNat: "national consumption per person", srcWb: "water stress, withdrawals, regions",
  limCrops: "model estimates, 1996–2005", limAnim: "feed-based model, 1996–2005", limNat: "1996–2005, before recent trade growth", limWb: "missing for some countries",
  useCrops: "used: A, B, D, KPI", useAnim: "used: A, C", useNat: "used: E–J, KPIs", useWb: "used: filter, I, table", usePapers: "used: questions 1–6",
};
const tr = makeTr("waterResearch", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function WaterQuestions({ v, language }: { v: V; language: string }) {
  const tags: Question["tag"][] = ["data", "lit", "data", "lit", "hyp", "data"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, `q${i + 1}`), a: T(language, `a${i + 1}`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function WaterQuality({ v, language }: { v: V; language: string }) {
  return (
    <QualityPanel language={language}
      provenance={["p1", "p2", "p3", "p4"].map((k) => T(language, k, v))}
      done={["d1", "d2", "d3"].map((k) => T(language, k))}
      pending={["n1", "n2", "n3"].map((k) => T(language, k))} />
  );
}

export function WaterSources({ checkedOn, language }: { checkedOn: string; language: string }) {
  const S = (k: string) => T(language, k);
  const terms = "4TU General Terms of Use (attribution, non-commercial)";
  const sources: Source[] = [
    { inst: "4TU.ResearchData (Mekonnen & Hoekstra)", title: "Report 47, Appendix II: crops (m³/ton)", url: "https://doi.org/10.4121/uuid:dc22b665-8c86-4ab4-b3ed-d4eb084b4c6e", pub: "2013", cover: S("srcCrops"), license: terms, limits: S("limCrops"), use: S("useCrops") },
    { inst: "4TU.ResearchData (Mekonnen & Hoekstra)", title: "Report 48, Appendix V: animal products (m³/ton)", url: "https://doi.org/10.4121/uuid:a1103d8b-765a-42ac-98a3-23a43a4fd122", pub: "2013", cover: S("srcAnim"), license: terms, limits: S("limAnim"), use: S("useAnim") },
    { inst: "4TU.ResearchData (Mekonnen & Hoekstra)", title: "Report 50, Appendix VIII: consumption per capita", url: "https://doi.org/10.4121/uuid:b545019e-0336-4593-8d24-bf6be697c971", pub: "2013", cover: S("srcNat"), license: terms, limits: S("limNat"), use: S("useNat") },
    { inst: "World Bank", title: "WDI water indicators and country API", url: "https://data.worldbank.org/indicator/ER.H2O.FWST.ZS", pub: "2026", cover: S("srcWb"), license: "CC BY 4.0", limits: S("limWb"), use: S("useWb") },
    { inst: "PNAS, HESS, Ecosystems, Ecological Economics", title: "Hoekstra & Mekonnen 2012; Mekonnen & Hoekstra 2011, 2012; Chapagain et al. 2006", url: "https://doi.org/10.1073/pnas.1109936109", pub: "2006–2012", cover: "—", license: "©", limits: "—", use: S("usePapers") },
  ];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
