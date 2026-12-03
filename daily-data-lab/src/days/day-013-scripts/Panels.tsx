// Day 013 panels: a cumulative step line (scripts by Unicode version), the glyph samples of the six highlighted
// scripts, and the sortable table of every script. Bars, donuts and the scatter reuse Day 006's charts.
import { useEffect, useState } from "react";
import { type Region, type Script, type ScriptType, type Status, TYPE_COLOR, glyph } from "./data";
import { tr, num, big, year } from "./text";
import { type Column, DataTable } from "../kit";

export { KpiCard } from "../day-005-endangered-languages/Panels";

export const typeLabel = (t: ScriptType, language: string) => tr(language, `type_${t}`, {
  alphabet: "Alphabet", abjad: "Abjad", abugida: "Abugida", syllabary: "Syllabary", logographic: "Logographic",
  featural: "Featural", undeciphered: "Undeciphered", unclassified: "Unclassified",
}[t]);
export const statusLabel = (s: Status, language: string) => tr(language, `status_${s}`, {
  living: "In modern use", historic: "Historic or not in customary use", unrated: "Not rated",
}[s]);
export const regionLabel = (r: Region | null, language: string) => (r == null ? tr(language, "regionUnknown", "Unknown") : tr(language, `reg_${r.replace(/ /g, "")}`, r));

/* ---------- cumulative step line ---------- */
export interface Step { x: string; year: number | null; y: number; added: number; readout: string }
export function StepLineCard({ steps, ariaLabel, hint, yLabel }: { steps: Step[]; ariaLabel: string; hint: string; yLabel: string }) {
  const [hover, setHover] = useState("");
  const W = 760, H = 280, L = 48, R = 16, T = 14, B = 46;
  const max = Math.max(1, ...steps.map((s) => s.y));
  const step = max > 100 ? 50 : max > 40 ? 20 : max > 10 ? 5 : 1;
  const top = Math.ceil(max / step) * step;
  const bw = (W - L - R) / steps.length;
  const sx = (i: number) => L + i * bw;
  const sy = (v: number) => H - B - (v / top) * (H - T - B);
  const d = steps.map((s, i) => `${i ? `L${sx(i).toFixed(1)},${sy(steps[i - 1].y).toFixed(1)}` : `M${sx(0).toFixed(1)},${sy(0).toFixed(1)}`}L${sx(i).toFixed(1)},${sy(s.y).toFixed(1)}L${sx(i + 1).toFixed(1)},${sy(s.y).toFixed(1)}`).join("");
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <figure className="chart fw-chart ws-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={ariaLabel}>
        {ticks.map((v) => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className="grid" /><text x={L - 8} y={sy(v) + 4} textAnchor="end" className="axis">{v}</text></g>)}
        <text x={14} y={(T + H - B) / 2} textAnchor="middle" className="axis" transform={`rotate(-90 14 ${(T + H - B) / 2})`}>{yLabel}</text>
        <path d={d} className="ws-step" />
        {steps.map((s, i) => (
          <g key={s.x} tabIndex={0} role="img" aria-label={s.readout} className="fw-pt"
            onMouseEnter={() => setHover(s.readout)} onMouseLeave={() => setHover("")} onFocus={() => setHover(s.readout)} onBlur={() => setHover("")}>
            <rect x={sx(i)} y={T} width={bw} height={H - T - B} className="ws-hit" />
            {s.added > 0 && <circle cx={sx(i) + bw / 2} cy={sy(s.y)} r={3.2} className="ws-step__pt" />}
            {(i % 2 === 0 || i === steps.length - 1) && <text x={sx(i) + bw / 2} y={H - B + 14} textAnchor="middle" className="axis">{s.x}</text>}
            {(i % 4 === 0 || i === steps.length - 1) && s.year && <text x={sx(i) + bw / 2} y={H - B + 28} textAnchor="middle" className="axis ws-faint">{s.year}</text>}
          </g>
        ))}
      </svg>
      <p className="readout" aria-live="polite">{hover || hint}</p>
    </figure>
  );
}

/* ---------- glyph samples (Noto fonts, subset to the six characters) ---------- */
const NOTO: Record<string, string> = {
  Xsux: "Noto Sans Cuneiform", Egyp: "Noto Sans Egyptian Hieroglyphs", Hani: "Noto Sans SC",
  Arab: "Noto Naskh Arabic", Latn: "Noto Serif", Brai: "Noto Sans Symbols 2",
};
/** Loads each Noto family from Google Fonts with text= so only the one sample glyph is downloaded. */
function useNotoSubset(list: Script[]) {
  useEffect(() => {
    const id = "ws-noto";
    if (typeof document === "undefined" || document.getElementById(id)) return;
    const fam = list.filter((s) => NOTO[s.code]).map((s) => `family=${NOTO[s.code].replace(/ /g, "+")}`).join("&");
    const text = encodeURIComponent(list.map(glyph).join(""));
    const link = document.createElement("link");
    link.id = id; link.rel = "stylesheet"; link.href = `https://fonts.googleapis.com/css2?${fam}&text=${text}&display=swap`;
    document.head.appendChild(link);
  }, [list]);
}
export function GlyphSamplesCard({ list, active, onPick, language }: { list: Script[]; active: ScriptType | "all"; onPick: (code: string) => void; language: string }) {
  useNotoSubset(list);
  return (
    <div className="ws-glyphs" role="list">
      {list.map((s) => {
        const g = glyph(s), cp = `U+${s.sample}`;
        const dim = active !== "all" && s.type !== active;
        return (
          <button key={s.code} type="button" role="listitem" className={`ws-glyph${dim ? " ws-glyph--dim" : ""}`} onClick={() => onPick(s.code)}
            aria-label={tr(language, "glyphAria", "{name}: sample character {cp}, {type}, {chars} characters in Unicode since {v}", { name: s.name, cp, type: typeLabel(s.type, language), chars: num(s.charCount, language), v: s.unicodeVersion ?? "—" })}>
            <span className="ws-glyph__g" style={{ fontFamily: `"${NOTO[s.code]}", var(--serif), serif` }} dir={s.rtl ? "rtl" : undefined} aria-hidden="true">{g}</span>
            <span className="ws-glyph__name">{s.name}</span>
            <span className="mono ws-glyph__meta">{cp} · {typeLabel(s.type, language)}</span>
            <span className="ws-glyph__meta">{year(s.originYear, language)} → Unicode {s.unicodeVersion} ({s.unicodeYear})</span>
            <span className="ws-glyph__meta">{s.users ? tr(language, "glyphUsers", "≈ {u} readers (CLDR estimate)", { u: big(s.users, language) }) : tr(language, "glyphNoUsers", "no CLDR population")}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- sortable table ---------- */
const verKey = (v: string | null) => (v ? v.split(".").reduce((a, x, i) => a + Number(x) * (i ? 1 : 100), 0) : Infinity);
export function ScriptsTable({ list, selected, onPick, language }: { list: Script[]; selected: string | null; onPick: (code: string) => void; language: string }) {
  const columns: Column<Script>[] = [
    { key: "name", label: tr(language, "colName", "Script"), header: true, text: (s) => s.code,
      render: (s) => <><span className="ws-dot" style={{ background: TYPE_COLOR[s.type] }} aria-hidden="true" />{s.name} <span className="mono ws-faint">{s.code}</span></> },
    { key: "type", label: tr(language, "colType", "Type"), value: (s) => typeLabel(s.type, language), filter: true,
      render: (s) => `${typeLabel(s.type, language)}${s.typeSource === "editorial" ? " *" : ""}` },
    { key: "status", label: tr(language, "colStatus", "Status"), value: (s) => statusLabel(s.status, language), filter: true },
    { key: "originYear", label: tr(language, "colOrigin", "Origin"), numeric: true,
      render: (s) => (s.originYear == null ? "—" : `${s.originPrecision === "century" || s.originPrecision === "millennium" ? "c. " : ""}${year(s.originYear, language)}`) },
    { key: "region", label: tr(language, "colRegion", "Region of origin"), value: (s) => regionLabel(s.region, language), filter: true },
    { key: "charCount", label: tr(language, "colChars", "Characters"), numeric: true, value: (s) => (s.encoded ? s.charCount : null),
      render: (s) => (s.encoded ? num(s.charCount, language) : tr(language, "notEncoded", "not encoded")) },
    { key: "unicodeVersion", label: tr(language, "colVersion", "Unicode"), numeric: true, value: (s) => (s.unicodeVersion ? verKey(s.unicodeVersion) : null),
      render: (s) => (s.unicodeVersion ? `${s.unicodeVersion} (${s.unicodeYear})` : "—") },
    { key: "users", label: tr(language, "colUsers", "Readers (CLDR est.)"), numeric: true, value: (s) => s.users || null, render: (s) => (s.users ? big(s.users, language) : "—") },
  ];
  return (
    <div>
      <DataTable rows={list} columns={columns} rowKey={(s) => s.code} language={language} sort={{ key: "users" }} selected={selected} onRowClick={(s) => onPick(s.code)} />
      <p className="lp-small">{tr(language, "tableNote", "{n} of {t} scripts shown. * Type set editorially where Wikidata gives none. Readers are CLDR-based estimates: people are counted once per language they read, so a bilingual reader counts in two scripts.", { n: list.length, t: list.length })}</p>
    </div>
  );
}
