// Scales and ticks for hand-built SVG charts.

/** Linear scale from a domain to a range, with its inverse. */
export function linear(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain, [r0, r1] = range, k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  const f = (v: number) => r0 + (v - d0) * k;
  f.invert = (p: number) => (k ? d0 + (p - r0) / k : d0);
  return f;
}
/** Log10 scale (values ≤ 0 are clamped to the domain start). */
export function log(domain: [number, number], range: [number, number]) {
  const l = linear([Math.log10(domain[0]), Math.log10(domain[1])], range);
  return (v: number) => l(Math.log10(Math.max(v, domain[0])));
}
/** About n "nice" ticks (steps of 1, 2, 2.5 or 5 × 10^k) covering [a, b]. */
export function ticks(a: number, b: number, n = 5): number[] {
  if (!(b > a)) return [a];
  const span = b - a, mag = 10 ** Math.floor(Math.log10(span / n || 1));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) ?? mag * 10;
  const out: number[] = [];
  for (let i = Math.ceil(a / step - 1e-9); i * step <= b + 1e-9 * step; i++) { const v = +(i * step).toPrecision(12); out.push(v === 0 ? 0 : v); }
  return out;
}
/** Domain end rounded up to the next nice tick (for axes that start at 0). */
export const niceMax = (v: number, n = 5): number => { const t = ticks(0, v, n); return t[t.length - 1] < v ? t[t.length - 1] + (t[1] - t[0]) : t[t.length - 1]; };
/** Powers of ten between a and b, for log axes. */
export function logTicks(a: number, b: number): number[] {
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++) { const v = 10 ** e; if (v >= a && v <= b) out.push(v); }
  return out;
}
/** Pick a colour from an ordered list by class index (clamped). */
export const pick = <T,>(list: T[], i: number): T => list[Math.max(0, Math.min(list.length - 1, i))];
