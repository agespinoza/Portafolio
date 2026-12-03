// Build one day's data and previews: npm run day -- 16 [--data-only | --preview-only]
// Runs scripts/day-NNN/build.mjs (writes data/<folder>/day-NNN.json) and then scripts/day-NNN/preview.mjs
// (writes ../assets/img/lab-day-NNN.svg and -light.svg), stopping at the first error.
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const LAB = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const n = Number(args.find((a) => /^\d+$/.test(a)));
if (!n) { console.error("Usage: npm run day -- <day number> [--data-only | --preview-only]"); process.exit(1); }
const NNN = String(n).padStart(3, "0");
const steps = [
  ...(args.includes("--preview-only") ? [] : ["build.mjs"]),
  ...(args.includes("--data-only") ? [] : ["preview.mjs"]),
];
for (const step of steps) {
  const file = join(LAB, `scripts/day-${NNN}/${step}`);
  if (!existsSync(file)) { console.error(`✗ scripts/day-${NNN}/${step} does not exist`); process.exit(1); }
  console.log(`▶ scripts/day-${NNN}/${step}`);
  const r = spawnSync(process.execPath, [file], { cwd: LAB, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
