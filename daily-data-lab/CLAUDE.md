# Daily Data Lab: working guide

This folder is Alicia's Daily Data Lab: one small, interactive React visualization a day about a different everyday topic, built on public data. The lab is published with her portfolio at https://agespinoza.github.io/Portafolio/lab/index.html.

## How Alicia works
- She chooses a daily topic, often the same one as the flyer she makes for her family that day. When she names a topic, propose one visualization idea that uses a free public API or dataset, ideally with no API key, and wait for her to confirm before building.
- Write all published content in English. Talk to Alicia in Spanish.
- She is still learning the tools, so give clear step-by-step instructions for anything she has to do herself, such as pushing changes or using Safari or GitHub Desktop.

## Daily modes
- **Monday–Thursday = SIMPLE mode:** 8–12 simple charts, one precomputed JSON bundled with the day, top 50–100 entities, and 3 follow-up issues (ideas for later) listed in the day's README.
- **Friday–Sunday = FULL mode:** in-browser queries (DuckDB-WASM when the data is large), a map, and APIs called on demand.
- **Maps are always 3-D:** keep the day simple, but every map is the shared globe `src/days/globe/DataGlobe.tsx` (points or columns, animated arcs, lines, filled areas, raster images; regional views tilt so columns stand up). SIMPLE days may include one. Pass the flat SVG map as `fallback` for browsers without WebGL, and keep legends and the readout outside the globe. Days 001–005, 010–012 and 014 use it; Day 007 keeps its own orbital globe. **For any country-level value use the kit's `CountryMap`** (Natural Earth outlines in `src/lib/world.json`, built by `scripts/build-world.mjs`; small countries become points at their capital; copper outline for `HIGHLIGHT`; extra `points`/`arcs`; flat fallback built in): Days 006, 008 (arcs to Svalbard), 009 (Blue Zones), 013 (script origins) and 015 use it. Alicia loves maps: add one wherever the data has places.
- Public data only, with source and license attribution in the day's "Method & sources" footer.
- Reuse existing components and patterns from earlier days before creating new ones.
- Keep replies to Alicia short; do not explain the obvious.

## Adding a day
**Start with the generator:** `npm run new-day -- --slug <slug> --title "<question>" --topic <Topic> [--map]` creates the day folder from the kit (page, data module, text, seven message files, research blocks, SPEC.md), an empty JSON in `data/`, `scripts/day-NNN/README.md`, and registers the day in `src/days/index.js` and `../assets/daily-data-lab-days.js`. Placeholders say TODO. Then build the data, replace every TODO and add translations; `npm run check:days` lists what is left, and `npm run build` runs it first and refuses to publish a new day with a TODO, a missing translation or a Spanish decimal comma.

**Reuse the kit (`src/days/kit`, one import):** `DataTable` (sort any column with missing values last, accent-insensitive search, filter menus via `filterFrom`, pages of 10/25/50/100/all, highlighted and clickable rows, interface text in seven languages), `DataGlobe`, the Day 006 charts (`BarChartCard`, `DonutCard`, `ScatterCard`, `LineChartCard`), `KpiCard`, `StudyFacts`, the research blocks, and `dayText(ns, MESSAGES)` for `tr`, `num`, `pc`, `fmtDate`. Never copy a table, chart or text helper into a day folder; extend the kit instead. **Every table is a `DataTable`** (search box, at least one filter via `filter` on a category column, sortable columns, pages with rows-per-page): use `pin` to keep Mexico, the United States and the selected row visible on every page, `rank` for a # column, `sort={null}` to keep a meaningful given order, `toolbar` for downloads. All tables of Days 001–015 use it (sources tables via `SourcesTable` in `src/days/Research.tsx`); the only exception is Day 003's region comparator, a metrics-by-region panel. `npm run check:days` rejects a hand-written `<table>` in a new day.

**Universal, not local:** a study is about all places, with the reader's own as the highlighted case. Every country-level day highlights the visitor's country through `HIGHLIGHT = highlightSet([...])` from `src/days/kit/home.tsx` (the "Your country" picker, remembered in `ae-home-country`, first guessed from the browser language region). The picker shows only in the header of studies listed in `USES_HOME` in `src/days/index.js`, never on the lab home and never on a study where the visitor's country changes nothing (Day 001 is about US–Mexico crossings; Days 002–005, 007 and 012 have no country highlight). `npm run check:days` fails when that list and the day's code disagree. Offer a country, region or place selector whenever the data has more than one; Day 001 covers all 64 CBP crossings with history (border, state, crossing, compare-with). Mexico, the United States and Sonora–Arizona stay as worked examples, never as the only option.

**Libraries (use them before writing a helper; add to them instead of copying into a day):**
- `src/lib` (also re-exported by the kit; tested by `npm test`, which `npm run build` runs): `stats` (sum, mean, median, quantile, summary, weightedMean, share, wilson, poissonCI, rateCI, pearson with CI, spearman, ranks, ols, theilSen, binCounts, quantileBreaks, classOf, topN, groupBy; missing values skipped), `format` (num, pc, frac, signed, compact, usd, tonnes, unit, range, fmtDate, monthName, year with BCE; "—" for missing; `dayText` returns them all), `geo` (kmBetween, equalEarth, unwrapRing, bboxOf, inPolygon, kmCircle, pairsFromFlat, PLACES for the Sonora–Arizona angle), `scale` (linear, log, ticks, niceMax, logTicks, pick).
- `scripts/lib/data.mjs` for pipelines: `download`/`getJSON` cached in `raw/<folder>/` with retries, `worldBank.countries/indicator/latest`, `wikidata(sparql)`, `crossref(doi)`, `writeSnapshot` (rounded JSON with capturedAt), `check` (stop the build when a published total does not match).
- `scripts/lib/preview.mjs` for the 792 × 346 previews: `frame`, `bars`, `line`, `kpi`, `text`, `writePreviews` (night and light).
- Commands: `npm run day -- N` runs `scripts/day-NNN/build.mjs` then `preview.mjs`; `npm run check:refs [-- --day N]` checks every DOI in REFS against Crossref/doi.org (author, year, title); `npm test` tests the libraries.

The steps the generator does not do:
1. Create `src/days/day-NNN-<slug>/` with a component such as `Day.tsx`, plus `api.ts` when the day fetches data. Alicia prefers TypeScript (`.tsx`) from Day 003 on; Days 001–002 are still `.jsx`. `npm run build` runs `tsc --noEmit` first.
2. Register the day in `src/days/index.js` with `day`, `slug`, `date` (YYYY-MM-DD), `title` (a question works well), `summary`, `topic`, `tags`, `source`, and `component`.
3. If the source API can fail, bundle a small JSON snapshot in the day folder and import it, so the page still works offline. Add a refresh script in `scripts/` when it helps. Day 001 shows the pattern in `api.js` and `scripts/snapshot.mjs`.
4. Run `npm run build`. The build writes to `../lab/`, and both `daily-data-lab/` and `lab/` must be committed.
5. Update the day table in `README.md`. Add preview images at `../assets/img/lab-day-NNN.svg` (night) and `lab-day-NNN-light.svg` (light), 792 × 346, made from the day's real data, and set `preview`, `previewLight`, and `previewAlt` in `../assets/daily-data-lab-days.js`, with `previewAlt`, `title`, `summary`, and `topic` translated under `labDays.<slug>` in `../assets/i18n.js`. The portfolio front page shows the newest day automatically.
6. Do not add an Excel download or a research article for new days. Alicia removed both features on 2026-12-02; the day page, its research blocks, and the cross-day insight are enough.

## Analysis standards
Treat each day as a small analysis, not only a chart:
- Ask what the raw numbers are biased by, and correct for it. Day 002 divides glowworm records by all iNaturalist observations (observer effort), which changed the top region and the peak season.
- Show uncertainty when counts are small: intervals or whiskers, and flag or fade low-n values instead of ranking them.
- Add filters that match the decision a reader would make (Day 001: day, hour window, crossing comparison, lane savings), and make takeaways recompute from the data instead of hard-coding them.
- Note caveats and assumptions in "Method & sources": what the source measures, what it does not, and any modeling assumption.
- Show a permanently visible Curious facts section with three plain-language observations near the key numbers. Use the shared `src/days/StudyFacts.jsx` component.
- End every day with the shared research blocks in `src/days/Research.tsx` (first built for Day 003): about six research questions tagged *From this data*, *From the literature*, or *Hypothesis*; a quality panel (provenance in numbers, implemented, pending); a sources table (institution, title, published, coverage, license, limitations, use); and references. Check every DOI against Crossref and doi.org (`npm run check:refs -- --day N` does it), read the abstract before citing a claim, and check every link before publishing. Never invent a source.

## Cross-day insight (every new day)
Rewrite `../assets/daily-data-lab-insights.js` whenever a day is added. It is shown on the lab home and under the newest day on the portfolio. Connect the new day with the earlier ones through measurable links (compute the numbers, list where each comes from in the file's header comment), write one conclusion about how the data relate as a whole, and tag each thread as data or hypothesis. Never claim causation; end with a caveat when places, years, or sources differ. Translate it into all seven languages and update `throughDay` and the day lists.

## Translations
The site has seven languages (`../assets/i18n.js`). Spanish is Mexican Spanish (`es-MX`): decimal point and comma thousands (10.5, 1,427,688); never write decimals with a comma in Spanish text. Each day keeps its own strings in `messages.js` next to the component and reads them through `src/days/tr.js`, with the English text written at each call. Add Spanish, French, Italian, Japanese, Brazilian Portuguese, and Simplified Chinese for every new string.

## Rules that prevent past bugs
- Check every day at phone width (390 px) before publishing: the page must not scroll sideways. Grid children need `min-width: 0` and grids need `minmax(0, 1fr)` columns, or one wide chart stretches the whole page. Detailed SVG charts scroll inside their card on phones; maps fit the width.
- Keep the `classic-script` plugin and the IIFE output in `vite.config.js`. Browsers block `type="module"` scripts on `file://`, which made the page blank.
- Make links point to explicit `index.html` files, for example `lab/index.html#/day/2`, not to folders. When opened from disk, folder links show a directory listing.
- Use hash routes (`#/day/N`) because GitHub Pages has no server-side routing.
- Verify the APIs from the browser: check CORS with `curl -H 'Origin: https://agespinoza.github.io'` and look for `access-control-allow-origin`.

## Design
- Match the portfolio's visual language: the tokens are in `src/styles.css`. The fonts are Instrument Serif for headings, Inter for text, and JetBrains Mono for labels. Use the paper/ink/teal/copper palette and keep both themes working. Visitors can pick light or dark with the ☀/☾ button (`assets/theme.js`, saved as `ae-theme`), so write dark styles twice: inside `@media (prefers-color-scheme: dark)` with selectors starting `:root:not([data-theme="light"])`, and again with `:root[data-theme="dark"]`. Use CSS variables, not fixed colors, so most rules need no dark copy.
- Draw charts as hand-built SVG in React with no chart library (maps are the exception: the shared Three.js globe). Make them accessible: add `role` and `aria-label`, keep cells focusable, and give a text readout on hover or focus.
- Controls never appear or disappear: a Reset or Clear filters button is always shown and only `disabled` while there is nothing to reset (`className="gw-reset" disabled={!filtersOn}`), so the layout does not jump. The kit's DataTable does the same with its Clear filters button.
- A day page usually includes controls, a row of key numbers, one main chart, one or two supporting charts, a "What the data says" takeaways box, and a "Method & sources" note.

## Privacy
- Never add personal email addresses, phone numbers, street addresses, or personal health, family, or finance details.
- Do not reference Alicia's employer's internal data. Use only public data.
- Commits use the GitHub noreply address that is configured in the repo. Do not change it.

## Testing without a browser
Use jsdom (install it in the session scratchpad, not in this project) to load `../lab/index.html` from `file://` with `window.fetch` mapped to Node's fetch. Check the page both online and with fetch failing.

## Publishing
Alicia pushes from the VS Code terminal with `git push origin main`, because this environment has no GitHub credentials. GitHub Pages deploys from `main` / root within a few minutes.
