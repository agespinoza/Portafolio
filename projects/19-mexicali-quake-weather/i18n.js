// Language for the Mexicali Earthquakes and Weather page. Follows the portfolio convention (?lang=xx, English by default):
// shared site strings from assets/i18n.js win, then this page's messages.js, then the English
// fallback written next to each call.
import { LANGUAGES, LANGUAGE_NAMES, getLanguage, languageFromSearch, localeFor, t } from '../../assets/i18n.js?v=20261122b';
import { MESSAGES } from './messages.js?v=20261128a';

export { LANGUAGES, LANGUAGE_NAMES, localeFor };
export const language = getLanguage(languageFromSearch(window.location.search));
export const locale = localeFor(language);

/** Console string: tr('kpi.latest', 'Latest earthquake'). */
export const tr = (key, fallback, values) =>
    t(language, `eqw.${key}`, MESSAGES[language]?.[key] ?? fallback, values);

/** Shared portfolio string, such as the navigation labels. */
export const site = (key, fallback) => t(language, key, fallback);

/** Adds ?lang= to a portfolio URL so the reader stays in the chosen language. */
export function withLang(href) {
    const [path, hash] = href.split('#');
    const query = language === 'en' ? '' : `?lang=${language}`;
    return `${path}${query}${hash ? `#${hash}` : ''}`;
}

export const num = (value, digits = 0) => Number.isFinite(value)
    ? value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';
export const pct = (value, digits = 1) => Number.isFinite(value)
    ? value.toLocaleString(locale, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';
/** Date and time in the city's own time zone (falls back to the reader's). */
export function dateTime(ms, options, timeZone) {
    try { return new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(ms); }
    catch { return new Intl.DateTimeFormat(locale, options).format(ms); }
}
const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
/** "5 minutes ago", "yesterday"… in the reader's language. */
export function ago(ms) {
    const minutes = (ms - Date.now()) / 6e4;
    if (Math.abs(minutes) < 60) return relative.format(Math.round(minutes), 'minute');
    const hours = minutes / 60;
    if (Math.abs(hours) < 48) return relative.format(Math.round(hours), 'hour');
    return relative.format(Math.round(hours / 24), 'day');
}

/** Translates every element marked with data-i18n (text) or data-i18n-aria (aria-label). */
export function translatePage() {
    document.documentElement.lang = locale;
    document.title = tr('page.title', document.title);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = tr('page.description', description.content);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && language !== 'en') canonical.href = `${canonical.href.split('?')[0]}?lang=${language}`;
    for (const node of document.querySelectorAll('[data-i18n]')) {
        const key = node.dataset.i18n;
        node.textContent = key.startsWith('site:') ? site(key.slice(5), node.textContent.trim()) : tr(key, node.textContent.trim());
    }
    for (const node of document.querySelectorAll('[data-i18n-aria]')) {
        const key = node.dataset.i18nAria;
        const current = node.getAttribute('aria-label') || '';
        node.setAttribute('aria-label', key.startsWith('site:') ? site(key.slice(5), current) : tr(key, current));
    }
    for (const node of document.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = tr(node.dataset.i18nPlaceholder, node.placeholder);
    for (const node of document.querySelectorAll('[data-portfolio-link]')) node.href = withLang(node.getAttribute('href'));
}
