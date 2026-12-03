// Geography helpers for build scripts (plain JS, Node): which country a coordinate falls in, using the same Natural Earth
// 1:110m outlines as the kit's CountryMap (src/lib/world.json, public domain). Points just off a simplified coastline
// go to the country with the nearest outline vertex within maxKm. First drafted by the local model (Day 016), reviewed and fixed.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WORLD = join(dirname(fileURLToPath(import.meta.url)), "../../src/lib/world.json");

/** Even–odd ray casting for one ring of [lon, lat] pairs. */
export function inRing(ring, lon, lat) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Great-circle distance in km (haversine). */
export function kmBetween(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Returns (lon, lat) => ISO3 of the country containing the point (or the nearest within maxKm), else null. */
export function countryLocator(maxKm = 250) {
  const { shapes } = JSON.parse(readFileSync(WORLD, "utf8"));
  const list = Object.entries(shapes).map(([iso3, rings]) => {
    let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
    for (const ring of rings) for (const [lon, lat] of ring) { w = Math.min(w, lon); e = Math.max(e, lon); s = Math.min(s, lat); n = Math.max(n, lat); }
    return { iso3, rings, w, s, e, n };
  });
  return (lon, lat) => {
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
    for (const c of list) if (lon >= c.w && lon <= c.e && lat >= c.s && lat <= c.n && c.rings.some((ring) => inRing(ring, lon, lat))) return c.iso3;
    let best = null, bestKm = maxKm;
    for (const c of list) {
      if (lat < c.s - 5 || lat > c.n + 5) continue;
      for (const ring of c.rings) for (const [vLon, vLat] of ring) {
        const d = kmBetween(lat, lon, vLat, vLon);
        if (d <= bestKm) { bestKm = d; best = c.iso3; }
      }
    }
    return best;
  };
}
