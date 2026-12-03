// Day 012 · one photo per species from iNaturalist (api.inaturalist.org), openly licensed only: CC0, CC BY or CC BY-SA.
// For each species the taxon's own photos are read in iNaturalist's order and the first one with an accepted licence is
// kept (when none is open, the most-voted research-grade observation with an open photo). The image (medium size,
// ≈ 500 px) is saved to public/data/birds/<id>.jpg → lab/data/birds/<id>.jpg, and its
// author, licence and source page go to src/days/day-012-birds/photos.json for the credit shown under the photo.
// Run from daily-data-lab/: node scripts/day-012/photos.mjs [--force]   (resumable: existing images are kept)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LAB, check, download, getJSON } from "../lib/data.mjs";

const OK = new Set(["cc0", "cc-by", "cc-by-sa"]);
/** Open licence and a JPEG (some uploads are animated GIFs). */
const usable = (p) => OK.has(p.license_code) && /\.jpe?g(\?|$)/i.test(p.url ?? "");
const OUT = join(LAB, "public/data/birds");
const META = join(LAB, "src/days/day-012-birds/photos.json");
mkdirSync(OUT, { recursive: true });
const force = process.argv.includes("--force");
const { species } = JSON.parse(readFileSync(join(LAB, "scripts/day-012/species.json"), "utf8"));
const meta = existsSync(META) && !force ? JSON.parse(readFileSync(META, "utf8")) : { source: "iNaturalist (inaturalist.org)", photos: {} };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const s of species) {
  if (meta.photos[s.id] && existsSync(join(OUT, `${s.id}.jpg`))) continue;
  const found = await getJSON(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(s.sciName)}&rank=species&per_page=10`);
  const taxon = found.results.find((t) => t.name.toLowerCase() === s.sciName.toLowerCase());
  check(taxon, `${s.sciName}: no iNaturalist species with this exact name`);
  await wait(1100); // iNaturalist asks for about one request per second
  const full = (await getJSON(`https://api.inaturalist.org/v1/taxa/${taxon.id}`)).results[0];
  let photo = (full.taxon_photos ?? []).map((tp) => tp.photo).find(usable), obs = null;
  if (!photo) {
    // None of the taxon's featured photos is open: take the most-voted research-grade observation with an open photo.
    await wait(1100);
    const res = (await getJSON(`https://api.inaturalist.org/v1/observations?taxon_id=${taxon.id}&quality_grade=research&photo_license=${[...OK].join(",")}&order_by=votes&per_page=10`)).results;
    for (const o of res) { photo = (o.photos ?? []).find(usable); if (photo) { obs = o.id; break; } }
  }
  check(photo, `${s.sciName}: no CC0 / CC BY / CC BY-SA photo found`);
  await download(photo.medium_url ?? photo.url.replace("/square.", "/medium."), join(OUT, `${s.id}.jpg`), { force: true });
  meta.photos[s.id] = {
    taxonId: taxon.id, photoId: photo.id, license: photo.license_code, attribution: photo.attribution,
    page: `https://www.inaturalist.org/photos/${photo.id}`, observation: obs,
  };
  console.log(`✓ ${s.id} · ${photo.license_code} · ${photo.attribution}`);
  writeFileSync(META, JSON.stringify(meta, null, 1) + "\n");
  await wait(1100);
}
meta.capturedAt = new Date().toISOString().slice(0, 10);
writeFileSync(META, JSON.stringify(meta, null, 1) + "\n");
console.log(`done · ${Object.keys(meta.photos).length} of ${species.length} species have a photo`);
