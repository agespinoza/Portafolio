// The one table format of the Daily Data Lab: every table searches, filters, sorts and pages the same way.
// Sortable columns (missing values last), a search box over every text column, filter menus built from columns
// marked `filter`, pages with a rows-per-page choice, highlighted and clickable rows, an optional rank column, and an
// optional toolbar slot (downloads, modes). Interface text in all seven site languages (drafted by the local model,
// reviewed by hand).
import { type ReactNode, useEffect, useId, useMemo, useState } from "react";
import { getLanguage, localeFor } from "../../../../assets/i18n.js";

export interface Column<T> {
  key: string;
  label: string;
  /** Right-aligned, sorted high → low first. */
  numeric?: boolean;
  /** Value used to sort (and shown when there is no `render`). null/undefined sort last. */
  value?: (row: T) => string | number | null | undefined;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  /** Extra text the search box looks in for this column (default: the value when it is text). */
  text?: (row: T) => string;
  /** Add a filter menu for this column: true uses the value; a function gives the category of each row. */
  filter?: true | ((row: T) => string | null | undefined);
  /** Label of a filter option (default: the option itself). */
  filterLabel?: (v: string) => string;
  /** Render as a row header (<th scope="row">). */
  header?: boolean;
}
export interface Filter<T> {
  key: string;
  label: string;
  options: { value: string; label: string }[];
  test: (row: T, value: string) => boolean;
}
export interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  language: string;
  /** Column to sort by at first; default: the first numeric column, high → low. null keeps the given order. */
  sort?: { key: string; asc?: boolean } | null;
  /** Text the search box looks in (default: every text column plus `text`). */
  search?: (row: T) => string;
  /** Extra filters besides those built from columns marked `filter`. */
  filters?: Filter<T>[];
  /** Show a # column with the position in the current order. */
  rank?: boolean;
  /** Extra controls in the toolbar (downloads, modes). */
  toolbar?: ReactNode;
  className?: string;
  /** Rows per page; 0 shows every row. */
  pageSize?: number;
  highlight?: (row: T) => boolean;
  /** Rows that stay visible on every page (after the page's rows) when they match the search and filters. */
  pin?: (row: T) => boolean;
  selected?: string | number | null;
  onRowClick?: (row: T) => void;
  caption?: string;
}

/** Filter menu from the distinct values of a field, sorted by their label. */
export function filterFrom<T>(rows: T[], key: string, label: string, get: (row: T) => string | null | undefined,
  labelOf: (v: string) => string = (v) => v, language = "en"): Filter<T> {
  const values = [...new Set(rows.map(get).filter((v): v is string => v != null && v !== ""))];
  const options = values.map((v) => ({ value: v, label: labelOf(v) })).sort((a, b) => a.label.localeCompare(b.label, localeFor(language)));
  return { key, label, options, test: (row, value) => get(row) === value };
}

type UI = Record<"search" | "searchHint" | "all" | "showing" | "prev" | "next" | "page" | "perPage" | "everything" | "noRows" | "clear" | "sortBy", string>;
const UI_TEXT: Record<string, UI> = {
  en: { search: "Search", searchHint: "Search the table", all: "All", showing: "{from}–{to} of {n}", prev: "Previous", next: "Next", page: "Page {p} of {pages}", perPage: "Rows per page", everything: "All rows", noRows: "No rows match these filters.", clear: "Clear filters", sortBy: "Sort by {col}" },
  es: { search: "Buscar", searchHint: "Buscar en la tabla", all: "Todos", showing: "{from}–{to} de {n}", prev: "Anterior", next: "Siguiente", page: "Página {p} de {pages}", perPage: "Filas por página", everything: "Todas las filas", noRows: "No hay filas que coincidan con estos filtros.", clear: "Limpiar filtros", sortBy: "Ordenar por {col}" },
  pt: { search: "Pesquisar", searchHint: "Pesquisar na tabela", all: "Todos", showing: "{from}–{to} de {n}", prev: "Anterior", next: "Próxima", page: "Página {p} de {pages}", perPage: "Linhas por página", everything: "Todas as linhas", noRows: "Nenhuma linha corresponde a estes filtros.", clear: "Limpar filtros", sortBy: "Ordenar por {col}" },
  fr: { search: "Rechercher", searchHint: "Rechercher dans le tableau", all: "Tous", showing: "{from}–{to} sur {n}", prev: "Précédent", next: "Suivant", page: "Page {p} sur {pages}", perPage: "Lignes par page", everything: "Toutes les lignes", noRows: "Aucune ligne ne correspond à ces filtres.", clear: "Effacer les filtres", sortBy: "Trier par {col}" },
  it: { search: "Cerca", searchHint: "Cerca nella tabella", all: "Tutti", showing: "{from}–{to} di {n}", prev: "Precedente", next: "Successiva", page: "Pagina {p} di {pages}", perPage: "Righe per pagina", everything: "Tutte le righe", noRows: "Nessuna riga corrisponde a questi filtri.", clear: "Azzera i filtri", sortBy: "Ordina per {col}" },
  ja: { search: "検索", searchHint: "表を検索", all: "すべて", showing: "{n}件中 {from}–{to}", prev: "前へ", next: "次へ", page: "{p} / {pages} ページ", perPage: "1ページの行数", everything: "すべての行", noRows: "この条件に一致する行はありません。", clear: "絞り込みを解除", sortBy: "{col}で並べ替え" },
  zh: { search: "搜索", searchHint: "在表格中搜索", all: "全部", showing: "第 {from}–{to} 行，共 {n} 行", prev: "上一页", next: "下一页", page: "第 {p} 页，共 {pages} 页", perPage: "每页行数", everything: "全部行", noRows: "没有符合这些筛选条件的行。", clear: "清除筛选", sortBy: "按{col}排序" },
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const PAGE_SIZES = [10, 25, 50, 100];

export default function DataTable<T>({ rows, columns, rowKey, language, sort, search, filters: extra = [], pageSize = 25, highlight, pin, selected, onRowClick, caption, rank, toolbar, className }: DataTableProps<T>) {
  const ui = UI_TEXT[getLanguage(language)] ?? UI_TEXT.en;
  const locale = localeFor(language);
  const id = useId();
  const firstNum = columns.find((c) => c.numeric && c.sortable !== false) ?? columns[0];
  const [key, setKey] = useState(sort === null ? "" : sort?.key ?? firstNum.key);
  const [asc, setAsc] = useState(sort?.asc ?? !(columns.find((c) => c.key === (sort?.key ?? firstNum.key))?.numeric));
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [size, setSize] = useState(pageSize);
  const [page, setPage] = useState(0);

  const col = columns.find((c) => c.key === key);
  const valueOf = (c: Column<T>, r: T) => (c.value ? c.value(r) : (r as Record<string, unknown>)[c.key] as string | number | null | undefined);
  const textOf = search ?? ((r: T) => columns.map((c) => { const v = valueOf(c, r); return `${typeof v === "string" ? v : ""} ${c.text?.(r) ?? ""}`; }).join(" "));
  const filters = useMemo(() => [
    ...columns.filter((c) => c.filter).map((c) => filterFrom(rows, c.key, c.label,
      typeof c.filter === "function" ? c.filter : (r: T) => { const v = valueOf(c, r); return v == null ? null : String(v); }, c.filterLabel, language)),
    ...extra,
  ], [rows, columns, extra, language]);
  const filtered = useMemo(() => {
    // Accent- and case-insensitive: "méx" finds "Mexico".
    const fold = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase(locale);
    const q = fold(query.trim());
    return rows.filter((r) => (!q || fold(textOf(r)).includes(q))
      && filters.every((f) => !chosen[f.key] || f.test(r, chosen[f.key])));
  }, [rows, query, chosen, filters, textOf, locale]);
  const sorted = useMemo(() => {
    const tie = columns[0];
    if (!col) return filtered;
    return [...filtered].sort((a, b) => {
      const x = valueOf(col, a), y = valueOf(col, b);
      if (x == null || y == null) return x == null && y == null ? 0 : x == null ? 1 : -1; // missing values last
      const c = typeof x === "string" || typeof y === "string" ? String(x).localeCompare(String(y), locale) : x - y;
      return (asc ? c : -c) || String(valueOf(tie, a) ?? "").localeCompare(String(valueOf(tie, b) ?? ""), locale);
    });
  }, [filtered, col, asc, locale]);
  const pages = size ? Math.max(1, Math.ceil(sorted.length / size)) : 1;
  useEffect(() => setPage(0), [query, chosen, key, asc, size, rows.length]);
  const p = Math.min(page, pages - 1);
  const shown = size ? sorted.slice(p * size, (p + 1) * size) : sorted;
  const pinned = pin ? sorted.filter((r) => pin(r) && !shown.includes(r)) : [];
  const from = sorted.length ? p * (size || sorted.length) + 1 : 0, to = from ? from + shown.length - 1 : 0;
  const active = query !== "" || Object.values(chosen).some(Boolean);

  const sortOn = (c: Column<T>) => {
    if (c.key === key) setAsc(!asc);
    else { setKey(c.key); setAsc(!c.numeric); }
  };

  return (
    <div className={`dt${className ? ` ${className}` : ""}`}>
      {(
        <div className="dt__bar">
          <label className="dt__field dt__search">
            <span className="mono">{ui.search}</span>
            <input type="search" value={query} placeholder={`${ui.search}…`} aria-label={ui.searchHint} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {filters.map((f) => (
            <label key={f.key} className="dt__field">
              <span className="mono">{f.label}</span>
              <select value={chosen[f.key] ?? ""} onChange={(e) => setChosen({ ...chosen, [f.key]: e.target.value })}>
                <option value="">{ui.all}</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          ))}
          <button type="button" className="dt__clear" disabled={!active} onClick={() => { setQuery(""); setChosen({}); }}>{ui.clear}</button>
          {toolbar && <div className="dt__tools">{toolbar}</div>}
        </div>
      )}
      <div className="lp-table-wrap">
        <table className="lp-table dt__table" aria-describedby={`${id}-count`}>
          {caption && <caption className="sr">{caption}</caption>}
          <thead><tr>
            {rank && <th scope="col" className="num">#</th>}
            {columns.map((c) => (
              <th key={c.key} scope="col" className={c.numeric ? "num" : undefined} aria-sort={c.key === key ? (asc ? "ascending" : "descending") : "none"}>
                {c.sortable === false ? c.label : (
                  <button type="button" className="dt__sort" title={fill(ui.sortBy, { col: c.label })} onClick={() => sortOn(c)}>
                    {c.label}<span aria-hidden="true">{c.key === key ? (asc ? " ↑" : " ↓") : ""}</span>
                  </button>
                )}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {[...shown, ...pinned].map((r, i) => {
              const k = rowKey(r);
              const cls = [highlight?.(r) || pinned.includes(r) ? "dt__row--hl" : "", i === shown.length && pinned.length ? "dt__row--pin" : "", selected != null && k === selected ? "on" : "", onRowClick ? "dt__row--click" : ""].filter(Boolean).join(" ");
              return (
                <tr key={k} className={cls || undefined} tabIndex={onRowClick ? 0 : undefined} aria-selected={onRowClick ? k === selected : undefined}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  onKeyDown={onRowClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onRowClick(r); } } : undefined}>
                  {rank && <td className="num dt__rank">{sorted.indexOf(r) + 1}</td>}
                  {columns.map((c) => {
                    const v = valueOf(c, r);
                    const body = c.render ? c.render(r) : v == null ? "—" : typeof v === "number" ? v.toLocaleString(locale) : v;
                    return c.header
                      ? <th key={c.key} scope="row" className={c.numeric ? "num" : undefined}>{body}</th>
                      : <td key={c.key} className={c.numeric ? "num" : undefined}>{body}</td>;
                  })}
                </tr>
              );
            })}
            {!shown.length && <tr><td colSpan={columns.length + (rank ? 1 : 0)} className="dt__empty">{ui.noRows}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="dt__foot">
        <span id={`${id}-count`} className="mono" aria-live="polite">{fill(ui.showing, { from: from.toLocaleString(locale), to: to.toLocaleString(locale), n: sorted.length.toLocaleString(locale) })}</span>
        {(
          <label className="dt__field dt__size">
            <span className="mono">{ui.perPage}</span>
            <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
              <option value={0}>{ui.everything}</option>
            </select>
          </label>
        )}
        {(
          <nav className="dt__pager" aria-label={fill(ui.page, { p: p + 1, pages })}>
            <button type="button" className="dt__btn" disabled={p === 0} onClick={() => setPage(p - 1)}>← {ui.prev}</button>
            <span className="mono">{fill(ui.page, { p: p + 1, pages })}</span>
            <button type="button" className="dt__btn" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>{ui.next} →</button>
          </nav>
        )}
      </div>
    </div>
  );
}
