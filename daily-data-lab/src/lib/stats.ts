// Statistics used across Daily Data Lab days, gathered from Days 002–014 and tested in scripts/test-lib.mjs.
// Pure functions, no dependencies. Missing values (null, undefined, NaN, ±Infinity) are skipped unless noted.

export type Maybe = number | null | undefined;
/** Finite numbers only. */
export const finite = (xs: Maybe[]): number[] => xs.filter((x): x is number => typeof x === "number" && Number.isFinite(x));

export const sum = (xs: Maybe[]): number => finite(xs).reduce((a, b) => a + b, 0);
export function mean(xs: Maybe[]): number {
  const v = finite(xs);
  return v.length ? sum(v) / v.length : NaN;
}
/** Linear-interpolated quantile (q in 0–1) of unsorted values; NaN when empty. */
export function quantile(xs: Maybe[], q: number): number {
  const s = finite(xs).sort((a, b) => a - b);
  if (!s.length) return NaN;
  const pos = (s.length - 1) * Math.min(1, Math.max(0, q)), lo = Math.floor(pos), hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}
export const median = (xs: Maybe[]): number => quantile(xs, 0.5);
/** n, missing, min, quartiles, max, mean. */
export function summary(xs: Maybe[]) {
  const v = finite(xs).sort((a, b) => a - b);
  return { n: v.length, missing: xs.length - v.length, min: v[0] ?? NaN, q1: quantile(v, 0.25), med: quantile(v, 0.5), q3: quantile(v, 0.75), max: v[v.length - 1] ?? NaN, mean: mean(v) };
}
/** Value-weighted mean, e.g. population-weighted. Pairs with a missing value or weight are skipped. */
export function weightedMean(xs: Maybe[], ws: Maybe[]): number {
  let s = 0, w = 0;
  xs.forEach((x, i) => { const wi = ws[i]; if (x != null && wi != null && Number.isFinite(x) && Number.isFinite(wi)) { s += x * wi; w += wi; } });
  return w ? s / w : NaN;
}
/** Share in percent (0–100); null when the base is 0 or missing. */
export const share = (part: Maybe, whole: Maybe): number | null => (part != null && whole ? (100 * part) / whole : null);

/* ---------- uncertainty ---------- */
/** Wilson score interval for k successes out of n (proportions 0–1). */
export function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 0];
  const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - h) / d), Math.min(1, (c + h) / d)];
}
/** Approximate 95% interval for a Poisson count k (Wilson–Hilferty), e.g. records per region. */
export function poissonCI(k: number): [number, number] {
  const z = 1.96, k1 = k + 1;
  const lo = k === 0 ? 0 : k * (1 - 1 / (9 * k) - z / (3 * Math.sqrt(k))) ** 3;
  return [lo, k1 * (1 - 1 / (9 * k1) + z / (3 * Math.sqrt(k1))) ** 3];
}
/** Rate per `per` with a 95% Poisson interval: records per 100,000 observations, say. */
export function rateCI(k: number, exposure: number, per = 1e5): { v: number; lo: number; hi: number } {
  if (!exposure) return { v: NaN, lo: NaN, hi: NaN };
  const [lo, hi] = poissonCI(k);
  return { v: (k / exposure) * per, lo: (lo / exposure) * per, hi: (hi / exposure) * per };
}

/* ---------- association and trend ---------- */
/** Pairs where both values are finite. */
function pairs(xs: Maybe[], ys: Maybe[]): [number[], number[]] {
  const a: number[] = [], b: number[] = [];
  xs.forEach((x, i) => { const y = ys[i]; if (x != null && y != null && Number.isFinite(x) && Number.isFinite(y)) { a.push(x); b.push(y); } });
  return [a, b];
}
/** Pearson r with a 95% Fisher-z interval; NaN below 4 pairs. */
export function pearson(xs: Maybe[], ys: Maybe[]): { r: number; lo: number; hi: number; n: number } {
  const [x, y] = pairs(xs, ys), n = x.length;
  if (n < 4) return { r: NaN, lo: NaN, hi: NaN, n };
  const mx = mean(x), my = mean(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = x[i] - mx, dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  const r = sxy / Math.sqrt(sxx * syy), z = Math.atanh(Math.max(-0.999999, Math.min(0.999999, r))), se = 1 / Math.sqrt(n - 3);
  return { r, lo: Math.tanh(z - 1.96 * se), hi: Math.tanh(z + 1.96 * se), n };
}
/** Average ranks (1-based), ties share their mean rank. */
export function ranks(xs: number[]): number[] {
  const idx = xs.map((v, i) => [v, i] as const).sort((p, q) => p[0] - q[0]), r = new Array<number>(xs.length);
  for (let i = 0; i < idx.length;) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
/** Spearman rank correlation (Pearson on average ranks); NaN below 3 pairs. */
export function spearman(xs: Maybe[], ys: Maybe[]): number {
  const [x, y] = pairs(xs, ys);
  if (x.length < 3) return NaN;
  const rx = ranks(x), ry = ranks(y), mx = mean(rx), my = mean(ry);
  let c = 0, vx = 0, vy = 0;
  for (let i = 0; i < rx.length; i++) { c += (rx[i] - mx) * (ry[i] - my); vx += (rx[i] - mx) ** 2; vy += (ry[i] - my) ** 2; }
  return c / Math.sqrt(vx * vy);
}
/** Ordinary least squares y = a + b·x, with R². */
export function ols(xs: Maybe[], ys: Maybe[]): { a: number; b: number; r2: number; n: number } {
  const [x, y] = pairs(xs, ys), n = x.length;
  if (n < 2) return { a: NaN, b: NaN, r2: NaN, n };
  const mx = mean(x), my = mean(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  const b = sxx ? sxy / sxx : NaN;
  return { a: my - b * mx, b, r2: sxx && syy ? (sxy * sxy) / (sxx * syy) : NaN, n };
}
/** Theil–Sen trend: median of pairwise slopes, intercept = median of y − slope·x. Robust to outliers.
 *  Drafted by the local model (small profile) from a written spec; tested in scripts/test-lib.mjs. */
export function theilSen(xs: Maybe[], ys: Maybe[]): { slope: number; intercept: number; n: number } {
  const [x, y] = pairs(xs, ys), n = x.length;
  if (n < 2) return { slope: NaN, intercept: NaN, n };
  const slopes: number[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (x[j] !== x[i]) slopes.push((y[j] - y[i]) / (x[j] - x[i]));
  if (!slopes.length) return { slope: NaN, intercept: NaN, n };
  const slope = median(slopes);
  return { slope, intercept: median(y.map((v, k) => v - slope * x[k])), n };
}

/* ---------- classes and bins ---------- */
/** Counts per bin; bin i is [edges[i], edges[i+1]), the last bin is open-ended. Values below edges[0] are skipped. */
export function binCounts(values: Maybe[], edges: number[]): number[] {
  const out = new Array<number>(edges.length).fill(0);
  for (const v of finite(values)) {
    if (!edges.length || v < edges[0]) continue;
    let i = edges.length - 1;
    while (i > 0 && v < edges[i]) i--;
    out[i]++;
  }
  return out;
}
/** Quantile class breaks (k classes → k−1 breaks), e.g. quintiles for a choropleth. */
export function quantileBreaks(values: Maybe[], k = 5): number[] {
  return Array.from({ length: k - 1 }, (_, i) => quantile(values, (i + 1) / k));
}
/** Class index of a value given ascending breaks (0 … breaks.length). */
export const classOf = (v: number, breaks: number[]): number => breaks.filter((b) => v > b).length;
/** Top n by a value, ties broken by a label; missing values last. */
export function topN<T>(rows: T[], n: number, value: (r: T) => Maybe, label: (r: T) => string = () => ""): T[] {
  return [...rows].sort((a, b) => {
    const x = value(a), y = value(b);
    if (x == null || y == null) return x == null && y == null ? 0 : x == null ? 1 : -1;
    return y - x || label(a).localeCompare(label(b));
  }).slice(0, n);
}
/** Group rows by a key. */
export function groupBy<T, K extends string | number>(rows: T[], key: (r: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const r of rows) { const k = key(r); const list = m.get(k); if (list) list.push(r); else m.set(k, [r]); }
  return m;
}
