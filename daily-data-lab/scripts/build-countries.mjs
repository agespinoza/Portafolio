// Country list for the "Your country" picker (src/lib/countries.json): World Bank economies (CC BY 4.0) with ISO codes,
// region and capital coordinates. Names are not stored: the page shows them with Intl.DisplayNames in the visitor's
// language. Run from daily-data-lab/: node scripts/build-countries.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, worldBank } from "./lib/data.mjs";

const list = [...(await worldBank.countries())]
  .filter(([iso3, c]) => /^[A-Z]{3}$/.test(iso3) && /^[A-Z]{2}$/.test(c.iso2))
  .map(([iso3, c]) => ({ iso3, iso2: c.iso2, name: c.name, region: c.region.trim(), lat: c.lat, lon: c.lon }))
  .sort((a, b) => a.iso3.localeCompare(b.iso3));
writeFileSync(join(LAB, "src/lib/countries.json"), JSON.stringify(list) + "\n");
console.log(`✓ src/lib/countries.json · ${list.length} countries and territories`);
