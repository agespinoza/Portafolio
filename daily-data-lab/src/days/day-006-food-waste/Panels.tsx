import StudyFacts from "../StudyFacts.jsx";
import { type Country, COUNTRIES, HIGHLIGHT, confColor, isMeasured } from "./data";
import { tr, num, countryName } from "./text";
import { type Column, DataTable as KitTable } from "../kit";

export { KpiCard } from "../day-005-endangered-languages/Panels";

export const confName = (c: string, language: string) => tr(language, `conf${c.replace(" ", "")}`, c === "Eurostat" ? "Eurostat (unrated)" : c);
/** Short English labels for the World Bank regions (the official names are too long for chart axes). */
const REGION_SHORT: Record<string, string> = {
  "Middle East, North Africa, Afghanistan & Pakistan": "MENA, Afghanistan & Pakistan",
  "Latin America & Caribbean": "Latin America & Caribbean",
};
export const regionName = (r: string, language: string) => tr(language, `region_${r.replace(/[^A-Za-z]/g, "")}`, REGION_SHORT[r] ?? r);
export const incomeName = (r: string, language: string) => tr(language, `income_${r.replace(/[^A-Za-z]/g, "")}`, r);
export const cName = (c: Country, language: string) => countryName(c.iso2, c.name, language);

/* ---------- sortable country table ---------- */
export function DataTable({ rows, focus, language }: { rows: Country[]; focus?: string; language: string }) {
  const on = (iso3: string) => HIGHLIGHT.has(iso3) || iso3 === focus;
  const n = (v: number | null, d = 0) => (v == null ? "—" : num(v, language, d));
  const columns: Column<Country>[] = [
    { key: "name", label: tr(language, "colCountry", "Country"), header: true, value: (c) => cName(c, language) },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (c) => regionName(c.region, language), filter: true },
    { key: "income", label: tr(language, "colIncome", "Income group"), value: (c) => incomeName(c.incomeGroup, language), filter: true },
    { key: "pop", label: tr(language, "colPop", "Population (M)"), numeric: true, render: (c) => num(c.pop / 1e6, language, 1) },
    { key: "householdKgCap", label: tr(language, "colHh", "Household kg/cap"), numeric: true, render: (c) => n(c.householdKgCap) },
    { key: "foodServiceKgCap", label: tr(language, "colFs", "Food service kg/cap"), numeric: true, render: (c) => n(c.foodServiceKgCap) },
    { key: "retailKgCap", label: tr(language, "colRt", "Retail kg/cap"), numeric: true, render: (c) => n(c.retailKgCap) },
    { key: "totalT", label: tr(language, "colTotal", "Total (kt)"), numeric: true, render: (c) => num(c.totalT / 1e3, language) },
    { key: "confidence", label: tr(language, "colConf", "Confidence"), value: (c) => ["High", "Medium", "Eurostat", "Low", "Very low"].indexOf(c.confidence),
      filter: (c) => confName(c.confidence, language), render: (c) => <><i className="fw-sw" style={{ background: confColor(c.confidence) }} />{confName(c.confidence, language)}</> },
    { key: "pou", label: tr(language, "colPou", "Undernourished %"), numeric: true, render: (c) => (c.pou == null ? "—" : c.pouFloor ? "<2.5" : num(c.pou, language, 1)) },
    { key: "tempC", label: tr(language, "colTemp", "Mean temp °C"), numeric: true, render: (c) => n(c.tempC, 1) },
  ];
  return (
    <div>
      <KitTable rows={rows} columns={columns} rowKey={(c) => c.iso3} language={language} sort={{ key: "totalT" }} highlight={(c) => on(c.iso3)} pin={(c) => on(c.iso3)} />
      <p className="lp-small">{tr(language, "tableNote", "Click a column to sort. Food service and retail for EU countries are Eurostat-reported values. \"<2.5\" is FAO's reporting floor for undernourishment. Mexico and the United States stay visible.")}</p>
    </div>
  );
}

/* ---------- Family mode: three plain-language facts, recomputed for the selected region ---------- */
export function FoodFacts({ list, mealsPerDay, incomeKg, language }: { list: Country[]; mealsPerDay: number; incomeKg: { hi: number; lmi: number }; language: string }) {
  const mex = COUNTRIES.find((c) => c.iso3 === "MEX"), usa = COUNTRIES.find((c) => c.iso3 === "USA");
  const top = [...list].filter(isMeasured).sort((a, b) => b.householdKgCap - a.householdKgCap)[0];
  const kgWeek = (kg: number) => num(kg / 52, language, 1);
  const facts = [
    mex && usa
      ? { title: tr(language, "f1Head", "Mexico vs the United States"), text: tr(language, "f1", "A person in Mexico throws away about {mex} kg of food at home each year ({mexW} kg a week); in the United States, about {usa} kg ({usaW} kg a week). Mexico's figure is measured with medium confidence, the USA's with high.", {
          mex: num(mex.householdKgCap, language), usa: num(usa.householdKgCap, language), mexW: kgWeek(mex.householdKgCap), usaW: kgWeek(usa.householdKgCap) }) }
      : top ? { title: tr(language, "f1bHead", "Most wasted at home"), text: tr(language, "f1b", "Among measured countries here, {name} wastes the most at home: about {kg} kg per person each year, {w} kg a week.", {
          name: cName(top, language), kg: num(top.householdKgCap, language), w: kgWeek(top.householdKgCap) }) } : null,
    { title: tr(language, "f2Head", "Meals in the bin"), text: tr(language, "f2", "Even if only a quarter of household food waste is edible, homes here throw away about {m} million meals every day.", { m: num(mealsPerDay / 1e6, language) }) },
    { title: tr(language, "f3Head", "Not just a rich-country habit"), text: tr(language, "f3", "Homes in high-income countries waste about {hi} kg per person a year; homes in lower-middle-income countries, about {lmi} kg. Wasting food at home happens everywhere.", { hi: num(incomeKg.hi, language), lmi: num(incomeKg.lmi, language) }) },
  ].filter((f): f is { title: string; text: string } => !!f);
  return <StudyFacts facts={facts} language={language} />;
}
