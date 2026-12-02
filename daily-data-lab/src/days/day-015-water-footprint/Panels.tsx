// Day 015 panels: the sortable country table. Charts and KPI cards are reused from Days 005–006.
import { useMemo, useState } from "react";
import type { Country } from "./data";
import { tr, num, pc } from "./text";

export { KpiCard } from "../day-005-endangered-languages/Panels";

type Key = "name" | "region" | "total" | "green" | "blue" | "grey" | "externalPct" | "waterStress";
export function CountryTable({ list, regionLabel, language }: { list: Country[]; regionLabel: (r: string | null) => string; language: string }) {
  const [key, setKey] = useState<Key>("total");
  const [asc, setAsc] = useState(false);
  const [all, setAll] = useState(false);
  const rows = useMemo(() => [...list].sort((a, b) => {
    const x = key === "region" ? regionLabel(a.region) : a[key], y = key === "region" ? regionLabel(b.region) : b[key];
    let c: number;
    if (x == null || y == null) c = x == null && y == null ? 0 : x == null ? (asc ? 1 : -1) : (asc ? -1 : 1); // missing values last
    else c = typeof x === "string" ? x.localeCompare(String(y), language) : x - (y as number);
    return (asc ? c : -c) || a.name.localeCompare(b.name, language);
  }), [list, key, asc, language, regionLabel]);
  const shown = all ? rows : rows.slice(0, 40);
  const head = (k: Key, label: string, isNum = false) => (
    <th scope="col" className={isNum ? "num" : undefined} aria-sort={key === k ? (asc ? "ascending" : "descending") : "none"}>
      <button type="button" className="ws-sort" onClick={() => { if (key === k) setAsc(!asc); else { setKey(k); setAsc(k === "name" || k === "region"); } }}>
        {label}{key === k ? (asc ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );
  return (
    <div>
      <div className="lp-table-wrap">
        <table className="lp-table ws-table">
          <thead><tr>
            {head("name", tr(language, "colCountry", "Country"))}
            {head("region", tr(language, "colRegion", "Region"))}
            {head("total", tr(language, "colTotal", "Total (m³/person/yr)"), true)}
            {head("green", tr(language, "colGreen", "Green"), true)}
            {head("blue", tr(language, "colBlue", "Blue"), true)}
            {head("grey", tr(language, "colGrey", "Grey"), true)}
            {head("externalPct", tr(language, "colExternal", "From abroad"), true)}
            {head("waterStress", tr(language, "colStress", "Water stress (World Bank)"), true)}
          </tr></thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.iso} className={c.iso === "MEX" || c.iso === "USA" ? "ws-row--on" : undefined}>
                <td>{c.name} <span className="mono ws-faint">{c.iso}</span></td>
                <td>{regionLabel(c.region)}</td>
                <td className="num">{num(c.total, language)}</td>
                <td className="num">{num(c.green, language)}</td>
                <td className="num">{num(c.blue, language)}</td>
                <td className="num">{num(c.grey, language)}</td>
                <td className="num">{pc(c.externalPct, language)}</td>
                <td className="num">{c.waterStress == null ? "—" : `${pc(c.waterStress, language, 1)} (${c.waterStressYear})`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 40 && (
        <p><button type="button" className="ws-more" onClick={() => setAll(!all)}>
          {all ? tr(language, "showFewer", "Show the first 40") : tr(language, "showAll", "Show all {n}", { n: rows.length })}
        </button></p>
      )}
    </div>
  );
}
