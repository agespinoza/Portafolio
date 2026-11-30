// Day 013 panels: a cumulative step line (scripts by Unicode version), the glyph samples of the six highlighted
// scripts, and the sortable table of every script. Bars, donuts and the scatter reuse Day 006's charts.
import { useEffect, useMemo, useState } from "react";
import { type Region, type Script, type ScriptType, type Status, TYPE_COLOR, glyph } from "./data";
import { tr, num, big, year } from "./text";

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
type Key = "name" | "type" | "status" | "originYear" | "region" | "charCount" | "unicodeVersion" | "users";
const verKey = (v: string | null) => (v ? v.split(".").reduce((a, x, i) => a + Number(x) * (i ? 1 : 100), 0) : Infinity);
export function ScriptsTable({ list, selected, onPick, language }: { list: Script[]; selected: string | null; onPick: (code: string) => void; language: string }) {
  const [key, setKey] = useState<Key>("users");
  const [asc, setAsc] = useState(false);
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const rows = useMemo(() => {
    const val = (s: Script): number | string => {
      switch (key) {
        case "name": return s.name;
        case "type": return typeLabel(s.type, language);
        case "status": return s.status;
        case "region": return regionLabel(s.region, language);
        case "originYear": return s.originYear ?? (asc ? Infinity : -Infinity);
        case "unicodeVersion": return verKey(s.unicodeVersion) === Infinity ? (asc ? Infinity : -Infinity) : verKey(s.unicodeVersion);
        case "users": return s.users ?? -1;
        default: return s.charCount;
      }
    };
    const f = q.trim().toLowerCase();
    return list.filter((s) => !f || s.name.toLowerCase().includes(f) || s.code.toLowerCase().includes(f))
      .sort((a, b) => { const x = val(a), y = val(b); const c = typeof x === "string" ? x.localeCompare(String(y), language) : x - (y as number); return asc ? c : -c; });
  }, [list, key, asc, q, language]);
  const shown = all || q ? rows : rows.slice(0, 40);
  const head = (k: Key, label: string, isNum = false) => (
    <th scope="col" className={isNum ? "num" : undefined} aria-sort={key === k ? (asc ? "ascending" : "descending") : "none"}>
      <button type="button" className="ws-sort" onClick={() => { if (key === k) setAsc(!asc); else { setKey(k); setAsc(k === "name" || k === "originYear" || k === "unicodeVersion"); } }}>
        {label}{key === k ? (asc ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );
  return (
    <div>
      <label className="ws-search"><span className="mono">{tr(language, "search", "Find a script")}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr(language, "searchPh", "Name or ISO 15924 code")} />
      </label>
      <div className="lp-table-wrap">
        <table className="lp-table ws-table">
          <thead><tr>
            {head("name", tr(language, "colName", "Script"))}
            {head("type", tr(language, "colType", "Type"))}
            {head("status", tr(language, "colStatus", "Status"))}
            {head("originYear", tr(language, "colOrigin", "Origin"), true)}
            {head("region", tr(language, "colRegion", "Region of origin"))}
            {head("charCount", tr(language, "colChars", "Characters"), true)}
            {head("unicodeVersion", tr(language, "colVersion", "Unicode"), true)}
            {head("users", tr(language, "colUsers", "Readers (CLDR est.)"), true)}
          </tr></thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.code} className={s.code === selected ? "ws-row--on" : undefined} onClick={() => onPick(s.code)}>
                <td><span className="ws-dot" style={{ background: TYPE_COLOR[s.type] }} aria-hidden="true" />{s.name} <span className="mono ws-faint">{s.code}</span></td>
                <td>{typeLabel(s.type, language)}{s.typeSource === "editorial" ? " *" : ""}</td>
                <td>{statusLabel(s.status, language)}</td>
                <td className="num">{s.originYear == null ? "—" : `${s.originPrecision === "century" || s.originPrecision === "millennium" ? "c. " : ""}${year(s.originYear, language)}`}</td>
                <td>{regionLabel(s.region, language)}</td>
                <td className="num">{s.encoded ? num(s.charCount, language) : tr(language, "notEncoded", "not encoded")}</td>
                <td className="num">{s.unicodeVersion ? `${s.unicodeVersion} (${s.unicodeYear})` : "—"}</td>
                <td className="num">{s.users ? big(s.users, language) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lp-small">
        {tr(language, "tableNote", "{n} of {t} scripts shown. * Type set editorially where Wikidata gives none. Readers are CLDR-based estimates: people are counted once per language they read, so a bilingual reader counts in two scripts.", { n: shown.length, t: rows.length })}
        {!q && rows.length > 40 && <> <button type="button" className="ws-more" onClick={() => setAll(!all)}>{all ? tr(language, "showLess", "Show 40") : tr(language, "showAll", "Show all {n}", { n: rows.length })}</button></>}
      </p>
    </div>
  );
}
