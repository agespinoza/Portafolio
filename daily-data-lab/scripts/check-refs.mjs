// Check every DOI reference of the Daily Data Lab against Crossref (npm run check:refs; needs the network).
// For each { text, doi } in a day's REFS: the DOI must resolve in Crossref, and the citation text must contain the
// first author's family name, the year, and most of the title words. Datasets registered only with DataCite
// (e.g. 4TU, Zenodo) are checked at doi.org instead.
// Usage: node scripts/check-refs.mjs [--day N]
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { LAB, crossref, fetchRetry } from "./lib/data.mjs";

const args = process.argv.slice(2);
const only = args.includes("--day") ? Number(args[args.indexOf("--day") + 1]) : null;
const DAYS = join(LAB, "src/days");
const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[\u2010-\u2015\u2212]/g, "-").toLowerCase();
const words = (s) => fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 3);

let bad = 0, total = 0;
for (const d of readdirSync(DAYS).filter((x) => /^day-\d{3}-/.test(x)).sort()) {
  const n = Number(d.slice(4, 7));
  if (only != null && n !== only) continue;
  const refs = [];
  for (const f of readdirSync(join(DAYS, d)).filter((x) => /\.(tsx?|jsx?)$/.test(x) && !x.startsWith("messages"))) {
    for (const m of readFileSync(join(DAYS, d, f), "utf8").matchAll(/\{\s*text:\s*"((?:[^"\\]|\\.)*)",\s*doi:\s*"([^"]+)"/g)) refs.push({ text: m[1].replace(/\\"/g, '"'), doi: m[2] });
  }
  if (!refs.length) continue;
  console.log(`Day ${String(n).padStart(3, "0")} · ${refs.length} DOI reference(s)`);
  for (const r of refs) {
    total++;
    const meta = await crossref(r.doi);
    if (!meta) {
      let ok = false;
      try { ok = (await fetchRetry(`https://doi.org/api/handles/${r.doi}`, { retries: 1 })).ok; } catch { /* not found */ }
      console.log(`  ${ok ? "✓" : "✗"} ${r.doi} ${ok ? "(doi.org; not in Crossref, e.g. a DataCite dataset)" : "does not resolve"}`);
      if (!ok) bad++;
      continue;
    }
    const t = fold(r.text), problems = [];
    const first = meta.authors[0];
    if (first && !t.includes(fold(first).split(/\s+/).pop())) problems.push(`first author "${first}" not in the citation`);
    if (meta.year && !t.includes(String(meta.year)) && !t.includes(String(meta.year - 1)) && !t.includes(String(meta.year + 1))) problems.push(`year ${meta.year} not in the citation`);
    const tw = words(meta.title), hit = tw.filter((w) => t.includes(w)).length;
    if (tw.length && hit / tw.length < 0.6) problems.push(`title differs: "${meta.title}"`);
    console.log(`  ${problems.length ? "✗" : "✓"} ${r.doi}${problems.length ? ` · ${problems.join("; ")}` : ""}`);
    if (problems.length) bad++;
  }
}
console.log(`\n${total - bad}/${total} DOI references match.`);
process.exit(bad ? 1 : 0);
