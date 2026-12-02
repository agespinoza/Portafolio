// Day 015 research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// Checked on 2026-12-02: DOIs 10.1215/9780822376224 (Starosielski 2015, Duke University Press) and 10.1145/3286062.3286074
// (Bischof, Fontugne & Bustamante 2018, HotNets-XVII) resolve at doi.org and match Crossref. Bischof et al.'s abstract was
// read: hundreds of cables over 1 million km, and a case for studying the submarine network instead of treating it as a
// black box. Starosielski is cited only for what the publisher's description states (cables followed from the deep sea to
// their landing zones; those environments as historical and political spaces). Carter et al. (2009) has no DOI; the report
// was read in the UN Digital Library copy: Figure 7.4 (p. 45) and the 100–150 faults a year estimate (p. 44).
// TeleGeography totals were read on its "Submarine Cable Boom" page and the 2026 map page.
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../Research";
import { MESSAGES_RESEARCH } from "./messages.research";

export const REFS: Reference[] = [
  { text: "TeleGeography (2026). The Submarine Cable Boom as Told by a Decade of TeleGeography Maps (published totals of cable systems and landing stations, 2014–2026).", url: "https://resources.telegeography.com/submarine-cables-over-time-through-the-years" },
  { text: "TeleGeography (2026). 2026 Submarine Cable Map (30th edition): 694 cable systems and 1,893 landing stations.", url: "https://resources.telegeography.com/2026-submarine-cable-map" },
  { text: "OpenStreetMap contributors (2026). Submarine telecommunication cables (communication=line, telecom=line under water), Overpass API extract of 2 December 2026. ODbL 1.0.", url: "https://www.openstreetmap.org/copyright" },
  { text: "World Bank (2026). World Development Indicators: Individuals using the Internet (% of population), IT.NET.USER.ZS; Population, total, SP.POP.TOTL; country regions. CC BY 4.0.", url: "https://data.worldbank.org/indicator/IT.NET.USER.ZS" },
  { text: "Natural Earth (2026). Admin 0 – Countries, 1:50m and 1:110m. Public domain.", url: "https://github.com/nvkelso/natural-earth-vector" },
  { text: "Carter, L., Burnett, D., Drew, S., Marle, G., Hagadorn, L., Bartlett-McNeil, D., & Irvine, N. (2009). Submarine Cables and the Oceans: Connecting the World. UNEP-WCMC Biodiversity Series No. 31. ICPC/UNEP/UNEP-WCMC. ISBN 978-0-9563387-2-3.", url: "https://digitallibrary.un.org/record/681380" },
  { text: "Starosielski, N. (2015). The Undersea Network. Durham, NC: Duke University Press.", doi: "10.1215/9780822376224" },
  { text: "Bischof, Z. S., Fontugne, R., & Bustamante, F. E. (2018). Untangling the world-wide mesh of undersea cables. Proceedings of the 17th ACM Workshop on Hot Topics in Networks (HotNets '18), 78–84.", doi: "10.1145/3286062.3286074" },
  { text: "Speidel, U. (2022). When volcanoes go bang, submarine cables do … what? APNIC Blog, 1 March 2022.", url: "https://blog.apnic.net/2022/03/01/when-volcanoes-go-bang-submarine-cables-do-what/" },
  { text: "Cloudflare (2024). Q1 2024 Internet disruption summary. The Cloudflare Blog.", url: "https://blog.cloudflare.com/q1-2024-internet-disruption-summary/" },
];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "Each answer is tagged by where it comes from. OSM numbers describe what volunteers have mapped, not every cable that exists.",
  q1: "How many submarine cables are there?",
  a1: "TeleGeography's 2026 map counts {sys} cable systems and {st} landing stations, active or under construction. OpenStreetMap maps {osm} cables in all, but only {intl} of them land in two or more countries: about {cov} of TeleGeography's count, so OSM is a sample, not a census.",
  q2: "How fast is the network growing?",
  a2: "From {s0} systems in {y0} to {s1} in {y1}, TeleGeography's published totals grew {g} a year on average. Landing stations grew from {l0} in 2018 to {l1} in 2026, faster than systems, so the average system now has {per} landings. Bischof et al. (2018) describe the same expansion: hundreds of cables stretching over 1 million km.",
  q3: "What breaks cables?",
  a3: "In a database of {rec} faults ({span}) summarised by Carter et al. (2009), fishing caused {fish} and anchors {anchor}; natural causes (abrasion, geological, iceberg) together {nat}, and {unk} were of unknown cause. The same report estimates about 100–150 faults a year worldwide. Recent events fit both kinds: a volcano in Tonga (2022), a dragged anchor in the Red Sea (2024).",
  q4: "Which countries hang on one or two cables?",
  a4: "In OSM, {n12} countries and territories have only one or two mapped international cables ({one} with one), home to about {pop} people with World Bank data. Because OSM misses most cables, this flags places to check in an authoritative inventory, not a measured vulnerability.",
  q5: "Do countries with more cables have more people online?",
  a5: "A hypothesis this page can only describe: across the {n} countries with at least one mapped international cable and World Bank data, the rank correlation (Spearman) between mapped cables and the share of people online is {rho}. Mapping effort, coastline, income and inland fibre all confound it; Starosielski (2015) reminds us that where cables land is shaped by history and politics, not only demand.",
  q6: "Does the OSM map show cables or mappers?",
  a6: "Mostly mappers. {eu} of the {intl} international cables land in Europe & Central Asia, and Finland alone has {fin} mapped landing points, mostly short lake and archipelago links whose OSM source tag is SYKE, the Finnish Environment Institute. New Zealand's {nzl} come largely from LINZ hydrographic data. Comparing OSM with TeleGeography per region would measure that gap.",
  p1: "OpenStreetMap, Overpass extract of {base}: {ways} ways and {rels} relations tagged as telecom lines under water; {power} power-cable ways dropped. Ways grouped into {cables} cables by wikidata tag, cable relation, or exact name; {noland} cables have no endpoint within {km} km of land (segments that end at sea).",
  p2: "Landing points: {ends} way endpoints, {landEnds} within {km} km of a Natural Earth 1:50m country, merged within {merge} km into {land} landing points ({landIntl} used by an international cable). A point takes the country of the nearest polygon, so points near borders can be misassigned.",
  p3: "Mapped length is the geodesic length of the OSM geometry, which is often a straight-line sketch or only a national segment; it is not the engineered route length. Year in service for {withYear} cables: Wikidata service entry (P729), else inception (P571), else the OSM start_date tag.",
  p4: "TeleGeography: totals quoted in its own publications for {nTg} editions (2014–2026); the underlying dataset is licensed and not used. World Bank: most recent IT.NET.USER.ZS value from 2019–2024 for {wb} countries. Fault causes: Carter et al. (2009), Figure 7.4, read from the report.",
  d1: "Build-time pipeline (shell + Python standard library) from Overpass, Natural Earth, Wikidata and the World Bank API to one JSON; no live API in the browser.",
  d2: "Region filter applied to every OSM and World Bank card; KPIs, TeleGeography growth line, top 20 countries, one- and two-cable countries, static choropleth, length histogram, years in service, fault-cause donut, events timeline, scatter with Spearman correlation, sortable table, family mode.",
  d3: "International versus domestic split, so lake and archipelago cables do not dominate the country ranking.",
  n1: "Compare per region with an authoritative inventory (licensed TeleGeography data or national regulators) to measure OSM's coverage gap.",
  n2: "Use landing-station capacity and the number of independent routes, not cable counts, to describe a country's resilience.",
  n3: "A dated fault record after 2006 (ICPC data are not public) to see whether causes have shifted.",
  srcTg: "global cable and landing totals per edition", srcOsm: "mapped cables, endpoints", srcWb: "internet users, population, regions", srcNe: "country polygons", srcWd: "service years", srcCarter: "fault causes, 1959–2006", srcEv: "two disruptions",
  limTg: "totals only; dataset licensed", limOsm: "volunteer-mapped, Europe-heavy", limWb: "survey and model mix; 2019–2024", limNe: "1:50m coast, disputed areas", limWd: "only linked items", limCarter: "one database, pre-2007", limEv: "secondary reports",
  useTg: "used: KPIs, growth line", useOsm: "used: map, ranks, histogram, table", useWb: "used: filter, scatter, table", useNe: "used: landing assignment, map", useWd: "used: years in service", useCarter: "used: donut, question 3", useEv: "used: timeline", useBooks: "used: questions 2 and 5",
};
const tr = makeTr("cablesOsmResearch", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function CablesQuestions({ v, language }: { v: V; language: string }) {
  const tags: Question["tag"][] = ["data", "data", "lit", "data", "hyp", "data"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, `q${i + 1}`), a: T(language, `a${i + 1}`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function CablesQuality({ v, language }: { v: V; language: string }) {
  return (
    <QualityPanel language={language}
      provenance={["p1", "p2", "p3", "p4"].map((k) => T(language, k, v))}
      done={["d1", "d2", "d3"].map((k) => T(language, k))}
      pending={["n1", "n2", "n3"].map((k) => T(language, k))} />
  );
}

export function CablesSources({ checkedOn, language }: { checkedOn: string; language: string }) {
  const S = (k: string) => T(language, k);
  const sources: Source[] = [
    { inst: "TeleGeography", title: "Submarine cable map totals, 2014–2026", url: "https://resources.telegeography.com/submarine-cables-over-time-through-the-years", pub: "2026", cover: S("srcTg"), license: "© TeleGeography (facts quoted)", limits: S("limTg"), use: S("useTg") },
    { inst: "OpenStreetMap", title: "Submarine telecom cables via Overpass API", url: "https://www.openstreetmap.org/copyright", pub: "2026-12-02", cover: S("srcOsm"), license: "ODbL 1.0", limits: S("limOsm"), use: S("useOsm") },
    { inst: "World Bank", title: "WDI: IT.NET.USER.ZS, SP.POP.TOTL, country API", url: "https://data.worldbank.org/indicator/IT.NET.USER.ZS", pub: "2026", cover: S("srcWb"), license: "CC BY 4.0", limits: S("limWb"), use: S("useWb") },
    { inst: "Natural Earth", title: "Admin 0 – Countries 1:50m, 1:110m", url: "https://github.com/nvkelso/natural-earth-vector", pub: "v5", cover: S("srcNe"), license: "Public domain", limits: S("limNe"), use: S("useNe") },
    { inst: "Wikimedia / Wikidata", title: "Cable items linked from OSM (P729, P571)", url: "https://www.wikidata.org/wiki/Property:P729", pub: "2026-12-02", cover: S("srcWd"), license: "CC0 1.0", limits: S("limWd"), use: S("useWd") },
    { inst: "ICPC / UNEP-WCMC", title: "Submarine Cables and the Oceans (Carter et al. 2009)", url: "https://digitallibrary.un.org/record/681380", pub: "2009", cover: S("srcCarter"), license: "©", limits: S("limCarter"), use: S("useCarter") },
    { inst: "APNIC, Cloudflare", title: "Tonga 2022; Red Sea 2024", url: "https://blog.cloudflare.com/q1-2024-internet-disruption-summary/", pub: "2022, 2024", cover: S("srcEv"), license: "©", limits: S("limEv"), use: S("useEv") },
    { inst: "Duke UP, ACM", title: "Starosielski 2015; Bischof et al. 2018", url: "https://doi.org/10.1145/3286062.3286074", pub: "2015, 2018", cover: "—", license: "©", limits: "—", use: S("useBooks") },
  ];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
