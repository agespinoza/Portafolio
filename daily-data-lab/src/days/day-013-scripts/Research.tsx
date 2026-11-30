// Day 013 research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// Checked on 2026-11-30: DOIs resolve at doi.org and match Crossref records (Coulmas 2003 online 2002-11-28; Gnanadesikan
// 2009 online 2008-10-31, with a second edition in 2025, DOI 10.1002/9781394218226). Daniels & Bright (1996), Houston
// (2004) and Schmandt-Besserat (1996) have no Crossref DOI; their publishers, years and ISBNs were checked in Open
// Library. Literature claims are limited to what these books are known for and stated in their titles and descriptions:
// Daniels' typology (alphabet, abjad, abugida, syllabary, logography, featural), the independent inventions of writing
// (Houston), and the clay-token origin of cuneiform (Schmandt-Besserat).
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../Research";
import { MESSAGES_RESEARCH } from "./messages.research";

export const REFS: Reference[] = [
  { text: "The Unicode Consortium (2026). The Unicode Standard, Version 18.0. South San Francisco, CA: The Unicode Consortium. ISBN 978-1-936213-36-8. Unicode Character Database 18.0.0 (Scripts.txt, DerivedAge.txt, PropertyValueAliases.txt).", url: "https://www.unicode.org/versions/Unicode18.0.0/" },
  { text: "Unicode CLDR Project (2026). Common Locale Data Repository, version 49 (supplementalData.xml territoryInfo and languageData, likelySubtags.xml, scriptMetadata.txt).", url: "https://cldr.unicode.org/downloads/cldr-49" },
  { text: "Davis, M., & Leroy, R. (2026). Unicode Standard Annex #31: Unicode Identifiers and Syntax, revision 45, 1 September 2026 (tables 4, 5 and 7).", url: "https://www.unicode.org/reports/tr31/" },
  { text: "Unicode Consortium, Registration Authority (2026). ISO 15924: Codes for the representation of names of scripts.", url: "https://www.unicode.org/iso15924/" },
  { text: "Wikidata contributors (2026). Items with an ISO 15924 code (property P506), queried 30 November 2026. CC0.", url: "https://www.wikidata.org/wiki/Property:P506" },
  { text: "Daniels, P. T., & Bright, W. (Eds.) (1996). The World's Writing Systems. New York: Oxford University Press. ISBN 0-19-507993-0." },
  { text: "Coulmas, F. (2003). Writing Systems: An Introduction to Their Linguistic Analysis. Cambridge: Cambridge University Press.", doi: "10.1017/CBO9781139164597" },
  { text: "Houston, S. D. (Ed.) (2004). The First Writing: Script Invention as History and Process. Cambridge: Cambridge University Press. ISBN 0-521-83861-4." },
  { text: "Schmandt-Besserat, D. (1996). How Writing Came About. Austin: University of Texas Press. ISBN 0-292-77704-3." },
  { text: "Gnanadesikan, A. E. (2009). The Writing Revolution: Cuneiform to the Internet. Chichester: Wiley-Blackwell (second edition 2025, DOI 10.1002/9781394218226).", doi: "10.1002/9781444304671" },
  { text: "Raasveldt, M., & Mühleisen, H. (2019). DuckDB: an embeddable analytical database. Proceedings of the 2019 International Conference on Management of Data (SIGMOD), 1981–1984.", doi: "10.1145/3299869.3320212" },
];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "Each answer is tagged by where it comes from. Reader counts are CLDR estimates built from language populations, not surveys of who reads which script.",
  q1: "How many writing systems exist?",
  a1: "Unicode 18.0 encodes {scripts} scripts with {chars} characters, and the ISO 15924 registry lists {unenc} more natural scripts with a Wikidata item that are not encoded yet (such as Mayan hieroglyphs and the Indus script). Variants (Fraktur, Nastaliq, simplified and traditional Han) are not counted as separate scripts. Any total depends on that choice: 'script' here means a Unicode Script property value.",
  q2: "Of what type are they?",
  a2: "Following Wikidata's classes, the encoded scripts are {abugida} abugidas, {alpha} alphabets, {abjad} abjads, {logo} logographic, {syll} syllabaries and {feat} featural scripts. The categories follow the typology in Daniels & Bright (1996), where 'abjad' and 'abugida' are Daniels' terms; Coulmas (2003) discusses why real scripts often mix principles, as Japanese does with Han and kana.",
  q3: "How many people use each today?",
  a3: "CLDR's language populations give about {lat} readers for Latin, {han} for Han and {ara} for Arabic; together they are {p3} of all language-readers counted ({total}; people who read several languages count several times, so this is not a head count). Only {withUsers} encoded scripts have any CLDR population, and {livingNoUsers} scripts in modern use have none, so small communities are invisible in this estimate.",
  q4: "When did each reach the digital world?",
  a4: "Unicode 1.1 (1993) already held {first} scripts, the major living ones. After it, Unicode {big} ({bigY}) added the most in one release: {bigN}, {bigHist} of them historic or not in customary use; and {since} scripts were added in 2010 or later. Han alone holds {hanPct} of all encoded characters.",
  q5: "Where and how did writing begin?",
  a5: "Houston (2004) treats writing as invented more than once, in Mesopotamia, Egypt, China and Mesoamerica; Schmandt-Besserat (1996) traces cuneiform to clay accounting tokens. Wikidata's earliest dates here agree in order of magnitude: cuneiform about 3000 BCE, Egyptian hieroglyphs about 3200 BCE, Han about 1250 BCE. Cuneiform waited {xw} years to be encoded, Egyptian hieroglyphs {ew}, Braille {bw}.",
  q6: "Do scripts with more readers reach Unicode first?",
  a6: "A hypothesis this page can only describe: the {nw} scripts with a CLDR population reached Unicode in {mw} (median version year), the {no} without one in {mo}. But the early versions encoded the scripts of national standards, which were also the scripts of large populations. Separating demand from the history of character-set standards would need the encoding proposals and their dates, which are not used here.",
  p1: "Unicode Character Database 18.0.0: {chars} characters without the 65 control codes, equal to the {notes} in the release notes; {c17} characters up to 17.0, equal to the 17.0 notes; {s} scripts = {s17} in 17.0 + {n18} new. {common} Common and {inh} Inherited characters are counted as characters, not as scripts.",
  p2: "CLDR 49: {cldr} language-by-territory population rows, every one with a script from the language tag or likelySubtags and a writing or literacy percentage ({lpLit} use the language's own literacy figure). ISO 15924 combination codes are split into Unicode scripts (Hans, Hant → Han; Jpan → Han, Hiragana, Katakana; Kore → Hangul, Han).",
  p3: "Wikidata (CC0): type from P31/P279 classes, most specific first ({editorial} encoded scripts typed editorially because Wikidata gives none); origin year from P571 or P580 read through the Wikibase API, because the SPARQL service shifts year-precision BCE dates by one; {noYear} encoded scripts have no origin year. 'Unicase alphabet' marks scripts without letter case, so for undeciphered scripts it is not read as a type.",
  p4: "Status: UAX #31 revision 45 tables 5 and 7 (recommended, limited use) → in modern use; table 4 (excluded) → historic or not in customary use. Braille is in none of the tables and is shown as not rated. {unenc} unencoded scripts come from ISO 15924 codes without a Unicode alias, leaving out variants, private-use and constructed or fictional scripts.",
  d1: "Python (standard library) parser and DuckDB build that expands every Unicode range into characters and stops if the totals differ from the release notes.",
  d2: "Type filter applied to every card; KPIs, glyph samples, type and status donuts, readers and characters top 20, cumulative step line and per-version bars, origin-region bars, origin-versus-encoding timeline, sortable table.",
  d3: "CLDR-based reader estimates with writing percentages, labelled as estimates everywhere they appear.",
  n1: "Encoding proposals (Script Encoding Initiative, UTC documents) with their dates, to measure the wait between proposal and encoding.",
  n2: "A curated typology with sources per script instead of Wikidata classes, which are uneven (some scripts have no type).",
  n3: "Braille and other tactile scripts' readers: CLDR has no population for them; national braille-literacy surveys would be needed.",
  srcUcd: "all encoded scripts and characters", srcCldr: "language populations, scripts, origin territory", srcUax: "modern use or not", srcIso: "unencoded script codes", srcWd: "type, origin year, origin place",
  limUcd: "Common/Inherited not assigned to scripts", limCldr: "estimates; people counted per language", limUax: "made for identifiers, not history", limIso: "registry, not a survey", limWd: "uneven, crowd-sourced",
  useUcd: "used: KPIs, bars, step line, table", useCldr: "used: readers, regions, sample glyphs", useUax: "used: status donut", useIso: "used: unencoded scripts", useWd: "used: types, timeline",
  useNoto: "used: glyph samples", useBooks: "used: questions 2 and 5", useSql: "used: data pipeline",
};
const tr = makeTr("scriptsResearch", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function ScriptsQuestions({ v, language }: { v: V; language: string }) {
  const tags: Question["tag"][] = ["data", "lit", "data", "data", "lit", "hyp"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, `q${i + 1}`), a: T(language, `a${i + 1}`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function ScriptsQuality({ v, language }: { v: V; language: string }) {
  return (
    <QualityPanel language={language}
      provenance={["p1", "p2", "p3", "p4"].map((k) => T(language, k, v))}
      done={["d1", "d2", "d3"].map((k) => T(language, k))}
      pending={["n1", "n2", "n3"].map((k) => T(language, k))} />
  );
}

export function ScriptsSources({ checkedOn, language }: { checkedOn: string; language: string }) {
  const S = (k: string) => T(language, k);
  const sources: Source[] = [
    { inst: "Unicode Consortium", title: "Unicode Character Database 18.0.0", url: "https://www.unicode.org/Public/18.0.0/ucd/", pub: "2026-09-16", cover: S("srcUcd"), license: "Unicode License v3", limits: S("limUcd"), use: S("useUcd") },
    { inst: "Unicode CLDR", title: "CLDR 49: supplementalData, likelySubtags, scriptMetadata", url: "https://cldr.unicode.org/downloads/cldr-49", pub: "2026-10-21", cover: S("srcCldr"), license: "Unicode License v3", limits: S("limCldr"), use: S("useCldr") },
    { inst: "Unicode Consortium", title: "UAX #31 Unicode Identifiers and Syntax, revision 45", url: "https://www.unicode.org/reports/tr31/", pub: "2026", cover: S("srcUax"), license: "Unicode terms of use", limits: S("limUax"), use: S("useUax") },
    { inst: "Unicode (ISO 15924 RA)", title: "ISO 15924 code list", url: "https://www.unicode.org/iso15924/", pub: "2026", cover: S("srcIso"), license: "Unicode terms of use", limits: S("limIso"), use: S("useIso") },
    { inst: "Wikimedia / Wikidata", title: "Items with ISO 15924 code (P506), SPARQL and Wikibase API", url: "https://www.wikidata.org/wiki/Property:P506", pub: "2026-11-30", cover: S("srcWd"), license: "CC0 1.0", limits: S("limWd"), use: S("useWd") },
    { inst: "Google", title: "Noto fonts (Cuneiform, Egyptian Hieroglyphs, SC, Naskh Arabic, Serif, Symbols 2)", url: "https://fonts.google.com/noto", pub: "—", cover: "—", license: "SIL OFL 1.1", limits: "—", use: S("useNoto") },
    { inst: "OUP, CUP, Wiley-Blackwell, UT Press", title: "Daniels & Bright 1996; Coulmas 2003; Houston 2004; Schmandt-Besserat 1996; Gnanadesikan 2009", url: "https://doi.org/10.1017/CBO9781139164597", pub: "1996–2009", cover: "—", license: "©", limits: "—", use: S("useBooks") },
    { inst: "DuckDB Foundation", title: "DuckDB 1.4", url: "https://duckdb.org/", pub: "2025", cover: "—", license: "MIT", limits: "—", use: S("useSql") },
  ];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
