// met-cache: a small caching proxy in front of The Met Collection API (collectionapi.metmuseum.org, CC0 data).
// Why: the Daily Data Lab asks The Met for one record or a page of photos at a time; every reader's browser used to call
// the API directly, and The Met's firewall blocks bursts. This service answers from Cloudflare's cache when it can, asks
// The Met at most once per object per week, trims each record to the fields the pages use, and serves a batch of up to 25
// objects in one request. It never retries around a 403 from The Met: it reports 502 and caches nothing.
//
//   GET /health                 → { ok: true }
//   GET /object/501115          → one trimmed record
//   GET /objects?ids=1,2,3      → { objects: [record | { id, error }] } (≤ 25 ids)
//
// Deploy: see README.md (Cloudflare Workers, free plan). Tests: node --test test.mjs
import { parseRoute } from "./route.js";

const UPSTREAM = "https://collectionapi.metmuseum.org/public/collection/v1/objects/";
const UA = "DailyDataLab-met-cache/1.0 (open-data portfolio project)";
const TTL = 7 * 24 * 3600; // seconds an object stays in the cache
/** Origins allowed to call the service from a browser ("null" = the lab opened from a file). */
export const ORIGINS = [/^https:\/\/agespinoza\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, /^null$/];
const FIELDS = ["objectID", "title", "objectName", "objectDate", "culture", "country", "medium", "dimensions", "classification", "creditLine",
  "isPublicDomain", "primaryImage", "primaryImageSmall", "objectURL"];

/** Keep only the fields the pages use (a full record is ~2 KB, a trimmed one ~0.8 KB). */
export function trim(record) {
  return Object.fromEntries(FIELDS.map((k) => [k, record[k] ?? null]));
}

function cors(origin) {
  const ok = origin && ORIGINS.some((re) => re.test(origin));
  return ok ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" } : { "Vary": "Origin" };
}
const json = (body, status, headers) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
});

/** One object: from the cache, else from The Met (cached only when The Met answered 200 or 404). */
export async function getObject(id, { cache, fetcher = fetch, waitUntil = () => {} }) {
  const key = new Request(`https://met-cache.internal/object/${id}`);
  const hit = cache ? await cache.match(key) : null;
  if (hit) return { status: hit.status, body: await hit.json(), cached: true };
  const res = await fetcher(UPSTREAM + id, { headers: { "User-Agent": UA, Accept: "application/json" } }).catch(() => null);
  let status, body;
  if (res?.ok) { status = 200; body = trim(await res.json()); }
  else if (res?.status === 404) { status = 404; body = { objectID: id, error: "not found" }; }
  else return { status: 502, body: { objectID: id, error: `The Met answered ${res?.status ?? "nothing"}` }, cached: false };
  if (cache) waitUntil(cache.put(key, new Response(JSON.stringify(body), { status, headers: { "Cache-Control": `public, max-age=${TTL}` } })));
  return { status, body, cached: false };
}

export async function handle(request, { cache, fetcher, waitUntil } = {}) {
  const origin = request.headers.get("Origin");
  const headers = cors(origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...headers, "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Max-Age": "86400" } });
  if (request.method !== "GET") return json({ error: "method not allowed" }, 405, headers);
  if (origin && !headers["Access-Control-Allow-Origin"]) return json({ error: "origin not allowed" }, 403, headers);

  const route = parseRoute(new URL(request.url));
  const ctx = { cache, fetcher, waitUntil };
  const browserCache = { "Cache-Control": "public, max-age=86400" };
  switch (route.kind) {
    case "health": return json({ ok: true }, 200, headers);
    case "error": return json({ error: route.message }, route.status, headers);
    case "object": {
      const r = await getObject(route.id, ctx);
      return json(r.body, r.status, { ...headers, ...(r.status === 502 ? {} : browserCache), "X-Cache": r.cached ? "HIT" : "MISS" });
    }
    case "batch": {
      // Four at a time, so a cold batch of 25 never bursts against The Met.
      const out = new Array(route.ids.length);
      let next = 0;
      await Promise.all(Array.from({ length: 4 }, async () => {
        while (next < route.ids.length) { const i = next++; const r = await getObject(route.ids[i], ctx); out[i] = r.status === 200 ? r.body : { objectID: route.ids[i], error: r.body.error }; }
      }));
      return json({ objects: out }, 200, { ...headers, ...(out.some((o) => o.error && !/not found/.test(o.error)) ? {} : browserCache) });
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    return handle(request, { cache: caches.default, waitUntil: (p) => ctx.waitUntil(p) });
  },
};
