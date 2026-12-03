// Day 015 panels: the country table (shared kit DataTable). Charts and KPI cards are reused from Days 005–006.
import { useMemo } from "react";
import { type Column, DataTable, filterFrom, highlightSet } from "../kit";

export const HOME_HL = highlightSet(["MEX", "USA"]);
import type { Country } from "./data";
import { tr, num, pc } from "./text";

export { KpiCard } from "../day-005-endangered-languages/Panels";

/** The country table on the shared kit: sort any column, search by name or ISO code, filter by region, pages of 25. */
export function CountryTable({ list, regionLabel, language }: { list: Country[]; regionLabel: (r: string | null) => string; language: string }) {
  const columns = useMemo<Column<Country>[]>(() => [
    { key: "name", label: tr(language, "colCountry", "Country"), render: (c) => <>{c.name} <span className="mono ws-faint">{c.iso}</span></> },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (c) => regionLabel(c.region) },
    { key: "total", label: tr(language, "colTotal", "Total (m³/person/yr)"), numeric: true, render: (c) => num(c.total, language) },
    { key: "green", label: tr(language, "colGreen", "Green"), numeric: true, render: (c) => num(c.green, language) },
    { key: "blue", label: tr(language, "colBlue", "Blue"), numeric: true, render: (c) => num(c.blue, language) },
    { key: "grey", label: tr(language, "colGrey", "Grey"), numeric: true, render: (c) => num(c.grey, language) },
    { key: "externalPct", label: tr(language, "colExternal", "From abroad"), numeric: true, render: (c) => pc(c.externalPct, language) },
    { key: "waterStress", label: tr(language, "colStress", "Water stress (World Bank)"), numeric: true,
      render: (c) => (c.waterStress == null ? "—" : `${pc(c.waterStress, language, 1)} (${c.waterStressYear})`) },
  ], [language, regionLabel]);
  const filters = useMemo(() => [filterFrom(list, "region", tr(language, "colRegion", "Region"), (c) => c.region, (r) => regionLabel(r), language)], [list, language, regionLabel]);
  return (
    <DataTable rows={list} columns={columns} rowKey={(c) => c.iso} language={language} sort={{ key: "total" }}
      search={(c) => `${c.name} ${c.iso}`} filters={filters} highlight={(c) => HOME_HL.has(c.iso)} pin={(c) => HOME_HL.has(c.iso)} />
  );
}
