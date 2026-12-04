// Tests for the Day 017 sound simulations (src/days/day-017-instruments/synth.ts), bundled with esbuild into a temp file.
//   node --test scripts/day-017/test-synth.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const out = join(mkdtempSync(join(tmpdir(), "synth-")), "synth.mjs");
const { outputFiles } = buildSync({ entryPoints: [new URL("../../src/days/day-017-instruments/synth.ts", import.meta.url).pathname], bundle: true, format: "esm", write: false, platform: "node" });
writeFileSync(out, outputFiles[0].text);
const { karplusStrong, voice, RATE } = await import(out);

const rms = (x, a, b) => Math.sqrt(x.slice(a, b).reduce((s, v) => s + v * v, 0) / (b - a));

test("Karplus–Strong: length, peak 1, deterministic, clamps", () => {
  const a = karplusStrong(22050, 196, 1, 0.996, 0.1, 7), b = karplusStrong(22050, 196, 1, 0.996, 0.1, 7);
  assert.equal(a.length, 22050);
  assert.equal(Math.max(...a.map(Math.abs)), 1);
  assert.deepEqual(a, b);
  assert.equal(karplusStrong(22050, 196, -1, 2, -3, 1).length, 0);
  assert.ok(karplusStrong(22050, 0, 0.1, 1.5, 2, 1).every(Number.isFinite));
});

test("every voice: 1.8 s, finite, peak ≤ 0.9, not silent", () => {
  for (const k of ["plucked", "bowed", "struckString", "edge", "reed", "lips", "struck", "shaken", "pluckedIdio", "drum"]) {
    const x = voice(k);
    assert.equal(x.length, Math.round(1.8 * RATE), k);
    assert.ok(x.every(Number.isFinite), `${k} has NaN`);
    const peak = Math.max(...x.map(Math.abs));
    assert.ok(peak <= 0.9001 && peak > 0.5, `${k} peak ${peak}`);
  }
});

test("physics: plucked decays, bowed sustains", () => {
  const p = voice("plucked"), b = voice("bowed"), s = Math.round(0.3 * RATE), e = Math.round(1.2 * RATE), w = 2000;
  assert.ok(rms(p, e, e + w) < 0.5 * rms(p, s, s + w), "plucked string should fade");
  assert.ok(rms(b, e, e + w) > 0.8 * rms(b, s, s + w), "bowed string should sustain");
});
