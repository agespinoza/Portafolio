// Day 012 research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// DOIs checked against Crossref and doi.org on 2026-11-29; abstracts read through OpenAlex and Europe PMC. Claims tied to
// each: Rosenberg et al. (2019) abstract (net loss approaching 3 billion birds, 29% of 1970 abundance); Egevang et al.
// (2010) abstract (11 terns, more than 80,000 km a year for some); Fijn et al. (2013) abstract (5 of 7 tracked terns,
// 273 ± 7 days away, ~90,000 ± 2,000 km, Wilkes Land); Horton et al. (2019) abstract (night migration, light exposure
// mapped from radar and satellites in the contiguous US); Runge et al. (2015) abstract (9% of 1,451 migratory birds
// adequately covered by protected areas vs 45% of non-migrants); Kirby et al. (2008) abstract and open full text
// (Table 2, Figure 2 digitised, regional-status sections; values in scripts/day-012/literature.json). Fink et al. (eBird
// Status and Trends) was reviewed but not used: the data products need an access key.
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../Research";
import { MESSAGES_RESEARCH } from "./messages.research";

export const REFS: Reference[] = [
  { text: "GBIF.org (2026). GBIF occurrence search and maps APIs, records of 25 bird species and of class Aves, 2000–2025, CC0 1.0 and CC BY 4.0 only, accessed 29 November 2026. Contributing datasets are listed with their DOIs on the page.", url: "https://techdocs.gbif.org/en/openapi/v1/occurrence" },
  { text: "IUCN (2026). The IUCN Red List of Threatened Species, checklist dataset in GBIF. Licence: CC BY 4.0.", doi: "10.15468/0qnb58" },
  { text: "iNaturalist (2026). Species photos, one per species, CC0, CC BY 4.0 or CC BY-SA 4.0 only; author and licence credited under each photo. Accessed 2 December 2026.", url: "https://www.inaturalist.org" },
  { text: "Rosenberg, K. V., Dokter, A. M., Blancher, P. J., et al. (2019). Decline of the North American avifauna. Science, 366(6461), 120–124.", doi: "10.1126/science.aaw1313" },
  { text: "Egevang, C., Stenhouse, I. J., Phillips, R. A., Petersen, A., Fox, J. W., & Silk, J. R. D. (2010). Tracking of Arctic terns Sterna paradisaea reveals longest animal migration. Proceedings of the National Academy of Sciences, 107(5), 2078–2081.", doi: "10.1073/pnas.0909493107" },
  { text: "Fijn, R. C., Hiemstra, D., Phillips, R. A., & van der Winden, J. (2013). Arctic Terns Sterna paradisaea from the Netherlands migrate record distances across three oceans to Wilkes Land, East Antarctica. Ardea, 101(1), 3–12.", doi: "10.5253/078.101.0102" },
  { text: "Horton, K. G., Nilsson, C., Van Doren, B. M., La Sorte, F. A., Dokter, A. M., & Farnsworth, A. (2019). Bright lights in the big cities: migratory birds' exposure to artificial light. Frontiers in Ecology and the Environment, 17(4), 209–214.", doi: "10.1002/fee.2029" },
  { text: "Kirby, J. S., Stattersfield, A. J., Butchart, S. H. M., et al. (2008). Key conservation issues for migratory land- and waterbird species on the world's major flyways. Bird Conservation International, 18(S1), S49–S73.", doi: "10.1017/S0959270908000439" },
  { text: "Runge, C. A., Watson, J. E. M., Butchart, S. H. M., Hanson, J. O., Possingham, H. P., & Fuller, R. A. (2015). Protected areas and global conservation of migratory birds. Science, 350(6265), 1255–1258.", doi: "10.1126/science.aac9180" },
  { text: "Fink, D., Auer, T., Johnston, A., et al. (2023). eBird Status and Trends, Data Version 2022. Cornell Lab of Ornithology, Ithaca, New York (reviewed, not used as data).", doi: "10.2173/ebirdst.2022" },
  { text: "Falchi, F., Cinzano, P., Duriscoe, D., et al. (2016). The new world atlas of artificial night sky brightness. Science Advances, 2(6), e1600377 (via Day 010).", doi: "10.1126/sciadv.1600377" },
  { text: "U.S. Fish and Wildlife Service (2023). Administrative Waterfowl Flyway Boundaries (feature service).", url: "https://www.arcgis.com/home/item.html?id=857fe0c9f3fc4e848e905fb24c487d36" },
  { text: "Uber Technologies (2018–). H3: a hexagonal hierarchical geospatial indexing system.", url: "https://h3geo.org/" },
  { text: "Raasveldt, M., & Mühleisen, H. (2019). DuckDB: an embeddable analytical database. Proceedings of the 2019 International Conference on Management of Data (SIGMOD), 1981–1984.", doi: "10.1145/3299869.3320212" },
];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "Each answer is tagged by where it comes from. GBIF records show where people saw birds, not where birds are; no correlation here is read as a cause.",
  q1: "Where and when do these birds migrate?",
  a1: "Across the 25 species, GBIF holds {n} open-licence records for 2000–2025. The median latitude of their records moves by more than 2,000 km through the year for {move} species, {tern} km for the Arctic tern, and {cross} species have records whose monthly median crosses the equator. Raw records peak in {rawPeak} for most species, the month when most people birdwatch; divided by all bird records of the same month, the peaks spread over {peaks} different months.",
  q2: "Which migratory species are declining?",
  a2: "Kirby et al. (2008) count 1,593 migratory land- and waterbirds, of which 11% were threatened or near threatened in 2008, more in Asia–Pacific (14%) than in the Americas (8%). Population trends were worse: 62–65% of Nearctic–Neotropical migrants in the eastern and western North American Breeding Bird Survey regions declined in 1980–2005. Rosenberg et al. (2019) estimate a net loss approaching 3 billion birds in North America since 1970, 29% of the 1970 abundance. In this sample, {thr} of 25 species are threatened and {nt} near threatened on the current Red List; their trends are missing because the IUCN API needs a token.",
  q3: "Why are they declining?",
  a3: "For the 177 threatened and near-threatened migrants in Kirby et al. (2008, Figure 2), agriculture and aquaculture affect about {agri}% and biological resource use (logging, hunting, trapping) about {bio}%; pollution and natural-system modifications such as dams and drainage about {pol}% each; climate change about {cli}%. The article stresses that threats on the wintering grounds and at stopovers matter as much as those on the breeding grounds.",
  q4: "How protected are their stopover sites?",
  a4: "Poorly, as a chain. Runge et al. (2015) found that just {runge}% of 1,451 migratory birds are adequately covered by protected areas at every stage of their annual cycle, against 45% of non-migratory birds. Kirby et al. (2008) add that about 55% of migratory species are widely dispersed, so protected sites alone cannot cover them. This page does not compute protected-area coverage: the WDPA overlay is pending.",
  q5: "What does Sonora–Arizona see, month by month?",
  a5: "{nSa} of the 25 species have records in Sonora or Arizona ({recs} records). Arizona has {ratio} times as many bird records as Sonora, so the heatmap can be read per 10,000 bird records: then {topSa} stands out, and the {spring} species that peak in March–May and the {autumn} that peak in August–October separate from winter visitors such as the sandhill crane.",
  q6: "Could light pollution along the route matter?",
  a6: "A hypothesis, not tested here. Horton et al. (2019) used two decades of weather radar and satellite data to map where and when the most nocturnally migrating birds meet light pollution in the contiguous US. Day 010 shows Phoenix and Tucson far brighter than Kitt Peak. Testing an effect on the birds passing Sonora–Arizona would need radar counts or tracked birds, not GBIF records.",
  p1: "GBIF: {n} records of the 25 species with coordinates, no geospatial issue, occurrenceStatus PRESENT, years 2000–2025 and licence CC0 1.0 or CC BY 4.0 (CC BY-NC excluded); {exS} more records from {exD} datasets whose metadata licence is CC BY-NC were subtracted because their licence is unclear; {noMonth} have no month and are only in the totals. For every species and month the H3 counts add up exactly to GBIF's own facet count.",
  p2: "Positions come from the bins of GBIF's map tiles (zoom 2), each placed at the centroid of the records it groups, and are assigned to H3 resolution-3 cells (about 12,400 km²). The excluded datasets were subtracted cell by cell, taking any remainder from neighbouring cells up to two rings away, because bins drift between queries. No raw occurrence rows are stored or shipped: {cells} cells and {rows} species × month × cell counts.",
  p3: "Observer effort: {aves} records of all birds with the same filters are the baseline. Rates per 10,000 bird records are shown only where a cell has at least 100 bird records in that month.",
  p4: "IUCN categories come from the IUCN Red List checklist in GBIF (CC BY 4.0), with each species' assessment year; population trend is empty for all 25 species because the IUCN Red List API needs a token.",
  p5: "Literature values are copied from the abstracts or, for Kirby et al. (2008), the open full text; its Figure 2 was digitised (±1 percentage point). Kirby's regional decline figures are secondary citations of the surveys named in each bar.",
  d1: "Python + DuckDB pipeline (GBIF facets and map tiles → H3 with the DuckDB h3 extension) writing dim_species, fact_occ_monthly, fact_effort_monthly and dim_flyway as Parquet, with exact per-month checks.",
  d2: "Monthly H3 map with play/pause, records or effort-corrected rates, USFWS flyway overlay and clickable cells; species profile and seasonal bars.",
  d3: "Sonora–Arizona species × month heatmap, IUCN donut, decline and threat bars from the literature, species ranking by seasonal shift.",
  d4: "Arctic tern panel from GBIF monthly medians and the published tracking distances; link to Day 010's sky brightness.",
  n1: "IUCN population trend and threat codes per species (IUCN Red List API, free non-commercial token).",
  n2: "Arctic tern tracks from an open Movebank study (needs an account and the study's licence).",
  n3: "BirdLife global flyway polygons: available on request under terms that forbid redistribution; only the four US administrative flyways are drawn.",
  n4: "Protected-area coverage of the H3 cells (WDPA) and Important Bird Areas; eBird Status and Trends abundance (access key).",
  n5: "DuckDB-WASM in the browser: the bundled JSON stays small enough without it; a GBIF SQL download (needs an account) would give a citable download DOI.",
  srcGbif: "records of 25 species and all birds, 2000–2025, world", srcIucn: "category and assessment of each species", srcFw: "Pacific, Central, Mississippi, Atlantic flyways (US)",
  srcLit: "declines, threats, protection, tern distances", srcSky: "artificial sky brightness, Sonora–Arizona",
  limGbif: "where people look; uneven by country", limIucn: "no trend without the API", limFw: "US only, administrative", limLit: "figures from 2008–2019", limSky: "2015 satellite data",
  useGbif: "used: map, KPIs, heatmap, ranking", useIucn: "used: donut, profiles", useFw: "used: map overlay, flyway counts", useLit: "used: KPIs, bars, questions", useSky: "used: link to Day 010",
  useEbird: "reviewed, not used (access key)", useBirdlife: "reviewed, not used (redistribution terms)", useMovebank: "reviewed, not used (account and licence)", useSql: "used: data pipeline", useH3: "used: grid",
};
const tr = makeTr("birdsResearch", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function BirdQuestions({ v, language }: { v: V; language: string }) {
  const tags: Question["tag"][] = ["data", "lit", "lit", "lit", "data", "hyp"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, `q${i + 1}`), a: T(language, `a${i + 1}`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function BirdQuality({ v, language }: { v: V; language: string }) {
  return (
    <QualityPanel language={language}
      provenance={["p1", "p2", "p3", "p4", "p5"].map((k) => T(language, k, v))}
      done={["d1", "d2", "d3", "d4"].map((k) => T(language, k))}
      pending={["n1", "n2", "n3", "n4", "n5"].map((k) => T(language, k))} />
  );
}

export function BirdSources({ checkedOn, language }: { checkedOn: string; language: string }) {
  const S = (k: string) => T(language, k);
  const sources: Source[] = [
    { inst: "GBIF", title: "Occurrence search and ad-hoc maps APIs (v1, v2)", url: "https://techdocs.gbif.org/en/openapi/v1/occurrence", pub: "2026-11-29", cover: S("srcGbif"), license: "CC0 1.0 / CC BY 4.0 (per dataset)", limits: S("limGbif"), use: S("useGbif") },
    { inst: "IUCN via GBIF", title: "The IUCN Red List of Threatened Species (checklist dataset)", url: "https://doi.org/10.15468/0qnb58", pub: "2026-07-28", cover: S("srcIucn"), license: "CC BY 4.0", limits: S("limIucn"), use: S("useIucn") },
    { inst: "U.S. Fish and Wildlife Service", title: "Administrative Waterfowl Flyway Boundaries", url: "https://www.arcgis.com/home/item.html?id=857fe0c9f3fc4e848e905fb24c487d36", pub: "2023", cover: S("srcFw"), license: "US public domain", limits: S("limFw"), use: S("useFw") },
    { inst: "Kirby et al. 2008; Rosenberg et al. 2019; Runge et al. 2015; Egevang et al. 2010; Fijn et al. 2013", title: "scripts/day-012/literature.json (values with the part of each source read)", url: "https://github.com/agespinoza/Portafolio/blob/main/daily-data-lab/scripts/day-012/literature.json", pub: "2026-11-29", cover: S("srcLit"), license: "MIT", limits: S("limLit"), use: S("useLit") },
    { inst: "Daily Data Lab, Day 010", title: "Light pollution and dark skies (Falchi et al. 2016; Globe at Night)", url: "https://agespinoza.github.io/Portafolio/lab/index.html#/day/10", pub: "2026-11-27", cover: S("srcSky"), license: "CC BY-NC 4.0 (atlas) · MIT (page)", limits: S("limSky"), use: S("useSky") },
    { inst: "Cornell Lab of Ornithology", title: "eBird Status and Trends", url: "https://science.ebird.org/en/status-and-trends", pub: "2023", cover: "—", license: "—", limits: "—", use: S("useEbird") },
    { inst: "BirdLife International", title: "Data Zone: flyways and IBAs", url: "https://datazone.birdlife.org/", pub: "—", cover: "—", license: "—", limits: "—", use: S("useBirdlife") },
    { inst: "Movebank", title: "Movebank Data Repository", url: "https://www.movebank.org/", pub: "—", cover: "—", license: "—", limits: "—", use: S("useMovebank") },
    { inst: "Uber / H3", title: "H3 hexagonal grid; DuckDB h3 community extension", url: "https://h3geo.org/", pub: "2018–", cover: "—", license: "Apache 2.0", limits: "—", use: S("useH3") },
    { inst: "DuckDB Foundation", title: "DuckDB 1.4", url: "https://duckdb.org/", pub: "2025", cover: "—", license: "MIT", limits: "—", use: S("useSql") },
  ];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
