import { type BlueZone, type Country, COUNTRIES, HIGHLIGHT, SMALL_POP, YEAR } from "./data";
import { tr, num, yrs, usd, countryName } from "./text";
import { type Column, DataTable as KitTable } from "../kit";

export { KpiCard } from "../day-005-endangered-languages/Panels";

export const cName = (c: Country, language: string) => countryName(c.iso2, c.name, language);
const REGION_EN: Record<string, string> = {
  "East Asia & Pacific": "East Asia & Pacific", "Europe & Central Asia": "Europe & Central Asia", "Latin America & Caribbean": "Latin America & Caribbean",
  "Middle East, North Africa, Afghanistan & Pakistan": "Middle East, North Africa, Afghanistan & Pakistan", "North America": "North America",
  "South Asia": "South Asia", "Sub-Saharan Africa": "Sub-Saharan Africa", "Not classified": "Territories not classified by the World Bank",
};
export const regionKey = (r: string) => `reg_${r.replace(/[^A-Za-z]/g, "")}`;
export const regionName = (r: string, language: string) => tr(language, regionKey(r), REGION_EN[r] ?? r);

/* ---------- sortable country table ---------- */
export function DataTable({ rows, focus, language }: { rows: Country[]; focus?: string; language: string }) {
  const on = (iso3: string) => HIGHLIGHT.has(iso3) || iso3 === focus;
  const columns: Column<Country>[] = [
    { key: "name", label: tr(language, "colCountry", "Country or area"), header: true, value: (c) => cName(c, language) },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (c) => regionName(c.region, language), filter: true },
    { key: "e0", label: tr(language, "colE0", "Life expectancy"), numeric: true, render: (c) => yrs(c.e0, language) },
    { key: "e0Female", label: tr(language, "colE0F", "Women"), numeric: true, render: (c) => yrs(c.e0Female, language) },
    { key: "e0Male", label: tr(language, "colE0M", "Men"), numeric: true, render: (c) => yrs(c.e0Male, language) },
    { key: "hale", label: tr(language, "colHale", "HALE (95% UI)"), numeric: true,
      render: (c) => (c.hale == null ? "—" : `${yrs(c.hale, language)} (${yrs(c.haleLo, language)}–${yrs(c.haleHi, language)})`) },
    { key: "gap", label: tr(language, "colGap", "Years in less than full health"), numeric: true, render: (c) => yrs(c.gap, language) },
    { key: "centenariansPer100k", label: tr(language, "colCent", "100+ per 100k"), numeric: true,
      render: (c) => <span className={c.pop < SMALL_POP ? "lg-faded" : undefined}>{c.centenariansPer100k == null ? "—" : num(c.centenariansPer100k, language, 1)}</span> },
    { key: "gdpPc", label: tr(language, "colGdp", "GDP per person (PPP)"), numeric: true, render: (c) => (c.gdpPc == null ? "—" : usd(c.gdpPc, language)) },
    { key: "healthExpPct", label: tr(language, "colHexp", "Health spending, % GDP"), numeric: true, render: (c) => (c.healthExpPct == null ? "—" : num(c.healthExpPct, language, 1)) },
  ];
  return (
    <div>
      <KitTable rows={rows} columns={columns} rowKey={(c) => c.iso3} language={language} sort={{ key: "hale" }} highlight={(c) => on(c.iso3)} pin={(c) => on(c.iso3)} />
      <p className="lp-small">{tr(language, "tableNote", "Click a column to sort. Life expectancy by sex is UN WPP 2024 ({y}); HALE, its interval and the years in less than full health are WHO ({y}), which models only its {n} member states with enough data, so territories show “—”. Grey centenarian rates belong to places with fewer than one million people. Highlighted: Japan, Italy, Costa Rica and Greece (blue-zone countries), Mexico, the United States and the country you pick.", { y: YEAR, n: COUNTRIES.filter((c) => c.hale != null).length })}</p>
    </div>
  );
}

/* ---------- blue zones: the literature table and the debate ---------- */
const CITE: Record<string, string> = {
  "10.1553/populationyearbook2013s87": "Poulain, Herm & Pes 2013",
  "10.1196/annals.1396.037": "Willcox et al. 2007",
  "10.1016/j.exger.2004.06.016": "Poulain et al. 2004",
  "10.1553/populationyearbook2013s109": "Rosero-Bixby, Dow & Rehkopf 2013",
  "10.1353/dem.0.0011": "Rosero-Bixby 2008",
  "10.4061/2011/679187": "Panagiotakos et al. 2011",
  "10.1001/archinte.161.13.1645": "Fraser & Shavlik 2001",
};

function metric(z: BlueZone, language: string): string {
  const e = z.extra as Record<string, number>;
  const f = (v: number, d = 1) => num(v, language, d);
  switch (z.extra.kind) {
    case "cr": return tr(language, "bzCr", "Centenarian rate, 1900 birth cohort (aged 100 in 2000 per 10,000 aged 60 in 1960): women {f} vs {fRef} in all of Japan; men {m} vs {mRef}.", { f: f(e.f), fRef: f(e.fRef), m: f(e.m), mRef: f(e.mRef) });
    case "eli": return tr(language, "bzEli", "Extreme Longevity Index, born 1880–1900 (centenarians per 100,000 births): men {m} vs {mRef}, women {f} vs {fRef} in the rest of Sardinia.", { m: f(e.m, 0), mRef: f(e.mRef, 0), f: f(e.f, 0), fRef: f(e.fRef, 0) });
    case "drr": return tr(language, "bzDrr", "Male death-rate ratio vs the rest of Costa Rica, 1990–2011: {m} (95% CI {lo}–{hi}); a Nicoyan man of 60 can expect {e} more years than a Japanese man. No advantage for women.", { m: f(e.m, 2), lo: f(e.lo, 2), hi: f(e.hi, 2), e: f(e.e60VsJapan) });
    case "none": return tr(language, "bzNone", "No birth registers, so the Sardinian index cannot be computed: the weakest data of the four. Emigration of old people to Athens biases the survival figures down.");
    default: return tr(language, "bzCohort", "Extra life expectancy at age 30 for 34,192 California Adventists followed 1976–1988: men {m} years (95% CI {mLo}–{mHi}), women {f} ({fLo}–{fHi}), vs other white Californians.", { m: f(e.m, 2), mLo: f(e.mLo, 2), mHi: f(e.mHi, 2), f: f(e.f, 2), fLo: f(e.fLo, 2), fHi: f(e.fHi, 2) });
  }
}

export function BlueZonesTable({ zones, language }: { zones: BlueZone[]; language: string }) {
  const sv = (v: number, ref: number, sig: string) => `${num(v, language, 1)}% · ${num(ref, language, 1)}%${sig ? ` ${sig}` : ""}`;
  const byIso = new Map(COUNTRIES.map((c) => [c.iso3, c]));
  const status = (z: BlueZone) => (z.demographic ? tr(language, "bzDemo", "Demographic: ages checked") : tr(language, "bzNonDemo", "Non-demographic: a religious cohort"));
  const columns: Column<BlueZone>[] = [
    { key: "zone", label: tr(language, "bzColZone", "Area"), header: true, value: (z) => tr(language, `bz_${z.id}`, z.name),
      text: (z) => `${cName(byIso.get(z.iso3)!, language)} ${z.town}`,
      render: (z) => <>{tr(language, `bz_${z.id}`, z.name)}<br /><small className="muted">{cName(byIso.get(z.iso3)!, language)} · {tr(language, "bzVs", "vs {c}", { c: tr(language, `bzRef_${z.id}`, z.comparison) })}</small></> },
    { key: "town", label: tr(language, "bzColTown", "Reference town (lat, lon)"), value: (z) => z.town,
      render: (z) => <>{z.town}<br /><small className="muted mono">{num(z.lat, language, 2)}, {num(z.lon, language, 2)}</small></> },
    { key: "men", label: tr(language, "bzColMen", "Men: survival 60s → 90s, zone · comparison"), numeric: true, value: (z) => z.survival?.m ?? null,
      render: (z) => (z.survival ? sv(z.survival.m, z.survival.mRef, z.survival.sigM) : "—") },
    { key: "women", label: tr(language, "bzColWomen", "Women: survival 60s → 90s"), numeric: true, value: (z) => z.survival?.f ?? null,
      render: (z) => (z.survival ? sv(z.survival.f, z.survival.fRef, z.survival.sigF) : "—") },
    { key: "metric", label: tr(language, "bzColMetric", "Key measure in the source"), value: (z) => metric(z, language) },
    { key: "status", label: tr(language, "bzColStatus", "Status"), value: status, filter: true,
      render: (z) => <span className={`lp-tag ${z.demographic ? "lp-tag--lit" : "lp-tag--hyp"}`}>{status(z)}</span> },
    { key: "source", label: tr(language, "bzColSource", "Source"), value: (z) => z.refs.map((d) => CITE[d] ?? d).join("; "),
      render: (z) => z.refs.map((d, i) => <span key={d}>{i ? "; " : ""}<a href={`https://doi.org/${d}`} target="_blank" rel="noopener">{CITE[d] ?? d}</a></span>) },
  ];
  return <KitTable rows={zones} columns={columns} rowKey={(z) => z.id} language={language} sort={null} pageSize={10} highlight={(z) => !z.demographic} className="lg-bz" />;
}
