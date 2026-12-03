// Lab home: every study in one table (the kit's DataTable): search, topic, year and month filters, sortable columns and
// pages. Click a row (or its title) to open the study. Newest first.
import { useMemo } from "react";
import { dayText, localeFor, t } from "../../assets/i18n.js";
import { DAYS } from "./days/index.js";
import { archiveCopy } from "./archive-copy.js";
import DataTable, { filterFrom } from "./days/kit/DataTable";

const pad = (n) => String(n).padStart(3, "0");

export default function StudyArchive({ language }) {
  const copy = archiveCopy(language);
  const rows = useMemo(() => {
    const formatDate = new Intl.DateTimeFormat(localeFor(language), { dateStyle: "medium", timeZone: "UTC" });
    return DAYS.map((day) => ({
      day,
      title: dayText(language, day.slug, "title", day.title),
      summary: dayText(language, day.slug, "summary", day.summary),
      topic: dayText(language, day.slug, "topic", day.topic),
      tags: day.tags.map((tag) => t(language, `labTags.${tag}`, tag)).join(", "),
      dateLabel: formatDate.format(new Date(day.date)),
    }));
  }, [language]);
  const columns = useMemo(() => [
    { key: "num", label: copy.colDay, numeric: true, value: (r) => r.day.day, text: (r) => pad(r.day.day),
      render: (r) => <span className="archive__num">{pad(r.day.day)}</span> },
    { key: "date", label: copy.colDate, value: (r) => r.day.date,
      render: (r) => <time dateTime={r.day.date}>{r.dateLabel}</time> },
    { key: "title", label: copy.colStudy, header: true, value: (r) => r.title, text: (r) => `${r.summary} ${r.tags}`,
      render: (r) => <a className="archive__title" href={`#/day/${r.day.day}`}>{r.title}</a> },
    { key: "topic", label: copy.topic, value: (r) => r.topic, filter: true },
    { key: "source", label: copy.colSource, value: (r) => r.day.source },
  ], [copy]);
  // Year, then month ("2026-12" → "diciembre de 2026"), newest month first rather than alphabetical.
  const filters = useMemo(() => {
    const formatMonth = new Intl.DateTimeFormat(localeFor(language), { month: "long", year: "numeric", timeZone: "UTC" });
    const months = [...new Set(rows.map((r) => r.day.date.slice(0, 7)))].sort().reverse();
    return [
      filterFrom(rows, "year", copy.year, (r) => r.day.date.slice(0, 4), undefined, language),
      { key: "month", label: copy.month, test: (r, v) => r.day.date.slice(0, 7) === v,
        options: months.map((value) => ({ value, label: formatMonth.format(new Date(`${value}-01T00:00:00Z`)) })) },
    ];
  }, [rows, copy, language]);
  return (
    <section className="archive" aria-labelledby="archive-title">
      <h2 id="archive-title" tabIndex={-1}>{copy.archive}</h2>
      <DataTable rows={rows} columns={columns} rowKey={(r) => r.day.day} language={language} sort={{ key: "num" }} pageSize={10} filters={filters}
        onRowClick={(r) => { location.hash = `#/day/${r.day.day}`; }} className="archive__table" />
    </section>
  );
}
