// World country outlines for the kit's CountryMap (src/lib/world.json): Natural Earth admin-0 countries 1:110m (public
// domain), outer rings only, rounded to 0.1°, keyed by ISO 3166-1 alpha-3 (ISO_A3_EH, then ISO_A3, then ADM0_A3, so
// France, Norway and Kosovo keep a code). Countries too small for 1:110m are drawn as points at their capital
// (src/lib/countries.json). Run from daily-data-lab/: node scripts/build-world.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, getJSON, rawDir } from "./lib/data.mjs";

const URL_NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson";
const ne = await getJSON(URL_NE, join(rawDir("world"), "ne_110m_admin_0_countries.geojson"));
const isoOf = (p) => ["ISO_A3_EH", "ISO_A3", "ADM0_A3"].map((k) => p[k]).find((v) => v && /^[A-Z]{3}$/.test(v)) ?? null;
const r1 = (v) => Math.round(v * 10) / 10;
const shapes = {};
for (const f of ne.features) {
  const iso = isoOf(f.properties);
  if (!iso) continue;
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    const ring = poly[0].map(([x, y]) => [r1(x), r1(y)]).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
    if (ring.length >= 4) (shapes[iso] ??= []).push(ring);
  }
}
writeFileSync(join(LAB, "src/lib/world.json"), JSON.stringify({ source: "Natural Earth 1:110m admin-0 countries (public domain)", shapes }) + "\n");
console.log(`✓ src/lib/world.json · ${Object.keys(shapes).length} countries`);
