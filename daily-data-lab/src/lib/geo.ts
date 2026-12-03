// Geography helpers shared by maps and data modules. Coordinates are [lon, lat] in degrees unless named.
export type LonLat = [number, number];
const RAD = Math.PI / 180;

/** Great-circle distance in km (haversine, mean Earth radius 6,371 km). */
export function kmBetween(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
/** Equal Earth projection (Šavrič, Patterson & Jenny 2018), equal-area; R = 150 units as in Day 003. */
export function equalEarth(lon: number, lat: number, R = 150): [number, number] {
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  const l = lon * RAD, t = Math.asin(M * Math.sin(lat * RAD)), t2 = t * t, t6 = t2 * t2 * t2;
  const x = (l * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
  return [x * R, -t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)) * R];
}
/** Unwrap a ring that crosses the antimeridian so consecutive points never jump more than 180°. */
export function unwrapRing(ring: LonLat[]): LonLat[] {
  const out: LonLat[] = [];
  let off = 0;
  ring.forEach(([lon, lat], i) => {
    if (i) { const d = lon + off - out[i - 1][0]; if (d > 180) off -= 360; else if (d < -180) off += 360; }
    out.push([lon + off, lat]);
  });
  return out;
}
/** [west, south, east, north] of rings. */
export function bboxOf(rings: LonLat[][]): [number, number, number, number] {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const r of rings) for (const [lon, lat] of r) { w = Math.min(w, lon); e = Math.max(e, lon); s = Math.min(s, lat); n = Math.max(n, lat); }
  return [w, s, e, n];
}
/** Even–odd point-in-polygon test over all rings (holes included). */
export function inPolygon(rings: LonLat[][], lon: number, lat: number): boolean {
  let c = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
    }
  }
  return c;
}
/** Circle of `km` around a point as a lon/lat ring (for a radius on a map). */
export function kmCircle(c: { lat: number; lon: number }, km: number, steps = 72): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    out.push([c.lon + (km / (111.32 * Math.cos(c.lat * RAD))) * Math.cos(a), c.lat + (km / 111.32) * Math.sin(a)]);
  }
  return out;
}
/** Flat [lon·10, lat·10, …] arrays (compact JSON) → [lon, lat] pairs. */
export function pairsFromFlat(flat: number[], scale = 10): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i] / scale, flat[i + 1] / scale]);
  return out;
}
/** Places used for the Mexico / United States / Sonora–Arizona angle. */
export const PLACES = {
  hermosillo: { lat: 29.07, lon: -110.96 }, phoenix: { lat: 33.45, lon: -112.07 }, tucson: { lat: 32.22, lon: -110.97 },
  mexicali: { lat: 32.62, lon: -115.45 }, nogales: { lat: 31.31, lon: -110.94 }, mexicoCity: { lat: 19.43, lon: -99.13 },
} as const;
