// Scaffold a new Daily Data Lab day from the kit, already registered and compiling:
//   npm run new-day -- --slug salt-flats --title "Where are the world's salt flats?" --topic Geology [--map] [--date 2026-12-03]
// Creates src/days/day-NNN-<slug>/ (page, data module, text, seven-language message files, research blocks, SPEC.md),
// data/day-NNN-<slug>/day-NNN.json (empty rows), scripts/day-NNN/build.mjs and preview.mjs (on scripts/lib), and registers the day in src/days/index.js
// and ../assets/daily-data-lab-days.js. Placeholders are marked TODO; `npm run build` refuses to publish while any remain.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LAB = join(dirname(fileURLToPath(import.meta.url)), "..");
const DAYS = join(LAB, "src/days");
const REGISTRY = join(LAB, "../assets/daily-data-lab-days.js");
const INDEX = join(DAYS, "index.js");

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
const slug = opt("slug");
const title = opt("title", "TODO title (a question works well)");
const topic = opt("topic", "TODO topic");
const withMap = args.includes("--map");
const today = new Date();
const date = opt("date", `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`);
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new-day -- --slug salt-flats --title "Question?" --topic Geology [--map] [--date YYYY-MM-DD]');
  process.exit(1);
}

const last = Math.max(0, ...readdirSync(DAYS).filter((d) => /^day-\d{3}-/.test(d)).map((d) => Number(d.slice(4, 7))));
const n = last + 1, NNN = String(n).padStart(3, "0");
const folder = `day-${NNN}-${slug}`;
const dir = join(DAYS, folder);
const words = slug.split("-");
const Pascal = words.map((w) => w[0].toUpperCase() + w.slice(1)).join("");
const ns = words[0] + words.slice(1).map((w) => w[0].toUpperCase() + w.slice(1)).join("");
const Comp = `${Pascal}Day`;
if (existsSync(dir)) { console.error(`${folder} already exists.`); process.exit(1); }
if (readFileSync(REGISTRY, "utf8").includes(`slug: "${slug}"`)) { console.error(`slug "${slug}" is already registered.`); process.exit(1); }

const write = (path, text) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); console.log(`  + ${path.replace(LAB + "/", "")}`); };
const LANGS = { es: "ES", pt: "PT", fr: "FR", it: "IT", ja: "JA", zh: "ZH" };
const LANG_NAME = { es: "Mexican Spanish (decimal point, comma thousands: 10.5, 1,427,688)", pt: "Brazilian Portuguese", fr: "French", it: "Italian", ja: "Japanese", zh: "Simplified Chinese" };

console.log(`Day ${NNN} · ${slug}`);

/* ---------- data ---------- */
write(join(LAB, `data/${folder}/day-${NNN}.json`), JSON.stringify({ capturedAt: date, rows: [] }, null, 2) + "\n");
write(join(LAB, `scripts/day-${NNN}/build.mjs`), `// Day ${NNN} data: downloads (cached in raw/${folder}/, not versioned), joins, checks, and writes
// data/${folder}/day-${NNN}.json. Run from daily-data-lab/:  npm run day -- ${n}   (build + previews)
// Helpers: scripts/lib/data.mjs (download, getJSON, worldBank, wikidata, crossref, writeSnapshot, check).
import { rawDir, worldBank, writeSnapshot, check } from "../lib/data.mjs";

const FOLDER = "${folder}";
const RAW = rawDir(FOLDER);

// TODO: download the public source(s) with download()/getJSON() and build one row per entity:
//   { id (ISO3 for countries), name, region, value${withMap ? ", lat, lon" : ""} }
const countries = await worldBank.countries(RAW); // World Bank regions and capital coordinates (CC BY 4.0)
const rows = [...countries].slice(0, 0).map(([iso, c]) => ({ id: iso, name: c.name, region: c.region, value: 0, lat: c.lat, lon: c.lon }));

check(rows.length > 0, "no rows built yet");
writeSnapshot(FOLDER, "day-${NNN}.json", { rows });
`);
write(join(LAB, `scripts/day-${NNN}/preview.mjs`), `// Day ${NNN} preview images (night and light, 792 × 346) from the day's JSON. Run with: npm run day -- ${n}
// Helpers: scripts/lib/preview.mjs (frame, bars, line, kpi, text, writePreviews).
import { readFileSync } from "node:fs";
import { bars, fmt, frame, kpi, writePreviews } from "../lib/preview.mjs";

const S = JSON.parse(readFileSync(new URL("../../data/${folder}/day-${NNN}.json", import.meta.url), "utf8"));
const top = [...S.rows].sort((a, b) => b.value - a.value).slice(0, 10);

writePreviews(${n}, (theme) => frame(theme, {
  day: ${n}, sources: "TODO SOURCES", title: "TODO headline with the key number", subtitle: \`\${fmt(S.rows.length)} rows · data of \${S.capturedAt}\`,
}, kpi(theme, 28, 160, fmt(S.rows.length), "rows")
  + bars({ theme, x: 300, y: 112, w: 464, rows: top.map((r) => ({ label: r.name, value: r.value, highlight: ["MEX", "USA"].includes(r.id) })) })));
`);

write(join(dir, "data.ts"), `// Day ${NNN} data: one JSON built by scripts/day-${NNN} (no network calls in the browser).
// TODO: name the source and license here, and adapt Row to the columns the JSON carries.
import SNAPSHOT from "../../../data/${folder}/day-${NNN}.json";

/** One entity of the day (a country, a place, a species…). lat/lon are needed only for the map. */
export interface Row { id: string; name: string; region: string | null; value: number; lat?: number | null; lon?: number | null }
interface Snapshot { capturedAt: string; rows: Row[] }
const S = SNAPSHOT as unknown as Snapshot;

export const CAPTURED_AT = S.capturedAt;
export const ROWS: Row[] = S.rows;
export const BY_ID = new Map(ROWS.map((r) => [r.id, r]));
export const REGIONS = [...new Set(ROWS.map((r) => r.region).filter((r): r is string => !!r))].sort();
/** Rows highlighted everywhere (Mexico / United States / Sonora–Arizona angle when natural). */
export const HIGHLIGHT = new Set(["MEX", "USA"]);
`);

/* ---------- text and messages ---------- */
write(join(dir, "text.ts"), `import { dayText } from "../kit";
import { MESSAGES } from "./messages";

/** Day ${NNN} strings: English written at each call, translations in messages.*.ts. */
export const { tr, num, pc, fmtDate } = dayText("${ns}", MESSAGES);
`);
write(join(dir, "messages.ts"), `// Day ${NNN} translations. English is written next to each call; these files hold the rest.
${Object.entries(LANGS).map(([l, L]) => `import { ${L} } from "./messages.${l}";`).join("\n")}

export const MESSAGES: Record<string, Record<string, string>> = { ${Object.entries(LANGS).map(([l, L]) => `${l}: ${L}`).join(", ")} };
`);
write(join(dir, "messages.research.ts"), `// Day ${NNN} research-block translations (questions, quality panel, sources); English in Research.tsx.
${Object.entries(LANGS).map(([l, L]) => `import { ${L}_R } from "./messages.${l}";`).join("\n")}

export const MESSAGES_RESEARCH: Record<string, Record<string, string>> = { ${Object.entries(LANGS).map(([l, L]) => `${l}: ${L}_R`).join(", ")} };
`);
for (const [l, L] of Object.entries(LANGS)) {
  write(join(dir, `messages.${l}.ts`), `// Day ${NNN} strings in ${LANG_NAME[l]}. \`npm run check:days\` lists the keys still missing.
export const ${L}: Record<string, string> = {
};
export const ${L}_R: Record<string, string> = {
};
`);
}

/* ---------- research blocks ---------- */
write(join(dir, "Research.tsx"), `// Day ${NNN} research questions, quality panel, sources, and references (shared layout in ../Research.tsx).
// Check every DOI against Crossref and doi.org, read the abstract before citing a claim. Never invent a source.
import { makeTr } from "../tr.js";
import { QualityPanel, ResearchQuestions, SourcesAndReferences, type Question, type Reference, type Source } from "../kit";
import { MESSAGES_RESEARCH } from "./messages.research";

// TODO: 3–6 references with verified DOIs.
export const REFS: Reference[] = [];

type V = Record<string, string | number>;
export const EN_RESEARCH: Record<string, string> = {
  title: "Six research questions",
  lead: "TODO: one sentence on what the answers are based on.",
  q1: "TODO", a1: "TODO", q2: "TODO", a2: "TODO", q3: "TODO", a3: "TODO",
  q4: "TODO", a4: "TODO", q5: "TODO", a5: "TODO", q6: "TODO", a6: "TODO",
  p1: "TODO: provenance in numbers (rows, years, coverage).",
  d1: "TODO: what is implemented.", n1: "TODO: what is pending.",
};
const tr = makeTr("${ns}Research", MESSAGES_RESEARCH) as (language: string, key: string, fallback: string, values?: V) => string;
const T = (language: string, key: string, values?: V) => tr(language, key, EN_RESEARCH[key], values);

export function DayQuestions({ v, language }: { v: V; language: string }) {
  // Tags: "data" (from this data), "lit" (from the literature), "hyp" (hypothesis).
  const tags: Question["tag"][] = ["data", "lit", "data", "lit", "hyp", "data"];
  const items: Question[] = tags.map((tag, i) => ({ q: T(language, \`q\${i + 1}\`), a: T(language, \`a\${i + 1}\`, v), tag }));
  return <ResearchQuestions title={T(language, "title")} lead={T(language, "lead")} items={items} language={language} />;
}

export function DayQuality({ v, language }: { v: V; language: string }) {
  return <QualityPanel language={language} provenance={["p1"].map((k) => T(language, k, v))} done={["d1"].map((k) => T(language, k))} pending={["n1"].map((k) => T(language, k))} />;
}

export function DaySources({ checkedOn, language }: { checkedOn: string; language: string }) {
  // TODO: one row per source: institution, title, URL, published, coverage, license, limitations, use.
  const sources: Source[] = [];
  return <SourcesAndReferences sources={sources} refs={REFS} checkedOn={checkedOn} language={language} />;
}
`);

/* ---------- page ---------- */
const mapImports = withMap ? ", DataGlobe, type GPoint" : "";
const mapBlock = withMap ? `
  // ---- map (3-D globe; the flat fallback is a short note) ----
  const maxValue = Math.max(1, ...list.map((r) => r.value));
  const points = useMemo<GPoint[]>(() => list.filter((r) => r.lat != null && r.lon != null).map((r) => ({
    id: r.id, lon: r.lon!, lat: r.lat!, color: HIGHLIGHT.has(r.id) ? "var(--copper)" : "var(--accent)",
    size: 2 + 5 * Math.sqrt(r.value / maxValue), label: \`\${r.name}: \${L(r.value)}\`,
  })), [list, maxValue, language]);
` : "";
const mapCard = withMap ? `
      {card("map", \`B · \${tr(language, "mapEyebrow", "Map")}\`, tr(language, "mapTitle", "TODO map title"), tr(language, "mapLead", "TODO: what the dots and their size mean."),
        <figure className="chart">
          <DataGlobe points={points} ariaLabel={tr(language, "mapAria", "TODO map description for screen readers")}
            onHover={(h) => setHover(h?.label ?? "")} fallback={<p className="muted">{tr(language, "mapFallback", "This map needs WebGL; the table below has every row.")}</p>} />
          <p className="readout" aria-live="polite">{hover || tr(language, "mapHint", "Drag to turn the globe; hover a dot to read it.")}</p>
        </figure>, true)}
` : "";

write(join(dir, `${Comp}.tsx`), `// Day ${NNN} · ${title.replace(/\n/g, " ")}
// Built from the Daily Data Lab kit (src/days/kit). SIMPLE mode (Mon–Thu): one JSON, 8–12 simple charts, ≤ 5 KPIs.
// Replace every TODO; \`npm run check:days\` lists what is left and \`npm run build\` refuses to publish until it is done.
import { type ReactNode, useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import { type BarRow, type Column, BarChartCard, DataTable, KpiCard, StudyFacts, filterFrom${mapImports} } from "../kit";
import { CAPTURED_AT, HIGHLIGHT, REGIONS, ROWS, type Row } from "./data";
import { tr, num, fmtDate } from "./text";
import { DayQuality, DayQuestions, DaySources } from "./Research";

export default function ${Comp}() {
  const language: string = useLanguage();
  const [region, setRegion] = useState("all");
${withMap ? '  const [hover, setHover] = useState("");\n' : ""}  const L = (v: number) => num(v, language);

  const list = useMemo(() => ROWS.filter((r) => region === "all" || r.region === region), [region]);
  const ranked = useMemo(() => [...list].sort((a, b) => b.value - a.value), [list]);
  const total = list.reduce((a, r) => a + r.value, 0);
${mapBlock}
  // ---- curious facts (three plain-language observations, computed from the data) ----
  const facts = [
    { title: tr(language, "f1Head", "TODO fact 1"), text: tr(language, "f1", "TODO") },
    { title: tr(language, "f2Head", "TODO fact 2"), text: tr(language, "f2", "TODO") },
    { title: tr(language, "f3Head", "TODO fact 3"), text: tr(language, "f3", "TODO") },
  ];

  // ---- charts ----
  const barRows: BarRow[] = ranked.slice(0, 20).map((r) => ({
    id: r.id, label: r.name, segments: [r.value], highlight: HIGHLIGHT.has(r.id),
    readout: tr(language, "barReadout", "{name}: {v}", { name: r.name, v: L(r.value) }),
  }));

  // ---- table: sort, search, region filter, pages ----
  const columns = useMemo<Column<Row>[]>(() => [
    { key: "name", label: tr(language, "colName", "Name") },
    { key: "region", label: tr(language, "colRegion", "Region"), value: (r) => r.region ?? "—" },
    { key: "value", label: tr(language, "colValue", "TODO value (unit)"), numeric: true, render: (r) => L(r.value) },
  ], [language]);
  const filters = useMemo(() => [filterFrom(ROWS, "region", tr(language, "colRegion", "Region"), (r) => r.region, undefined, language)], [language]);

  const card = (id: string, eyebrow: string, heading: string, lead: string, body: ReactNode, wide = false) => (
    <section className={\`card lp-panel\${wide ? " fw-wide" : ""}\`} key={id}>
      <div className="card__head"><div>
        <p className="mono lp-eyebrow">{eyebrow}</p>
        <h2>{heading}</h2>
        <p className="lp-sub">{lead}</p>
      </div></div>
      {body}
    </section>
  );

  return (
    <div className="viz lp fw ws">
      {/* Controls */}
      <div className="controls" role="group" aria-label={tr(language, "controlsAria", "Filter the dashboard")}>
        <div className="seg ws-types">
          <span className="mono">{tr(language, "regionFilter", "Region")}</span>
          <div className="seg__opts" role="radiogroup" aria-label={tr(language, "regionFilter", "Region")}>
            <button type="button" role="radio" aria-checked={region === "all"} className={region === "all" ? "on" : ""} onClick={() => setRegion("all")}>{tr(language, "all", "All")}</button>
            {REGIONS.map((r) => <button key={r} type="button" role="radio" aria-checked={region === r} className={region === r ? "on" : ""} onClick={() => setRegion(r)}>{r}</button>)}
          </div>
        </div>
      </div>

      {/* Key numbers (max 5 in SIMPLE mode) */}
      <section className="stats ds-stats sp-stats ws-stats" aria-label={tr(language, "statsAria", "Key numbers")}>
        <KpiCard accent label={tr(language, "kpi1", "TODO KPI")} value={L(total)} note={tr(language, "kpi1Note", "TODO note")} />
        <KpiCard label={tr(language, "kpi2", "Entities")} value={L(list.length)} note={tr(language, "kpi2Note", "TODO note")} />
        <KpiCard label={tr(language, "kpi3", "Largest")} value={ranked[0] ? L(ranked[0].value) : "—"} note={ranked[0]?.name ?? "—"} />
      </section>

      <StudyFacts facts={facts} language={language} />

      {card("bars", \`A · \${tr(language, "barEyebrow", "Ranking")}\`, tr(language, "barTitle", "TODO chart title"), tr(language, "barLead", "TODO: what the bars show; copper rows are highlighted."),
        <BarChartCard rows={barRows} colors={["var(--accent)"]} fmt={L} ariaLabel={tr(language, "barAria", "TODO bar chart description")} hint={tr(language, "barHint", "Hover or focus a row for details.")} />)}
${mapCard}
      {card("table", \`\${tr(language, "tableEyebrow", "Every row")}\`, tr(language, "tableTitle", "All {n}, sortable and searchable", { n: L(ROWS.length) }),
        tr(language, "tableLead", "TODO: what each column means. Copper rows are highlighted."),
        <DataTable rows={ROWS} columns={columns} rowKey={(r) => r.id} language={language} sort={{ key: "value" }}
          search={(r) => r.name} filters={filters} highlight={(r) => HIGHLIGHT.has(r.id)} />, true)}

      <DayQuestions language={language} v={{ n: ROWS.length }} />

      <section className="card takeaways">
        <h2>{tr(language, "takeawaysTitle", "What the data says")}</h2>
        <ul>
          <li><strong>{tr(language, "t1Head", "TODO.")}</strong> {tr(language, "t1", "TODO")}</li>
          <li><strong>{tr(language, "t2Head", "TODO.")}</strong> {tr(language, "t2", "TODO")}</li>
          <li><strong>{tr(language, "t3Head", "TODO.")}</strong> {tr(language, "t3", "TODO")}</li>
        </ul>
      </section>

      <DayQuality language={language} v={{ n: ROWS.length }} />

      {/* Footer: method, attribution */}
      <section className="method lp-method">
        <h2>{tr(language, "methodTitle", "Method & sources")}</h2>
        <div className="method__text">
          <p>{tr(language, "method1", "TODO: where the data comes from, what it measures and what it does not, and any modelling assumption. Data captured on {d}.", { d: fmtDate(CAPTURED_AT, language) })}</p>
        </div>
        <p className="method__sources">{tr(language, "sources", "Attribution")}: TODO source (license)</p>
        <DaySources checkedOn={fmtDate(CAPTURED_AT, language)} language={language} />
      </section>
    </div>
  );
}
`);

write(join(dir, "SPEC.md"), `# Día ${NNN} · ${title}

Modo: ${[1, 2, 3, 4].includes(new Date(`${date}T12:00:00`).getDay()) ? "SENCILLO (lunes–jueves)" : "COMPLETO (viernes–domingo)"} · fecha ${date} · tema: ${topic}

## Enfoque
TODO: disciplina experta y las 3 preguntas de investigación.

## Generalización
TODO: el caso → todos los casos del mundo; caso destacado (México / EE. UU. / Sonora–Arizona).

## KPIs
TODO (máximo 5 en modo sencillo).

## Fuentes y licencias
TODO: institución, URL, licencia, fecha de descarga.

## Referencias
TODO: 3–6 con DOI verificado en Crossref y doi.org.

## Modelo de datos
\`data/${folder}/day-${NNN}.json\`: \`{ capturedAt, rows: Row[] }\` (ver \`data.ts\`).

## Gráficos
| Id | Gráfico | Pregunta que responde |
|---|---|---|
| A | Barras (top 20) | TODO |${withMap ? "\n| B | Globo 3D | TODO |" : ""}
| — | Tabla (ordenar, buscar, filtrar, páginas) | Todas las filas |

## Modo familia (3 datos)
TODO

## Backlog
- [ ] TODO
`);

/* ---------- registration ---------- */
let index = readFileSync(INDEX, "utf8");
const imports = [...index.matchAll(/^import .*from "\.\/day-[^"]+";$/gm)];
const lastImport = imports[imports.length - 1];
index = index.slice(0, lastImport.index + lastImport[0].length) + `\nimport ${Comp} from "./${folder}/${Comp}.tsx";` + index.slice(lastImport.index + lastImport[0].length);
// Add the component at the end of the COMPONENTS map (the map may be followed by other declarations such as USES_HOME).
const before = index;
index = index.replace(/(const COMPONENTS = \{[\s\S]*?)\n\};/, `$1\n  ${/^[a-z]+$/.test(slug) ? slug : `"${slug}"`}: ${Comp},\n};`);
if (index === before) { console.error("✗ could not find the COMPONENTS map in src/days/index.js"); process.exit(1); }
writeFileSync(INDEX, index);
console.log("  ~ src/days/index.js");

let registry = readFileSync(REGISTRY, "utf8");
const entry = `  {
    day: ${n},
    slug: "${slug}",
    date: "${date}",
    title: ${JSON.stringify(title)},
    summary: "TODO one or two sentences with the key numbers.",
    topic: ${JSON.stringify(topic)},
    tags: ["React", "TypeScript"],
    source: "TODO source names",
    preview: "assets/img/lab-day-${NNN}.svg",
    previewLight: "assets/img/lab-day-${NNN}-light.svg",
    previewAlt: "TODO preview description from the real data.",
  },
];`;
registry = registry.replace(/\n\];\s*$/, `\n${entry}\n`);
writeFileSync(REGISTRY, registry);
console.log("  ~ ../assets/daily-data-lab-days.js");

console.log(`
Next:
  1. Write scripts/day-${NNN}/build.mjs (helpers in scripts/lib/data.mjs), then: npm run day -- ${n}
     (builds data/${folder}/day-${NNN}.json and the preview images with scripts/lib/preview.mjs).
  2. Fill every TODO in src/days/${folder}/ and the registry entry; add translations (npm run check:days lists missing keys).
  3. Fill the TODOs in scripts/day-${NNN}/preview.mjs; translations under labDays.${slug} in assets/i18n.js,
     README table row, and the cross-day insight (assets/daily-data-lab-insights.js).
  4. npm run build (it runs check:days first and stops on any TODO or missing translation).`);
