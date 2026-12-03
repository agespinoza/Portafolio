// Checks every Daily Data Lab day before a build (npm run check:days; also part of npm run build):
//  1. registered in src/days/index.js and in ../assets/daily-data-lab-days.js;
//  2. every literal key in tr(language, "key", …) has a translation in all six languages of the day's MESSAGES;
//  3. no Spanish decimal comma ("10,5") in the Spanish messages (es-MX uses a decimal point);
//  4. no leftover "TODO" in the day's folder, its registry entry or its preview images (left by npm run new-day);
//  5. both preview images exist (assets/img/lab-day-NNN.svg and -light.svg);
//  6. no hand-written <table>: every table is the kit's DataTable (search, filters, sort, pages);
//  7. the day is in USES_HOME (src/days/index.js) exactly when its code highlights the visitor's country, so the
//     "Your country" picker shows only on studies where it changes something.
// Days after BASELINE_DAY fail the build on any problem; earlier days only print warnings, unless --strict.
// Usage: node scripts/check-days.mjs [--strict] [--day N]
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const HERE = dirname(fileURLToPath(import.meta.url));
const LAB = join(HERE, "..");
const DAYS_DIR = join(LAB, "src/days");
const LANGS = ["es", "pt", "fr", "it", "ja", "zh"];
const BASELINE_DAY = 15; // days up to here were published before this check existed
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const only = args.includes("--day") ? Number(args[args.indexOf("--day") + 1]) : null;

const index = readFileSync(join(DAYS_DIR, "index.js"), "utf8");
const usesHome = new Set((index.match(/USES_HOME = new Set\(\[([^\]]*)\]/)?.[1] ?? "").split(",").map(Number).filter(Boolean));
const HOME_API = /\b(highlightSet|useHome|homeName|homeCountry|getHome)\b/;
const registry = readFileSync(join(LAB, "../assets/daily-data-lab-days.js"), "utf8");
const { t: siteT } = await import(pathToFileURL(join(LAB, "../assets/i18n.js")).href);
/** The day's translator namespace, from makeTr("ns", MESSAGES) or dayText("ns", MESSAGES) outside Research.tsx. */
function namespaceOf(dir) {
  for (const f of readdirSync(dir)) {
    if (!/\.(tsx?|jsx?)$/.test(f) || /^(messages|Research)/.test(f)) continue;
    const m = readFileSync(join(dir, f), "utf8").match(/(?:makeTr|dayText)\(\s*["']([\w-]+)["']/);
    if (m) return m[1];
  }
  return null;
}
const tmp = mkdtempSync(join(tmpdir(), "lab-check-"));

/** Load a day's MESSAGES by bundling its messages file (TypeScript or JavaScript) with esbuild. */
async function loadMessages(dir) {
  const file = ["messages.ts", "messages.js"].map((f) => join(dir, f)).find(existsSync);
  if (!file) return null;
  const out = join(tmp, `${Math.random().toString(36).slice(2)}.mjs`);
  await build({ entryPoints: [file], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
  return (await import(pathToFileURL(out).href)).MESSAGES ?? null;
}
/** Literal keys used with the day's translator: tr(language, "key", …). Template keys (`x_${y}`) are skipped. */
function usedKeys(dir) {
  const keys = new Set();
  const walk = (d) => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(tsx?|jsx?)$/.test(f.name) && !/^messages/.test(f.name) && f.name !== "Research.tsx") {
        for (const m of readFileSync(p, "utf8").matchAll(/\btr\(\s*language\s*,\s*(["'])([\w.-]+)\1/g)) keys.add(m[2]);
      }
    }
  };
  walk(dir);
  return keys;
}
function hasTodo(dir) {
  const hits = [];
  const walk = (d) => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(tsx?|jsx?|md)$/.test(f.name) && /\bTODO\b/.test(readFileSync(p, "utf8"))) hits.push(f.name);
    }
  };
  walk(dir);
  return hits;
}

let failed = 0, warned = 0;
const dirs = readdirSync(DAYS_DIR).filter((d) => /^day-\d{3}-/.test(d)).sort();
for (const d of dirs) {
  const n = Number(d.slice(4, 7));
  if (only != null && n !== only) continue;
  const dir = join(DAYS_DIR, d);
  const problems = [];
  const folderRef = `./${d}/`;
  if (!index.includes(folderRef)) problems.push(`not imported in src/days/index.js`);
  const slugs = [...registry.matchAll(/day:\s*(\d+),\s*\n?\s*slug:\s*"([^"]+)"/g)].map((m) => [Number(m[1]), m[2]]);
  const entry = slugs.find(([k]) => k === n);
  if (!entry) problems.push(`no entry with day: ${n} in assets/daily-data-lab-days.js`);
  else {
    const start = registry.indexOf(`slug: "${entry[1]}"`), block = registry.slice(start, registry.indexOf("\n  }", start));
    if (/\bTODO\b/.test(block)) problems.push(`TODO left in its assets/daily-data-lab-days.js entry`);
  }
  for (const suffix of ["", "-light"]) {
    const img = join(LAB, `../assets/img/lab-day-${String(n).padStart(3, "0")}${suffix}.svg`);
    if (!existsSync(img)) { if (n > BASELINE_DAY || !suffix) problems.push(`preview assets/img/lab-day-${String(n).padStart(3, "0")}${suffix}.svg missing (npm run day -- ${n})`); }
    else if (/\bTODO\b/.test(readFileSync(img, "utf8"))) problems.push(`TODO left in preview lab-day-${String(n).padStart(3, "0")}${suffix}.svg`);
  }
  // Every table uses the shared DataTable (search, filters, sort, pages); a hand-written <table> is not allowed.
  const rawTables = readdirSync(dir).filter((f) => /\.(tsx|jsx)$/.test(f) && /<table[\s>]/.test(readFileSync(join(dir, f), "utf8")));
  if (rawTables.length) problems.push(`hand-written <table> in ${rawTables.join(", ")}: use DataTable from ../kit`);
  const homeFiles = readdirSync(dir).filter((f) => /\.(tsx?|jsx?)$/.test(f) && HOME_API.test(readFileSync(join(dir, f), "utf8")));
  if (homeFiles.length && !usesHome.has(n)) problems.push(`highlights the visitor's country (${homeFiles.join(", ")}) but is not in USES_HOME in src/days/index.js`);
  if (!homeFiles.length && usesHome.has(n)) problems.push(`in USES_HOME but never uses the visitor's country: remove it so the "Your country" picker is hidden`);
  const todos = hasTodo(dir);
  if (todos.length) problems.push(`TODO left in ${todos.join(", ")}`);
  const messages = await loadMessages(dir);
  if (!messages) problems.push("no messages.ts/messages.js exporting MESSAGES");
  else {
    const keys = usedKeys(dir), ns = namespaceOf(dir);
    // Shared site translations (assets/i18n*.js, key "ns.key") count too: the translator checks them first.
    const inSite = (lang, k) => ns != null && siteT(lang, `${ns}.${k}`, "\u0000") !== "\u0000";
    for (const lang of LANGS) {
      const missing = [...keys].filter((k) => !(messages[lang] && k in messages[lang]) && !inSite(lang, k));
      if (missing.length) problems.push(`${lang}: ${missing.length} missing (${missing.slice(0, 8).join(", ")}${missing.length > 8 ? ", …" : ""})`);
    }
    const commas = Object.entries(messages.es ?? {}).filter(([, v]) => /(^|[^\d,])\d+,\d{1,2}(?!\d)/.test(String(v)));
    if (commas.length) problems.push(`es: decimal comma in ${commas.map(([k]) => k).slice(0, 6).join(", ")}`);
  }
  if (!problems.length) continue;
  const fatal = strict || n > BASELINE_DAY;
  console.log(`${fatal ? "✗" : "!"} Day ${String(n).padStart(3, "0")} (${d})`);
  for (const p of problems) console.log(`    ${p}`);
  if (fatal) failed++; else warned++;
}
rmSync(tmp, { recursive: true, force: true });
if (failed) { console.log(`\n${failed} day(s) not ready to publish.`); process.exit(1); }
console.log(warned ? `Days checked; ${warned} earlier day(s) have warnings (not blocking).` : "All days ready: registered, translated, no TODO.");
