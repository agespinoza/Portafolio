// Tests for met-cache with a fake upstream and an in-memory cache (no network). Run: node --test test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRoute } from "./route.js";
import { handle } from "./worker.js";

const R = (p) => parseRoute(new URL(`https://x.dev${p}`));

test("routes: health, object, batch, trailing slashes", () => {
  assert.deepEqual(R("/"), { kind: "health" });
  assert.deepEqual(R("/health/"), { kind: "health" });
  assert.deepEqual(R("/object/501115"), { kind: "object", id: 501115 });
  assert.deepEqual(R("/object/501115/"), { kind: "object", id: 501115 });
  assert.deepEqual(R("/objects?ids=3,1,3,2"), { kind: "batch", ids: [3, 1, 2] });
  assert.deepEqual(R("/objects/?ids=7"), { kind: "batch", ids: [7] });
});

test("routes: invalid ids and unknown paths", () => {
  for (const p of ["/object/0", "/object/-1", "/object/1.5", "/object/abc", "/object/1234567890", "/object/%201"]) assert.equal(R(p).status, 400, p);
  for (const p of ["/objects", "/objects?ids=", "/objects?ids=1,,2", "/objects?ids=1,%202", "/objects?ids=1,x"]) assert.equal(R(p).status, 400, p);
  assert.equal(R(`/objects?ids=${Array.from({ length: 26 }, (_, i) => i + 1).join(",")}`).status, 400);
  assert.equal(R(`/objects?ids=${Array.from({ length: 25 }, (_, i) => i + 1).join(",")}`).kind, "batch");
  assert.equal(R("/search?q=kora").status, 404);
});

/** In-memory stand-in for caches.default. */
function memoryCache() {
  const m = new Map();
  return { match: async (req) => m.get(req.url)?.clone() ?? undefined, put: async (req, res) => { m.set(req.url, res.clone()); }, size: () => m.size };
}
function upstream(statusOf = () => 200) {
  const calls = [];
  const fetcher = async (url) => {
    const id = Number(url.split("/").pop()); calls.push(id);
    const status = statusOf(id);
    return new Response(JSON.stringify({ objectID: id, title: `Object ${id}`, isPublicDomain: true, primaryImageSmall: `https://images.example/${id}.jpg`, extra: "x".repeat(500) }), { status });
  };
  return { fetcher, calls };
}
const req = (path, origin = "https://agespinoza.github.io", method = "GET") => new Request(`https://met-cache.dev${path}`, { method, headers: origin ? { Origin: origin } : {} });
const run = async (path, env, origin) => { const pending = []; const res = await handle(req(path, origin), { ...env, waitUntil: (p) => pending.push(p) }); await Promise.all(pending); return res; };

test("object: trimmed, cached, second call is a hit", async () => {
  const cache = memoryCache(), up = upstream();
  const a = await run("/object/42", { cache, fetcher: up.fetcher });
  assert.equal(a.status, 200);
  assert.equal(a.headers.get("X-Cache"), "MISS");
  assert.equal(a.headers.get("Access-Control-Allow-Origin"), "https://agespinoza.github.io");
  const body = await a.json();
  assert.equal(body.title, "Object 42");
  assert.equal(body.extra, undefined, "untrimmed field leaked");
  const b = await run("/object/42", { cache, fetcher: up.fetcher });
  assert.equal(b.headers.get("X-Cache"), "HIT");
  assert.deepEqual(up.calls, [42], "The Met was asked twice");
});

test("403 from The Met: 502, nothing cached, no retry", async () => {
  const cache = memoryCache(), up = upstream(() => 403);
  const a = await run("/object/7", { cache, fetcher: up.fetcher });
  assert.equal(a.status, 502);
  assert.equal(cache.size(), 0);
  assert.deepEqual(up.calls, [7]);
  assert.equal(a.headers.get("Cache-Control"), null);
});

test("404 is cached as not found", async () => {
  const cache = memoryCache(), up = upstream(() => 404);
  assert.equal((await run("/object/9", { cache, fetcher: up.fetcher })).status, 404);
  assert.equal((await run("/object/9", { cache, fetcher: up.fetcher })).status, 404);
  assert.deepEqual(up.calls, [9]);
});

test("batch: order kept, errors per item, upstream at most 4 at once", async () => {
  const cache = memoryCache();
  let open = 0, peak = 0;
  const fetcher = async (url) => { open++; peak = Math.max(peak, open); await new Promise((r) => setTimeout(r, 5)); open--; const id = Number(url.split("/").pop());
    return new Response(JSON.stringify({ objectID: id, title: `T${id}` }), { status: id === 13 ? 404 : 200 }); };
  const res = await run(`/objects?ids=${[5, 13, ...Array.from({ length: 18 }, (_, i) => 100 + i)].join(",")}`, { cache, fetcher });
  const { objects } = await res.json();
  assert.equal(objects.length, 20);
  assert.equal(objects[0].objectID, 5);
  assert.equal(objects[1].error, "not found");
  assert.ok(peak <= 4, `peak ${peak}`);
});

test("CORS: allowed origins, file:// (null), others refused; preflight", async () => {
  const env = { cache: memoryCache(), fetcher: upstream().fetcher };
  assert.equal((await run("/health", env, "null")).headers.get("Access-Control-Allow-Origin"), "null");
  assert.equal((await run("/health", env, "http://localhost:5173")).status, 200);
  assert.equal((await run("/health", env, "https://evil.example")).status, 403);
  assert.equal((await run("/health", env, null)).status, 200, "server-side calls (no Origin) are allowed");
  const pre = await handle(req("/object/1", "https://agespinoza.github.io", "OPTIONS"), env);
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get("Access-Control-Allow-Methods"), /GET/);
  assert.equal((await handle(req("/object/1", "https://agespinoza.github.io", "POST"), env)).status, 405);
});
