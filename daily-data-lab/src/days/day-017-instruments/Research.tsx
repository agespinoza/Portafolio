// Day 017 research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// Checked on 2026-12-04: the six DOIs resolve and match Crossref (titles, authors, years). Two DOIs remembered from
// memory were wrong and were replaced by the ones Crossref returns for the titles (Zhang et al. 1999: 10.1038/43865;
// Tarnopolsky et al. 2005: 10.1038/43639a). Abstracts read via OpenAlex / Europe PMC: Conard et al. 2009 (bone and ivory
// flutes, more than 35,000 years ago), Mehr et al. 2019 (music in every society observed; contexts such as infant care,
// healing, dance and love), Savage et al. 2015 (no absolute universals; statistical universals across nine regions; group
// singing, percussion and dance). No abstract is available for Zhang et al. 1999 or Tarnopolsky et al. 2005: they are
// cited only for what their titles state. Hornbostel & Sachs is the 1961 English translation of the 1914 scheme.
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../kit";
import { MESSAGES_RESEARCH } from "./messages.research";

export const REFS: Reference[] = [
  { text: "von Hornbostel, E. M., & Sachs, C. (1961). Classification of musical instruments: Translated from the original German by Anthony Baines and Klaus P. Wachsmann. The Galpin Society Journal, 14, 3–29. (Original work published 1914)", doi: "10.2307/842168" },
  { text: "Conard, N. J., Malina, M., & Münzel, S. C. (2009). New flutes document the earliest musical tradition in southwestern Germany. Nature, 460(7256), 737–740.", doi: "10.1038/nature08169" },
  { text: "Zhang, J., Harbottle, G., Wang, C., & Kong, Z. (1999). Oldest playable musical instruments found at Jiahu early Neolithic site in China. Nature, 401(6751), 366–368.", doi: "10.1038/43865" },
  { text: "Tarnopolsky, A., Fletcher, N., Hollenberg, L., Lange, B., Smith, J., & Wolfe, J. (2005). The vocal tract and the sound of a didgeridoo. Nature, 436(7047), 39.", doi: "10.1038/43639a" },
  { text: "Savage, P. E., Brown, S., Sakai, E., & Currie, T. E. (2015). Statistical universals reveal the structures and functions of human music. Proceedings of the National Academy of Sciences, 112(29), 8987–8992.", doi: "10.1073/pnas.1414495112" },
  { text: "Mehr, S. A., Singh, M., Knox, D., Ketter, D. M., Pickens-Jones, D., Atwood, S., et al. (2019). Universality and diversity in human song. Science, 366(6468), eaax0868.", doi: "10.1126/science.aax0868" },
  { text: "The Metropolitan Museum of Art (2026). Open Access dataset, MetObjects.csv (CC0). GitHub, metmuseum/openaccess.", url: "https://github.com/metmuseum/openaccess" },
];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "Each answer is tagged by where it comes from. The data describe one museum's collection, so they measure collecting as much as music-making.",
  q1: "Does one museum's collection show the world's instruments?",
  a1: "Only in part. Of {n} instruments from {cty} countries and areas, {crosby} ({crosbyN}) come from the Crosby Brown gift of 1889 and {c19} were made in the 1800s. Country counts measure what a collector could buy and ship in the nineteenth century, not how many instruments a culture made.",
  q2: "Do materials follow the environment?",
  a2: "Bamboo, cane or reed is named in {bE} of catalogue entries from East Asia and the Pacific against {bW} in Europe and Central Asia; clay in {cL} of those from Latin America; skin or gut in {sM} from the Middle East and North Africa and {sA} from Sub-Saharan Africa, against {sW} in Europe. A pattern consistent with building from local plants and animals, but a hypothesis: the words describe the objects the museum chose.",
  q3: "Which families dominate where?",
  a3: "Idiophones and drums are {iA} of the instruments from Sub-Saharan Africa and {iW} of those from Europe and Central Asia, where wind and strings lead. The Hornbostel–Sachs scheme (1914, translated 1961) makes this comparison possible because it sorts by what vibrates, not by culture.",
  q4: "How old is instrumental music?",
  a4: "The oldest object here is {oldN}, {old}, and only {bce} instruments predate the Common Era. Archaeology goes much further: Conard et al. (2009) report bone and ivory flutes from southwestern Germany more than 35,000 years old, and Zhang et al. (1999) describe playable flutes from the early Neolithic site of Jiahu in China.",
  q5: "Is music universal, and what is it for?",
  a5: "Mehr et al. (2019) found music in every society in their ethnographic sample and linked it to contexts such as infant care, healing, dance and love. Savage et al. (2015) found no absolute universals but statistical ones across nine regions, including singing, percussion and dancing in groups. Ceremonial use is not recorded in this catalogue, so these questions rest on the literature.",
  q6: "Whose makers are remembered?",
  a6: "The maker is named for {w} of instruments from Europe and North America and {r} of the rest. The gap is far wider than the 95% intervals in chart G: a documentation bias, not evidence that the instruments had no known makers.",
  p1: "{rec} objects in The Met's Department of Musical Instruments; {n} instruments kept, {out} accessories, models and works on paper left out.",
  p2: "Place: {cty} by the museum's country field, {cul} by a culture that names a country, {un} with a country string that could not be matched to one state, {none} with no place.",
  p3: "Materials read from the medium text for {med} instruments; makers named for {named}; {pd} with a public-domain photo.",
  p4: "Dates are each object's earliest date; many are century starts (1801 stands for the 1800s), so decades are not reliable. {unk} instruments dated 0 (unknown) and {cp} copies of older pieces are left undated; {cf} coded with a century number as the year (20 for \"early 20th century\") are moved to the century start.",
  d1: "Build pipeline: one cached CSV (341 MB) read with DuckDB, country aliases drafted by a local model and checked by hand, World Bank regions, one summary JSON and one list of every instrument.",
  d2: "Region and family filters; 8 KPIs including your country; a 3-D country globe; 10 charts; ten featured instruments and any table row loaded live from The Met Collection API with photo.",
  d3: "Mexico, the United States and your country highlighted everywhere; Sonora and Arizona through a Seri rasp, Apache fiddles and Hopi drums.",
  n1: "Compare with other open collections (for example MIMO or the Smithsonian) to separate a museum's taste from the world's instruments.",
  n2: "Ceremonial use and acoustic measurements (pitch range, loudness) are not in the catalogue; they need ethnographic or acoustic datasets.",
  n3: "A forest and climate layer to test the materials hypothesis country by country.",
  srcMet: "every object in the Department of Musical Instruments: name, culture, country, dates, medium, Hornbostel–Sachs class, maker, credit line",
  srcApi: "full record and public-domain image of one object", srcNe: "country outlines", srcWb: "regions and capitals",
  limMet: "one museum; 64% from one 1889 gift; dates often century starts; materials are free text", limApi: "blocks bulk downloads; live only", limNe: "1:110m, simplified coasts", limWb: "modern borders for historical objects",
  srcRec: "92 instrument types with an open recording, matched to 676 objects by name", limRec: "a recording of the type, not of the museum's object; generic names (flute, drum, bell) are not matched", useRec: "used: players in the instrument cards and the table",
  useMet: "used: every chart, KPIs, tables", useApi: "used: featured instruments and table rows", useNe: "used: globe", useWb: "used: regions", usePapers: "used: questions 2–6, charts C, I",
};
const tr = makeTr("instrumentsResearch", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function DayQuestions({ v, language }: { v: V; language: string }) {
  // Tags: "data" (from this data), "lit" (from the literature), "hyp" (hypothesis).
  const tags: Question["tag"][] = ["data", "hyp", "data", "lit", "lit", "data"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, `q${i + 1}`), a: T(language, `a${i + 1}`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function DayQuality({ v, language }: { v: V; language: string }) {
  return <QualityPanel language={language} provenance={["p1", "p2", "p3", "p4"].map((k) => T(language, k, v))} done={["d1", "d2", "d3"].map((k) => T(language, k))} pending={["n1", "n2", "n3"].map((k) => T(language, k))} />;
}

export function DaySources({ checkedOn, language }: { checkedOn: string; language: string }) {
  const S = (k: string) => T(language, k);
  const sources: Source[] = [
    { inst: "The Metropolitan Museum of Art", title: "Open Access dataset (MetObjects.csv), Department of Musical Instruments", url: "https://github.com/metmuseum/openaccess", pub: "2026-11-30", cover: S("srcMet"), license: "CC0 1.0", limits: S("limMet"), use: S("useMet") },
    { inst: "The Metropolitan Museum of Art", title: "The Met Collection API", url: "https://metmuseum.github.io/", pub: "live", cover: S("srcApi"), license: "CC0 (data and public-domain images)", limits: S("limApi"), use: S("useApi") },
    { inst: "Wikidata · Wikimedia Commons · Internet Archive", title: "Audio files of instrument types (Wikidata P51) and hand-checked field recordings", url: "https://commons.wikimedia.org/", pub: "2026-12-04", cover: S("srcRec"), license: "Public domain, CC0, CC BY, CC BY-SA, GFDL", limits: S("limRec"), use: S("useRec") },
    { inst: "Natural Earth", title: "Admin-0 countries 1:110m", url: "https://www.naturalearthdata.com/", pub: "1:110m", cover: S("srcNe"), license: "Public domain", limits: S("limNe"), use: S("useNe") },
    { inst: "World Bank", title: "Country and region classification (API)", url: "https://datahelpdesk.worldbank.org/knowledgebase/articles/906519", pub: "2026", cover: S("srcWb"), license: "CC BY 4.0", limits: S("limWb"), use: S("useWb") },
    { inst: "Galpin Society Journal, Nature, PNAS, Science", title: "Hornbostel & Sachs 1961; Zhang et al. 1999; Tarnopolsky et al. 2005; Conard et al. 2009; Savage et al. 2015; Mehr et al. 2019", url: "https://doi.org/10.1126/science.aax0868", pub: "1961–2019", cover: "—", license: "©", limits: "—", use: S("usePapers") },
  ];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
