// Daily Data Lab kit: everything a new day reuses, from one import.
//   import { DataTable, DataGlobe, KpiCard, BarChartCard, dayText, ... } from "../kit";
// Tables: DataTable (sort, search, filters, pages). Maps: DataGlobe (3-D, flat SVG fallback) and CountryMap (countries coloured by a value, Your country outlined).
// Charts: bars, donut, scatter, lines (Day 006). KPI cards (Day 005). Curious facts and research blocks (shared).
export { default as DataTable, filterFrom, type Column, type Filter, type DataTableProps } from "./DataTable";
export { default as DataGlobe, viewOf, type GPoint, type GArc, type GLine, type GArea, type GImage, type GLabel, type GView, type Hit } from "../globe/DataGlobe";
export { default as CountryMap, capitalOf, type MapRow } from "./CountryMap";
export { BarChartCard, DonutCard, ScatterCard, LineChartCard, type BarRow, type Slice, type Point, type Fit, type Series } from "../day-006-food-waste/Charts";
export { KpiCard } from "../day-005-endangered-languages/Panels";
export { default as StudyFacts } from "../StudyFacts.jsx";
export { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source, type Tag } from "../Research";
export { dayText, type DayText } from "./text";
export { HomeCountryPicker, HOME_COUNTRIES, getHome, setHome, useHome, highlightSet, homeName, homeCountry, type HomeCountry } from "./home";
// Statistics, formatting, geography and scales (src/lib).
export * from "../../lib";
