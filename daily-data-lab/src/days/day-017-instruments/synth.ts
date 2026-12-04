// Day 017 sound simulations: one short synthesized example for each way of making sound (chart D), made in the browser
// with the Web Audio API. They illustrate the physics (a plucked string decays, a bowed string sustains, a bell has
// inharmonic partials), they are NOT recordings of any instrument, and the page says so next to the buttons.
// Every voice is a pure function returning samples, so it is deterministic and testable (scripts/day-017/test-synth.mjs).
import type { Sound } from "./data";

export const RATE = 22050;
const TAU = Math.PI * 2;

/** Karplus–Strong plucked string. First draft by the local model (small profile) from a written spec; the input clamps the
 *  spec asked for were missing and were added by hand. */
export function karplusStrong(sampleRate: number, freq: number, seconds: number, decay: number, brightness: number, seed: number): Float32Array {
  decay = Math.min(1, Math.max(0, decay));
  brightness = Math.min(1, Math.max(0, brightness));
  const N = Math.max(0, Math.round(sampleRate * Math.max(0, seconds)));
  const P = Math.max(2, Math.round(sampleRate / Math.max(1, freq)));
  let a = seed >>> 0;
  const noise = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const line = new Float32Array(P);
  for (let i = 0; i < P; i++) line[i] = noise() * 2 - 1;
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const idx = i % P, next = (idx + 1) % P;
    out[i] = line[idx];
    line[idx] = decay * (brightness * line[idx] + (1 - brightness) * 0.5 * (line[idx] + line[next]));
  }
  return normalise(out);
}

function normalise(x: Float32Array, peak = 1): Float32Array {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i] = (x[i] / m) * peak;
  return x;
}
/** Attack–release envelope: linear attack, flat, linear release. */
const env = (t: number, dur: number, attack: number, release: number) => Math.min(1, t / attack, Math.max(0, (dur - t) / release));
function noiseGen(seed: number) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2147483648 - 1; };
}
/** Sum of harmonics with amplitudes amp(k, t) and gentle vibrato. */
function additive(freq: number, dur: number, amp: (k: number, t: number) => number, harmonics: number, vib = 0, envelope = (t: number) => env(t, dur, 0.08, 0.25)) {
  const n = Math.round(dur * RATE), out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, f = freq * (1 + vib * Math.sin(TAU * 5.5 * t));
    phase += (TAU * f) / RATE;
    let s = 0;
    for (let k = 1; k <= harmonics; k++) { if (freq * k > RATE / 2.2) break; s += amp(k, t) * Math.sin(k * phase); }
    out[i] = s * envelope(t);
  }
  return normalise(out, 0.9);
}

/** Samples of one simulated example for each way of making sound. */
export function voice(kind: Sound): Float32Array {
  const dur = 1.8;
  switch (kind) {
    case "plucked": return normalise(karplusStrong(RATE, 196, dur, 0.996, 0.1, 7), 0.9); // a G string, plucked
    case "struckString": { // two slightly detuned strings struck by a hammer: brighter attack, faster decay
      const a = karplusStrong(RATE, 262, dur, 0.993, 0.5, 11), b = karplusStrong(RATE, 262.6, dur, 0.993, 0.5, 12);
      return normalise(a.map((v, i) => v + b[i]), 0.9);
    }
    case "bowed": return additive(196, dur, (k) => 1 / k ** 1.1, 30, 0.006, (t) => env(t, dur, 0.18, 0.3)); // sawtooth-like, sustained
    case "edge": { // flute: nearly sinusoidal plus breath noise
      const tone = additive(523, dur, (k) => [0, 1, 0.25, 0.08, 0.03][k] ?? 0, 4, 0.004);
      const rnd = noiseGen(3); let lp = 0;
      return normalise(tone.map((v, i) => { lp += 0.08 * (rnd() - lp); return v + 0.35 * lp * env(i / RATE, dur, 0.08, 0.25); }), 0.9);
    }
    case "reed": return additive(233, dur, (k) => (k % 2 ? 1 / k : 0.04 / k), 25, 0.003); // clarinet-like: odd harmonics
    case "lips": // a didjeridu-like drone: low buzz whose brightness pulses with the breath
      return additive(73, dur, (k, t) => (0.6 + 0.4 * Math.sin(TAU * 1.6 * t)) ** (k * 0.25) / k ** 0.9, 40, 0, (t) => env(t, dur, 0.12, 0.3));
    case "struck": { // bell: inharmonic partials, each with its own decay (after Risset)
      const P = [[0.56, 1, 1.8], [0.92, 0.67, 1.2], [1.19, 1, 1], [1.71, 1.8, 0.8], [2, 2.67, 0.6], [2.74, 1.67, 0.5], [3, 1.46, 0.45], [3.76, 1.33, 0.35], [4.07, 1.33, 0.3]];
      const n = Math.round(dur * RATE), out = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / RATE; out[i] = P.reduce((s, [r, a, d]) => s + a * Math.exp(-t / d) * Math.sin(TAU * 440 * r * t), 0) * Math.min(1, t / 0.002); }
      return normalise(out, 0.9);
    }
    case "shaken": { // rattle: four shakes of filtered noise
      const n = Math.round(dur * RATE), out = new Float32Array(n), rnd = noiseGen(5);
      let prev = 0;
      for (let i = 0; i < n; i++) {
        const t = i / RATE, local = t % 0.42, x = rnd();
        out[i] = (x - prev) * Math.exp(-local / 0.05) * (t < 1.68 ? 1 : 0); prev = x;
      }
      return normalise(out, 0.8);
    }
    case "pluckedIdio": { // mbira tine: fundamental plus a quickly fading high partial
      const n = Math.round(dur * RATE), out = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / RATE; out[i] = (Math.sin(TAU * 392 * t) * Math.exp(-t / 0.7) + 0.5 * Math.sin(TAU * 392 * 6.27 * t) * Math.exp(-t / 0.06)) * Math.min(1, t / 0.003); }
      return normalise(out, 0.9);
    }
    case "drum": { // membrane: pitch falls as the skin relaxes, plus the stick's click
      const n = Math.round(dur * RATE), out = new Float32Array(n), rnd = noiseGen(9);
      let phase = 0;
      for (let i = 0; i < n; i++) { const t = i / RATE, f = 60 + 70 * Math.exp(-t / 0.08); phase += (TAU * f) / RATE; out[i] = Math.sin(phase) * Math.exp(-t / 0.45) + 0.4 * rnd() * Math.exp(-t / 0.015); }
      return normalise(out, 0.9);
    }
    default: return new Float32Array(Math.round(0.2 * RATE));
  }
}

let ctx: AudioContext | null = null;
let current: AudioBufferSourceNode | null = null;
/** Play one simulated voice (stops any other); resolves when it ends. Browsers allow sound only after a click or tap. */
export function playVoice(kind: Sound): Promise<void> {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return Promise.resolve();
  ctx ??= new AC();
  void ctx.resume();
  current?.stop();
  const data = voice(kind), buf = ctx.createBuffer(1, data.length, RATE);
  buf.getChannelData(0).set(data);
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  gain.gain.value = 0.6;
  src.buffer = buf; src.connect(gain).connect(ctx.destination); src.start();
  current = src;
  return new Promise((resolve) => { src.onended = () => { if (current === src) current = null; resolve(); }; });
}
export function stopVoice() { current?.stop(); current = null; }
