// Tests for src/lib (statistics, formatting, geography, scales) and scripts/lib. Run: npm test (also part of npm run build).
// The TypeScript library is bundled with esbuild into a temporary file, then checked with node:test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const LAB = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = mkdtempSync(join(tmpdir(), "lab-lib-"));
const out = join(tmp, "lib.mjs");
await build({ entryPoints: [join(LAB, "src/lib/index.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
const L = await import(pathToFileURL(out).href);
const P = await import(pathToFileURL(join(LAB, "scripts/lib/preview.mjs")).href);
const D = await import(pathToFileURL(join(LAB, "scripts/lib/data.mjs")).href);
rmSync(tmp, { recursive: true, force: true });
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test("sum, mean, median and quantile skip missing values", () => {
  assert.equal(L.sum([1, 2, null, 3, NaN]), 6);
  assert.equal(L.mean([1, 2, 3, undefined]), 2);
  assert.equal(L.median([5, 1, 3]), 3);
  assert.equal(L.median([4, 1, 3, 2]), 2.5);
  assert.ok(Number.isNaN(L.median([])));
  near(L.quantile([1, 2, 3, 4, 5], 0.25), 2);
  const s = L.summary([3, null, 1, 2]);
  assert.deepEqual([s.n, s.missing, s.min, s.med, s.max], [3, 1, 1, 2, 3]);
  near(L.weightedMean([10, 20], [1, 3]), 17.5);
  assert.equal(L.share(1, 4), 25);
  assert.equal(L.share(1, 0), null);
});

test("Wilson and Poisson intervals", () => {
  const [lo, hi] = L.wilson(5, 10);
  near(lo, 0.2366, 1e-4); near(hi, 0.7634, 1e-4);
  assert.deepEqual(L.wilson(0, 0), [0, 0]);
  const [plo, phi] = L.poissonCI(10);
  near(plo, 4.795, 2e-2); near(phi, 18.39, 5e-2); // exact 95%: 4.795–18.390
  assert.equal(L.poissonCI(0)[0], 0);
  const r = L.rateCI(10, 1e5);
  near(r.v, 10);
});

test("correlation and trends", () => {
  const x = [1, 2, 3, 4, 5], y = [2, 4, 6, 8, 10];
  near(L.pearson(x, y).r, 1);
  near(L.spearman(x, [1, 4, 9, 16, 25]), 1);
  near(L.spearman(x, [5, 4, 3, 2, 1]), -1);
  assert.deepEqual(L.ranks([10, 20, 20, 30]), [1, 2.5, 2.5, 4]);
  const f = L.ols(x, y);
  near(f.b, 2); near(f.a, 0); near(f.r2, 1);
  // Theil–Sen ignores one wild outlier that drags OLS.
  const ts = L.theilSen([1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 60]);
  near(ts.slope, 1); near(ts.intercept, 0);
  assert.ok(Number.isNaN(L.theilSen([1, 1], [2, 3]).slope));
  assert.equal(L.theilSen([1, 2, null], [1, 2, 3]).n, 2);
});

test("bins, classes, top n and groups", () => {
  assert.deepEqual(L.binCounts([0, 1, 4, 9, 10, 99, -1], [0, 5, 10]), [3, 1, 2]);
  assert.deepEqual(L.quantileBreaks([1, 2, 3, 4, 5], 2), [3]);
  assert.equal(L.classOf(7, [2, 5, 10]), 2);
  assert.deepEqual(L.topN([{ v: 1, n: "a" }, { v: null, n: "b" }, { v: 3, n: "c" }], 2, (r) => r.v, (r) => r.n).map((r) => r.n), ["c", "a"]);
  assert.deepEqual([...L.groupBy([1, 2, 3, 4], (v) => v % 2).keys()], [1, 0]);
});

test("formatting follows the language and never prints NaN", () => {
  assert.equal(L.num(1427688.4, "es"), "1,427,688");
  assert.equal(L.num(10.5, "es", 1), "10.5"); // es-MX: decimal point
  assert.equal(L.num(10.5, "fr", 1).replace(/\s/g, " "), "10,5");
  assert.equal(L.num(null, "en"), "—");
  assert.equal(L.pc(12.34, "en", 1), "12.3%");
  assert.equal(L.frac(0.25, "en"), "25%");
  assert.equal(L.signed(-0.42, "en", 1), "−0.4");
  assert.equal(L.signed(0, "en"), "±0.0");
  assert.equal(L.usd(2.5e9, "en"), "US$2.5 billion");
  assert.equal(L.tonnes(5629, "en"), "5,629 t");
  assert.equal(L.range(1, 3, "en"), "1–3");
  assert.equal(L.year(-3200, "en"), "3200 BCE");
  assert.equal(L.year(-3200, "ja"), "紀元前3200年");
  assert.equal(L.fmtDate("2026-12-02", "en"), "Dec 2, 2026");
  assert.equal(L.monthName(1, "en"), "Jan");
});

test("geography", () => {
  near(L.kmBetween({ lat: 29.07, lon: -110.96 }, { lat: 33.45, lon: -112.07 }), 497, 3); // Hermosillo–Phoenix
  const [x, y] = L.equalEarth(0, 0);
  near(x, 0); near(y, 0);
  assert.ok(L.equalEarth(180, 0)[0] > 0 && L.equalEarth(0, 60)[1] < 0);
  assert.deepEqual(L.unwrapRing([[179, 0], [-179, 1]]), [[179, 0], [181, 1]]);
  const sq = [[[0, 0], [10, 0], [10, 10], [0, 10]]];
  assert.ok(L.inPolygon(sq, 5, 5));
  assert.ok(!L.inPolygon(sq, 15, 5));
  assert.deepEqual(L.bboxOf(sq), [0, 0, 10, 10]);
  assert.equal(L.kmCircle({ lat: 0, lon: 0 }, 100, 8).length, 8);
  assert.deepEqual(L.pairsFromFlat([10, 20, 30, 40]), [[1, 2], [3, 4]]);
});

test("scales and ticks", () => {
  const s = L.linear([0, 10], [0, 100]);
  assert.equal(s(5), 50);
  assert.equal(s.invert(50), 5);
  assert.deepEqual(L.ticks(0, 100, 5), [0, 20, 40, 60, 80, 100]);
  assert.deepEqual(L.ticks(0, 1, 4), [0, 0.25, 0.5, 0.75, 1]);
  assert.deepEqual(L.ticks(-3, 3, 6), [-3, -2, -1, 0, 1, 2, 3]);
  assert.equal(L.niceMax(87), 100);
  assert.deepEqual(L.logTicks(1, 1000), [1, 10, 100, 1000]);
  assert.equal(L.pick(["a", "b"], 5), "b");
});

test("preview library builds both themes", () => {
  const svg = P.frame("night", { day: 16, sources: "TEST", title: "A & B", subtitle: "<sub>" }, "");
  assert.match(svg, /viewBox="0 0 792 346"/);
  assert.match(svg, /DAY 016 · TEST/);
  assert.match(svg, /A &amp; B/);
  assert.match(svg, /&lt;sub&gt;/);
  assert.ok(P.bars({ theme: "light", x: 0, y: 0, w: 100, rows: [{ label: "x", value: 1 }] }).includes("<rect"));
  assert.ok(P.line({ theme: "night", x: 0, y: 0, w: 100, h: 50, points: [[0, 1], [1, 2]] }).includes("<polyline"));
});

test("data helpers", () => {
  assert.equal(D.round(1.23456, 2), 1.23);
  assert.deepEqual(D.roundDeep({ a: 1.23456, b: [2.5555], c: "x" }, 2), { a: 1.23, b: [2.56], c: "x" });
  assert.equal(D.iso3Fix("KSV"), "XKX");
  const latest = D.latestByCountry([{ countryiso3code: "MEX", date: "2023", value: 1 }, { countryiso3code: "MEX", date: "2024", value: 2 }, { countryiso3code: "MEX", date: "2025", value: null }]);
  assert.deepEqual(latest.get("MEX"), { value: 2, year: 2024 });
});

test("scripts/lib/geo.mjs: country of a coordinate", async () => {
  const G = await import(pathToFileURL(join(LAB, "scripts/lib/geo.mjs")).href);
  const at = G.countryLocator(250);
  assert.equal(at(-99.13, 19.43), "MEX"); // Mexico City
  assert.equal(at(-112.07, 33.45), "USA"); // Phoenix
  assert.equal(at(-110.97, 29.07), "MEX"); // Hermosillo
  assert.equal(at(-150, 0), null); // open Pacific
  assert.equal(at(NaN, 10), null);
  assert.ok(Math.abs(G.kmBetween(0, 0, 0, 1) - 111.19) < 0.1);
  assert.equal(G.inRing([[0, 0], [2, 0], [2, 2], [0, 2]], 1, 1), true);
});
