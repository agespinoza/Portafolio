import { type Country, HIGHLIGHT, backupShare } from "./data";
import { tr, num, pct, countryName } from "./text";
import { type Column, DataTable as KitTable } from "../kit";

export { KpiCard } from "../day-005-endangered-languages/Panels";

export const cName = (c: Country, language: string) => countryName(c.iso2, c.name, language);
export const continentName = (k: string, language: string) => tr(language, `cont_${k.replace(/\s/g, "")}`, k === "International" ? "International centres" : k);

/* ---------- sortable country table: WIEWS holdings next to Svalbard backups ---------- */
export function DataTable({ rows, focus, language }: { rows: Country[]; focus?: string; language: string }) {
  const on = (iso3: string) => HIGHLIGHT.has(iso3) || iso3 === focus;
  const n = (v: number | null) => (v == null ? "—" : num(v, language));
  const columns: Column<Country>[] = [
    { key: "name", label: tr(language, "colCountry", "Country"), header: true, value: (c) => cName(c, language) },
    { key: "continent", label: tr(language, "colContinent", "Continent"), value: (c) => continentName(c.continent, language), filter: true },
    { key: "accessions", label: tr(language, "colAcc", "WIEWS accessions"), numeric: true, render: (c) => n(c.accessions) },
    { key: "genebanks", label: tr(language, "colBanks", "Genebanks"), numeric: true, render: (c) => n(c.genebanks) },
    { key: "genera", label: tr(language, "colGenera", "Genera"), numeric: true, render: (c) => n(c.genera) },
    { key: "species", label: tr(language, "colSpecies", "Species"), numeric: true, render: (c) => n(c.species) },
    { key: "svalbardSamples", label: tr(language, "colSv", "In Svalbard"), numeric: true },
    { key: "svalbardDepositors", label: tr(language, "colSvDep", "Depositors"), numeric: true },
    { key: "share", label: tr(language, "colShare", "Svalbard ÷ WIEWS"), numeric: true, value: (c) => backupShare(c),
      render: (c) => { const s = backupShare(c); return s == null ? "—" : s > 1 ? `>${pct(1, language)}` : pct(s, language, s < 0.1 && s > 0 ? 1 : 0); } },
    { key: "firstDeposit", label: tr(language, "colFirst", "First deposit"), numeric: true, render: (c) => c.firstDeposit ?? "—" },
  ];
  return (
    <div>
      <KitTable rows={rows} columns={columns} rowKey={(c) => c.iso3} language={language} sort={{ key: "accessions" }} highlight={(c) => on(c.iso3)} pin={(c) => on(c.iso3)} />
      <p className="lp-small">{tr(language, "tableNote", "Click a column to sort. “—” means the country did not report to FAO WIEWS for 2024. Svalbard counts only national depositors; international centres such as CIMMYT (Mexico) are listed apart. “>100%” means Svalbard holds more samples than WIEWS lists for the country: the two systems count differently. Mexico and the United States stay visible.")}</p>
    </div>
  );
}
