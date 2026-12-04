# met-cache

A small caching proxy in front of [The Met Collection API](https://metmuseum.github.io/) for the Daily Data Lab (Day 017, musical instruments). It runs as a Cloudflare Worker on the free plan.

Live at **https://met-cache.daily-data-lab.workers.dev** (deployed 2026-12-04), for example [/object/501115](https://met-cache.daily-data-lab.workers.dev/object/501115).

## Why it exists

Day 017 shows The Met's instruments with their records and photos. Without this service, every visitor's browser calls The Met directly, and The Met's firewall blocks bursts of requests (the build was blocked after about 86 fast requests on 2026-12-04). The service:

- answers from Cloudflare's cache, so The Met is asked at most once per object per week;
- trims each record to the 14 fields the page uses (about 0.8 KB instead of 2 KB);
- serves up to 25 objects in one request, asking The Met at most 4 at a time;
- accepts browser calls only from `https://agespinoza.github.io`, `localhost` and pages opened from a file;
- never works around a block: when The Met answers 403 or 5xx, it returns 502 and caches nothing.

The bulk download for DuckDB does **not** go through this service: `daily-data-lab/scripts/day-017/harvest-met.mjs` asks The Met directly, one request per second, and stops on a 403.

## Endpoints

| Request | Answer |
|---|---|
| `GET /health` | `{ "ok": true }` |
| `GET /object/501115` | one trimmed record; header `X-Cache: HIT` or `MISS` |
| `GET /objects?ids=501115,503054` | `{ "objects": [record or { objectID, error }] }`, at most 25 ids |

Invalid ids answer 400, unknown paths 404, other origins 403.

## Files

- `worker.js`: the service (cache, trimming, batch, CORS).
- `route.js`: path and id validation. First drafted by a local model from a written spec, then reviewed and fixed by hand.
- `test.mjs`: 7 tests with a fake upstream and an in-memory cache (`npm test`, no network).
- `wrangler.toml`: Cloudflare configuration.

## Run it locally

Unit tests (no network):

```sh
cd services/met-cache
npm test
```

Local Worker at http://localhost:8787. It keeps the terminal busy while it runs and calls the real Met API; the first start downloads Wrangler, so wait for the line `Ready on http://localhost:8787`:

```sh
npm run dev
```

Then, in a second terminal tab (Terminal: ⌘T; VS Code: the + button of the terminal panel):

```sh
curl http://localhost:8787/object/501115
curl http://localhost:8787/object/501115 -i
```

The first answer comes from The Met; in the second, the `X-Cache: HIT` header shows it came from the cache. Stop the Worker with Ctrl+C in the first tab.

## Deploy (once)

1. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up.
2. In this folder run `npx wrangler@4.162.0 login`. A browser window asks you to allow Wrangler: accept.
3. Run `npm run deploy`. Wrangler prints the address, for example `https://met-cache.<your-subdomain>.workers.dev`.
4. Put that address in `MET_PROXY` in `daily-data-lab/src/days/day-017-instruments/data.ts`, then run `npm run build` in `daily-data-lab/` and publish.

If the service is ever down, the page falls back to The Met's API directly.

## License

Code: MIT. Data: The Metropolitan Museum of Art, Open Access (CC0).
