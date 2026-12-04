// Day 017 sounds: one open-licensed recording per instrument type, so readers can hear what an instrument sounds like.
// The Met publishes no audio, so recordings are of the instrument TYPE (a kora, a violin), never of the museum's object.
//  1. Wikidata: instrument types (Hornbostel–Sachs class P1762) with an audio file (P51) on Wikimedia Commons; English
//     label and aliases are used to match the museum's object names. Commons gives author, license and an MP3 transcode
//     (Safari cannot play Ogg Vorbis).
//  2. Hand-checked recordings for the instruments of the day that Commons lacks (Internet Archive, radio aporee field
//     recordings and others): each was listened to via its description and license page on 2026-12-04.
// Writes raw/day-017-instruments/sounds.json, read by build.mjs.   Run: node scripts/day-017/sounds.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { check, getJSON, rawDir, wikidata } from "../lib/data.mjs";

const RAW = rawDir("day-017-instruments");

/* ---------- 1. Wikidata + Commons ---------- */
const rows = await wikidata(`SELECT ?i ?label (GROUP_CONCAT(DISTINCT ?alias; separator="|") AS ?aliases) (SAMPLE(?audio) AS ?file) WHERE {
  ?i wdt:P1762 ?hs ; wdt:P51 ?audio ; rdfs:label ?label . FILTER(LANG(?label) = "en")
  OPTIONAL { ?i skos:altLabel ?alias . FILTER(LANG(?alias) = "en") }
} GROUP BY ?i ?label`, join(RAW, "wikidata-audio.json"));
const fileOf = (url) => decodeURIComponent(url.split("/Special:FilePath/")[1] ?? "").replace(/_/g, " ");
const titles = [...new Set(rows.map((r) => fileOf(r.file)).filter(Boolean))];

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const info = new Map();
for (let i = 0; i < titles.length; i += 40) {
  const batch = titles.slice(i, i + 40).map((t) => `File:${t}`).join("|");
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=videoinfo&viprop=url|extmetadata|derivatives|size&titles=${encodeURIComponent(batch)}`;
  const json = await getJSON(url, join(RAW, `commons-audio-${i / 40}.json`));
  for (const p of Object.values(json.query?.pages ?? {})) {
    const v = p.videoinfo?.[0];
    if (!v) continue;
    const md = v.extmetadata ?? {};
    const mp3 = (v.derivatives ?? []).find((d) => /audio\/mpeg/.test(d.type))?.src ?? (/\.mp3$/i.test(v.url) ? v.url : null);
    info.set(p.title.replace(/^File:/, ""), {
      mp3, src: v.url, page: v.descriptionurl, seconds: v.duration ? Math.round(v.duration) : null,
      artist: strip(md.Artist?.value) || "unknown", license: strip(md.LicenseShortName?.value), licenseUrl: md.LicenseUrl?.value ?? null,
      nonFree: /\bNC\b|\bND\b|non-?commercial|no ?deriv/i.test(md.LicenseShortName?.value ?? ""),
    });
  }
}

const sounds = [];
for (const r of rows) {
  const f = fileOf(r.file), m = info.get(f);
  // Only well-known free licenses (public domain, CC0, CC BY, CC BY-SA, GFDL); anything unusual is left out.
  if (!m || !m.mp3 || m.nonFree || !/^(public domain|cc0|cc by(-sa)? [\d.]+( [a-z]{2})?|gfdl [\d.]+)$/i.test(m.license)) continue;
  const names = [r.label, ...(r.aliases ? r.aliases.split("|") : [])].map((s) => s.toLowerCase().trim()).filter((s) => s.length >= 3);
  sounds.push({ key: r.i, label: r.label, names: [...new Set(names)], mp3: m.mp3, page: m.page, artist: m.artist, license: m.license, licenseUrl: m.licenseUrl, seconds: m.seconds, source: "Wikimedia Commons" });
}

/* ---------- 2. Hand-checked recordings for the instruments of the day ---------- */
const IA = (id, file) => `https://archive.org/download/${id}/${encodeURIComponent(file)}`;
const CURATED = [
  { key: "kora", label: "kora", names: ["kora"], mp3: IA("aporee_73110_85351", "MarseilleMarcheBOUBA.mp3"), page: "https://archive.org/details/aporee_73110_85351",
    artist: "Bouba Kouyaté (kora), recorded by Jean-François Cavro, Marseille 2026 (radio aporee)", license: "Public Domain Mark 1.0", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", seconds: 302, source: "Internet Archive" },
  { key: "didjeridu", label: "didjeridu", names: ["didjeridu", "didgeridoo", "yidaki"], mp3: IA("aporee_4392_5764", "didge.mp3"), page: "https://archive.org/details/aporee_4392_5764",
    artist: "Didgeridoo player in a pedestrian underpass, St. Gallen 2009, recorded for radio aporee", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", seconds: 50, source: "Internet Archive" },
  { key: "shamisen", label: "shamisen", names: ["shamisen", "samisen"], mp3: IA("DebutIIPreviewVihnTran", "Debut II Preview - Vihn Tran.mp3"), page: "https://archive.org/details/DebutIIPreviewVihnTran",
    artist: "Vihn Tran (shamisen), Debut II preview by Ernesto Mora-Lua, 2010", license: "Public Domain Mark 1.0", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", seconds: 276, source: "Internet Archive" },
];
for (const c of CURATED) {
  const i = sounds.findIndex((s) => s.names.some((n) => c.names.includes(n)));
  if (i >= 0) sounds.splice(i, 1);
  sounds.push(c);
}

check(sounds.some((s) => s.names.includes("charango")), "the charango recording from Wikidata is missing");
writeFileSync(join(RAW, "sounds.json"), JSON.stringify(sounds, null, 1));
console.log(`✓ ${sounds.length} instrument types with a recording (${sounds.filter((s) => s.source === "Wikimedia Commons").length} from Commons, ${CURATED.length} hand-checked)`);
