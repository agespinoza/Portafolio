import { LANGUAGES, LANGUAGE_NAMES, ago, dateTime, language, localeFor, num, site, tr, translatePage } from './i18n.js?v=20261128e';

const $ = selector => document.querySelector(selector);
const SVG = 'http://www.w3.org/2000/svg';
const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value);
    }
    node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
    return node;
};
const svg = (tag, attrs = {}, ...children) => {
    const node = document.createElementNS(SVG, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.append(...children.flat().filter(Boolean));
    return node;
};

const DAY = 864e5;
const REFRESH_MS = 5 * 60 * 1000;
const PAGE_SIZE = 20;
// Cities in earthquake country. Names: English, then only the languages where the name differs
// (order: es, ja, it, fr, pt, zh). Countries are named by the browser (Intl.DisplayNames) in every language.
const N = (en, es, ja, it, fr, pt, zh) => ({ en, es: es || en, ja, it: it || en, fr: fr || en, pt: pt || en, zh });
const C = (id, region, cc, tz, lat, lon, name) => ({ id, region, cc, tz, lat, lon, names: name });
const PRESETS = [
    C('mexicali', 'americas', 'MX', 'America/Tijuana', 32.6245, -115.4523, N('Mexicali', '', 'メヒカリ', '', '', '', '墨西卡利')),
    C('tijuana', 'americas', 'MX', 'America/Tijuana', 32.5149, -117.0382, N('Tijuana', '', 'ティフアナ', '', '', '', '蒂华纳')),
    C('hermosillo', 'americas', 'MX', 'America/Hermosillo', 29.0729, -110.9559, N('Hermosillo', '', 'エルモシージョ', '', '', '', '埃莫西约')),
    C('cdmx', 'americas', 'MX', 'America/Mexico_City', 19.4326, -99.1332, N('Mexico City', 'Ciudad de México', 'メキシコシティ', 'Città del Messico', 'Mexico', 'Cidade do México', '墨西哥城')),
    C('oaxaca', 'americas', 'MX', 'America/Mexico_City', 17.0732, -96.7266, N('Oaxaca', '', 'オアハカ', '', '', '', '瓦哈卡')),
    C('acapulco', 'americas', 'MX', 'America/Mexico_City', 16.8531, -99.8237, N('Acapulco', '', 'アカプルコ', '', '', '', '阿卡普尔科')),
    C('la', 'americas', 'US', 'America/Los_Angeles', 34.0522, -118.2437, N('Los Angeles', 'Los Ángeles', 'ロサンゼルス', '', '', '', '洛杉矶')),
    C('sf', 'americas', 'US', 'America/Los_Angeles', 37.7749, -122.4194, N('San Francisco', '', 'サンフランシスコ', '', '', 'São Francisco', '旧金山')),
    C('seattle', 'americas', 'US', 'America/Los_Angeles', 47.6062, -122.3321, N('Seattle', '', 'シアトル', '', '', '', '西雅图')),
    C('phoenix', 'americas', 'US', 'America/Phoenix', 33.4484, -112.074, N('Phoenix', '', 'フェニックス', '', '', '', '菲尼克斯')),
    C('anchorage', 'americas', 'US', 'America/Anchorage', 61.2181, -149.9003, N('Anchorage', '', 'アンカレッジ', '', '', '', '安克雷奇')),
    C('honolulu', 'americas', 'US', 'Pacific/Honolulu', 21.3069, -157.8583, N('Honolulu', '', 'ホノルル', '', '', '', '檀香山')),
    C('vancouver', 'americas', 'CA', 'America/Vancouver', 49.2827, -123.1207, N('Vancouver', '', 'バンクーバー', '', '', '', '温哥华')),
    C('sanjuan', 'americas', 'PR', 'America/Puerto_Rico', 18.4655, -66.1057, N('San Juan', '', 'サンフアン', '', '', '', '圣胡安')),
    C('portauprince', 'americas', 'HT', 'America/Port-au-Prince', 18.5944, -72.3074, N('Port-au-Prince', 'Puerto Príncipe', 'ポルトープランス', 'Port-au-Prince', '', 'Porto Príncipe', '太子港')),
    C('guatemala', 'americas', 'GT', 'America/Guatemala', 14.6349, -90.5069, N('Guatemala City', 'Ciudad de Guatemala', 'グアテマラシティ', 'Città del Guatemala', 'Guatemala', 'Cidade da Guatemala', '危地马拉城')),
    C('sansalvador', 'americas', 'SV', 'America/El_Salvador', 13.6929, -89.2182, N('San Salvador', '', 'サンサルバドル', '', '', '', '圣萨尔瓦多')),
    C('managua', 'americas', 'NI', 'America/Managua', 12.1364, -86.2514, N('Managua', '', 'マナグア', '', '', '', '马那瓜')),
    C('sanjose', 'americas', 'CR', 'America/Costa_Rica', 9.9281, -84.0907, N('San José', '', 'サンホセ', '', '', '', '圣何塞')),
    C('bogota', 'americas', 'CO', 'America/Bogota', 4.711, -74.0721, N('Bogotá', '', 'ボゴタ', '', '', '', '波哥大')),
    C('quito', 'americas', 'EC', 'America/Guayaquil', -0.1807, -78.4678, N('Quito', '', 'キト', '', '', '', '基多')),
    C('lima', 'americas', 'PE', 'America/Lima', -12.0464, -77.0428, N('Lima', '', 'リマ', '', '', '', '利马')),
    C('santiago', 'americas', 'CL', 'America/Santiago', -33.4489, -70.6693, N('Santiago', 'Santiago de Chile', 'サンティアゴ', '', '', '', '圣地亚哥')),
    C('mendoza', 'americas', 'AR', 'America/Argentina/Mendoza', -32.8895, -68.8458, N('Mendoza', '', 'メンドーサ', '', '', '', '门多萨')),
    C('tokyo', 'asia', 'JP', 'Asia/Tokyo', 35.6762, 139.6503, N('Tokyo', 'Tokio', '東京', '', '', 'Tóquio', '东京')),
    C('sendai', 'asia', 'JP', 'Asia/Tokyo', 38.2682, 140.8694, N('Sendai', '', '仙台', '', '', '', '仙台')),
    C('taipei', 'asia', 'TW', 'Asia/Taipei', 25.033, 121.5654, N('Taipei', 'Taipéi', '台北', '', 'Taipei', '', '台北')),
    C('manila', 'asia', 'PH', 'Asia/Manila', 14.5995, 120.9842, N('Manila', '', 'マニラ', '', 'Manille', '', '马尼拉')),
    C('jakarta', 'asia', 'ID', 'Asia/Jakarta', -6.2088, 106.8456, N('Jakarta', 'Yakarta', 'ジャカルタ', 'Giacarta', 'Jakarta', 'Jacarta', '雅加达')),
    C('chengdu', 'asia', 'CN', 'Asia/Shanghai', 30.5728, 104.0668, N('Chengdu', '', '成都', '', '', '', '成都')),
    C('kathmandu', 'asia', 'NP', 'Asia/Kathmandu', 27.7172, 85.324, N('Kathmandu', 'Katmandú', 'カトマンズ', '', 'Katmandou', 'Catmandu', '加德满都')),
    C('tehran', 'asia', 'IR', 'Asia/Tehran', 35.6892, 51.389, N('Tehran', 'Teherán', 'テヘラン', 'Teheran', 'Téhéran', 'Teerã', '德黑兰')),
    C('wellington', 'asia', 'NZ', 'Pacific/Auckland', -41.2865, 174.7762, N('Wellington', '', 'ウェリントン', '', '', '', '惠灵顿')),
    C('christchurch', 'asia', 'NZ', 'Pacific/Auckland', -43.5321, 172.6362, N('Christchurch', '', 'クライストチャーチ', '', '', '', '基督城')),
    C('istanbul', 'emea', 'TR', 'Europe/Istanbul', 41.0082, 28.9784, N('Istanbul', 'Estambul', 'イスタンブール', '', '', 'Istambul', '伊斯坦布尔')),
    C('athens', 'emea', 'GR', 'Europe/Athens', 37.9838, 23.7275, N('Athens', 'Atenas', 'アテネ', 'Atene', 'Athènes', 'Atenas', '雅典')),
    C('naples', 'emea', 'IT', 'Europe/Rome', 40.8518, 14.2681, N('Naples', 'Nápoles', 'ナポリ', 'Napoli', '', 'Nápoles', '那不勒斯')),
    C('lisbon', 'emea', 'PT', 'Europe/Lisbon', 38.7223, -9.1393, N('Lisbon', 'Lisboa', 'リスボン', 'Lisbona', 'Lisbonne', 'Lisboa', '里斯本')),
    C('reykjavik', 'emea', 'IS', 'Atlantic/Reykjavik', 64.1466, -21.9426, N('Reykjavík', '', 'レイキャビク', '', '', '', '雷克雅未克')),
    C('addis', 'emea', 'ET', 'Africa/Addis_Ababa', 9.03, 38.74, N('Addis Ababa', 'Adís Abeba', 'アディスアベバ', 'Addis Abeba', 'Addis-Abeba', 'Adis Abeba', '亚的斯亚贝巴')),
];
const REGIONS = [['americas', 'Americas'], ['asia', 'Asia and Oceania'], ['emea', 'Europe, Middle East and Africa']];
const countryName = (cc, lang = language) => {
    if (!cc) return '';
    try { return new Intl.DisplayNames([localeFor(lang)], { type: 'region' }).of(cc) || cc; } catch { return cc; }
};
const placeName = p => p.names ? (p.names[language] || p.names.en) : p.name;
const placeAdmin = p => p.names ? countryName(p.cc) : (p.admin || '');
/** First visit: the preset in the reader's own time zone, else one on the same continent. No location is asked for. */
function defaultPlace() {
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* keep empty */ }
    const exact = PRESETS.find(p => p.tz === zone);
    if (exact) return exact;
    const area = zone.split('/')[0];
    const fallback = { America: 'cdmx', Asia: 'tokyo', Europe: 'istanbul', Africa: 'addis', Atlantic: 'reykjavik', Pacific: 'wellington', Australia: 'wellington' }[area] || 'tokyo';
    return PRESETS.find(p => p.id === fallback);
}

const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } },
};

const state = {
    place: null, radius: 250, tab: 'near',
    wx: null, near: [], week: [], month: null, map: null, timer: null, loading: false,
    country: null, period: 7, rankMin: 4.5, page: 1, listView: '',
    compare: [], cmpMin: 2.5, cmpData: new Map(),
};
const validPlace = p => p && Number.isFinite(p.lat) && Number.isFinite(p.lon);
/** Saved places keep only an id for presets, so names follow the reader's language. */
const restorePlace = saved => validPlace(saved) ? (PRESETS.find(p => p.id === saved.id) || (saved.id ? null : saved)) : null;
{
    state.place = restorePlace(store.get('eqw-place')) || defaultPlace();
    const radius = store.get('eqw-radius');
    if ([100, 250, 500].includes(radius)) state.radius = radius;
    state.country = state.place.cc || 'US';
    const saved = store.get('eqw-compare');
    const list = Array.isArray(saved) ? saved.map(restorePlace).filter(Boolean) : [];
    state.compare = (list.length ? list : [state.place, ...['tokyo', 'santiago', 'la'].map(id => PRESETS.find(p => p.id === id))])
        .filter((p, i, all) => all.findIndex(o => placeKey(o) === placeKey(p)) === i).slice(0, 4);
    const min = store.get('eqw-compare-min');
    if ([2.5, 4, 4.5].includes(min)) state.cmpMin = min;
}
function placeKey(p) { return `${Number(p.lat).toFixed(3)},${Number(p.lon).toFixed(3)}`; }

// ---------- Navigation (same behaviour as the portfolio) ----------

function initNav() {
    const select = $('#language-select');
    select.replaceChildren(...LANGUAGES.map(code => el('option', { value: code, lang: localeFor(code) }, LANGUAGE_NAMES[code])));
    select.value = language;
    select.addEventListener('change', () => {
        const url = new URL(window.location.href);
        if (select.value === 'en') url.searchParams.delete('lang'); else url.searchParams.set('lang', select.value);
        window.location.assign(url.href);
    });
    const toggle = $('#nav-toggle');
    const links = $('#primary-links');
    const setOpen = open => {
        toggle.setAttribute('aria-expanded', String(open));
        links.classList.toggle('is-open', open);
        toggle.querySelector('.nav__toggle-label').textContent = open ? site('nav.close', 'Close menu') : site('nav.menu', 'Menu');
        toggle.querySelector('.nav__toggle-icon').textContent = open ? '×' : '☰';
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); } });
    document.addEventListener('click', event => { if (!$('#nav').contains(event.target) && toggle.getAttribute('aria-expanded') === 'true') setOpen(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 960) setOpen(false); });
}

// ---------- Helpers ----------

const tz = () => state.wx?.timezone;
const when = ms => dateTime(ms, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }, tz());
const mag = m => num(m, 1);
const km = value => tr('unit.km', '{n} km', { n: num(value) });
const deg = value => `${num(value)}°`;
const distance = (lat1, lon1, lat2, lon2) => {
    const r = Math.PI / 180;
    const a = Math.sin((lat2 - lat1) * r / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(a));
};
const toQuake = f => ({
    id: f.id, mag: f.properties.mag ?? 0, place: f.properties.place || tr('list.unnamed', 'Unnamed location'),
    t: f.properties.time, url: f.properties.url, depth: f.geometry.coordinates[2] ?? 0,
    lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0],
});
async function getJSON(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } finally { clearTimeout(timeout); }
}

const WMO = code => {
    const groups = [
        [[0], 'clear', 'Clear sky'], [[1], 'mainlyClear', 'Mainly clear'], [[2], 'partly', 'Partly cloudy'], [[3], 'overcast', 'Overcast'],
        [[45, 48], 'fog', 'Fog'], [[51, 53, 55], 'drizzle', 'Drizzle'], [[56, 57], 'freezingDrizzle', 'Freezing drizzle'],
        [[61], 'lightRain', 'Light rain'], [[63], 'rain', 'Rain'], [[65], 'heavyRain', 'Heavy rain'], [[66, 67], 'freezingRain', 'Freezing rain'],
        [[71, 73, 75], 'snow', 'Snow'], [[77], 'snowGrains', 'Snow grains'], [[80, 81, 82], 'showers', 'Rain showers'],
        [[85, 86], 'snowShowers', 'Snow showers'], [[95], 'storm', 'Thunderstorm'], [[96, 99], 'hail', 'Thunderstorm with hail'],
    ];
    const hit = groups.find(([codes]) => codes.includes(code));
    return hit ? tr(`wmo.${hit[1]}`, hit[2]) : '—';
};

// ---------- Controls ----------

function renderCityOptions() {
    const select = $('#city');
    const collator = new Intl.Collator(localeFor(language));
    const groups = REGIONS.map(([key, fallback]) => el('optgroup', { label: tr(`region.${key}`, fallback) },
        PRESETS.filter(p => p.region === key)
            .sort((a, b) => collator.compare(countryName(a.cc), countryName(b.cc)) || collator.compare(placeName(a), placeName(b)))
            .map(p => el('option', { value: p.id }, `${placeName(p)} · ${countryName(p.cc)}`))));
    if (!state.place.id) groups.unshift(el('option', { value: 'custom' }, [placeName(state.place), placeAdmin(state.place)].filter(Boolean).join(' · ')));
    select.replaceChildren(...groups);
    select.value = state.place.id || 'custom';
    $('#hero-place').textContent = [placeName(state.place), placeAdmin(state.place)].filter(Boolean).join(', ');
    const coverage = $('#coverage');
    coverage.hidden = !state.place.cc || state.place.cc === 'US';
    coverage.textContent = coverage.hidden ? '' : tr('coverage.note', 'Outside the United States, the USGS mostly records earthquakes of magnitude 4 and up, so small ones near {city} can be missing from the counts, the seismograph and the 30-day check. {country}’s national seismological service keeps the full record.', { city: placeName(state.place), country: countryName(state.place.cc) });
    const countries = new Set(PRESETS.map(p => p.cc)).size;
    $('#hero-note').textContent = tr('hero.note', 'Nothing here is simulated. Choose one of {n} cities in {c} countries, or search for any place in the world; the radius sets how far from the city earthquakes are counted.', { n: PRESETS.length, c: countries });
}

function setPlace(place) {
    state.place = place;
    store.set('eqw-place', place);
    if (place.cc) state.country = place.cc;
    renderCityOptions();
    loadAll();
}

/** City search box (Open-Meteo geocoding); onPick gets { name, admin, cc, lat, lon }. */
function wireSearch(form, input, results, onPick) {
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const query = input.value.trim();
        if (!query) return;
        results.hidden = false;
        results.replaceChildren(el('span', { class: 'search__msg' }, tr('search.searching', 'Searching…')));
        try {
            const geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=${language}&name=${encodeURIComponent(query)}`);
            const found = geo.results || [];
            if (!found.length) { results.replaceChildren(el('span', { class: 'search__msg' }, tr('search.none', 'No place found with that name.'))); return; }
            results.replaceChildren(...found.map(r => {
                const admin = [r.admin1, r.country].filter(Boolean).join(', ');
                return el('button', {
                    type: 'button', class: 'search__hit',
                    onclick: () => {
                        results.hidden = true;
                        input.value = '';
                        onPick({ name: r.name, admin, cc: r.country_code, lat: r.latitude, lon: r.longitude });
                    },
                }, el('strong', {}, r.name), el('span', {}, admin));
            }));
        } catch {
            results.replaceChildren(el('span', { class: 'search__msg' }, tr('search.failed', 'The search did not respond. Check your connection.')));
        }
    });
    document.addEventListener('click', event => { if (!form.contains(event.target)) results.hidden = true; });
}

function initControls() {
    renderCityOptions();
    $('#city').addEventListener('change', event => {
        const preset = PRESETS.find(p => p.id === event.target.value);
        if (preset) setPlace(preset);
    });
    $('#radius').value = String(state.radius);
    $('#radius').addEventListener('change', event => {
        state.radius = Number(event.target.value);
        store.set('eqw-radius', state.radius);
        loadAll();
    });
    $('#refresh').addEventListener('click', () => loadAll());

    wireSearch($('#search-form'), $('#search'), $('#search-results'), setPlace);
    wireSearch($('#cmp-search-form'), $('#cmp-search'), $('#cmp-search-results'), addCompare);
    $('#cmp-add').addEventListener('change', event => {
        const preset = PRESETS.find(p => p.id === event.target.value);
        if (preset) addCompare(preset);
    });
    $('#cmp-min').value = String(state.cmpMin);
    $('#cmp-min').addEventListener('change', event => {
        state.cmpMin = Number(event.target.value);
        store.set('eqw-compare-min', state.cmpMin);
        loadCompare();
    });
    $('#country').addEventListener('change', event => { state.country = event.target.value; renderList(); });
    $('#period').addEventListener('change', event => { state.period = Number(event.target.value); renderList(); });
    $('#rank-min').addEventListener('change', event => { state.rankMin = Number(event.target.value); renderList(); });

    $('#exag').addEventListener('input', event => {
        const value = Number(event.target.value);
        $('#exag-out').textContent = `×${value}`;
        state.map?.setExaggeration(value);
    });
    $('#spin').addEventListener('change', event => state.map?.setSpin(event.target.checked));
    $('#map-reset').addEventListener('click', () => state.map?.reset());
}

// ---------- Data ----------

async function loadAll() {
    if (state.loading) return;
    state.loading = true;
    clearTimeout(state.timer);
    $('#status').textContent = tr('status.loading', 'Updating…');
    const { lat, lon } = state.place;
    const since = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 19);
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,precipitation&hourly=temperature_2m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&past_days=30&forecast_days=6&timezone=auto`;
    const nearUrl = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${lat}&longitude=${lon}&maxradiuskm=${state.radius}&starttime=${since}&minmagnitude=1&orderby=time&limit=4000`;
    const weekUrl = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson';
    const [weather, near, week] = await Promise.allSettled([getJSON(weatherUrl), getJSON(nearUrl), getJSON(weekUrl)]);
    const failed = [];
    if (weather.status === 'fulfilled') state.wx = weather.value; else { state.wx = null; failed.push(tr('alert.weather', 'weather (Open-Meteo)')); }
    if (near.status === 'fulfilled') {
        state.near = near.value.features.map(toQuake).map(q => ({ ...q, km: distance(lat, lon, q.lat, q.lon), recent: q.t > Date.now() - 7 * DAY }));
    } else { state.near = []; failed.push(tr('alert.near', 'nearby earthquakes (USGS)')); }
    if (week.status === 'fulfilled') state.week = week.value.features.map(toQuake); else { state.week = []; failed.push(tr('alert.world', 'world earthquakes (USGS)')); }

    const alert = $('#alert');
    alert.hidden = !failed.length;
    alert.textContent = failed.length ? tr('alert.text', 'Could not load: {list}. Check your connection and press Refresh now.', { list: failed.join(', ') }) : '';

    renderKpis();
    renderMap();
    renderSeismograph();
    renderWeather();
    renderTest();
    state.month = null;
    renderList();
    loadCompare(true);
    $('#status').textContent = tr('status.updated', 'Updated {time} · refreshes every 5 minutes', {
        time: new Date().toLocaleTimeString(localeFor(language), { hour: 'numeric', minute: '2-digit' }),
    });
    state.loading = false;
    state.timer = setTimeout(loadAll, REFRESH_MS);
}

// ---------- KPIs ----------

function renderKpis() {
    const card = (labelText, value, note) => el('div', { class: 'kpi' },
        el('div', { class: 'kpi__label' }, labelText), el('div', { class: 'kpi__value' }, value), el('div', { class: 'kpi__note' }, note));
    const latest = state.near[0];
    const day = state.near.filter(q => q.t > Date.now() - DAY).length;
    const week = state.near.filter(q => q.recent);
    const strongest = week.reduce((best, q) => (!best || q.mag > best.mag ? q : best), null);
    const c = state.wx?.current;
    $('#kpis').replaceChildren(
        card(tr('kpi.latest', 'Latest earthquake nearby'),
            latest ? el('span', {}, `M ${mag(latest.mag)}`) : '—',
            latest ? tr('kpi.latestNote', '{ago} · {km} away · {depth} deep', { ago: ago(latest.t), km: km(latest.km), depth: km(latest.depth) })
                : tr('kpi.none', 'None within {r} km in 30 days', { r: state.radius })),
        card(tr('kpi.week', 'Earthquakes in 7 days'), num(week.length),
            tr('kpi.weekNote', '{n} in the last 24 hours · within {r} km', { n: num(day), r: state.radius })),
        card(tr('kpi.strongest', 'Strongest in 7 days'), strongest ? `M ${mag(strongest.mag)}` : '—',
            strongest ? `${strongest.place} · ${ago(strongest.t)}` : tr('kpi.quiet', 'A quiet week')),
        card(tr('kpi.temp', 'Temperature now'), c ? deg(c.temperature_2m) : '—',
            c ? `${WMO(c.weather_code)} · ${tr('wx.feels', 'feels like {t}', { t: deg(c.apparent_temperature) })}` : tr('kpi.noWeather', 'Weather not available')),
    );
}

// ---------- 3D map ----------

async function initMap() {
    const status = $('#map-status');
    try {
        const { createMap, magColor } = await import('./map3d.js?v=20261128e');
        state.magColor = magColor;
        state.map = createMap($('#map3d'), {
            onInteract: () => { $('#spin').checked = false; },
            onStatus: s => {
                status.hidden = s === 'ready';
                status.textContent = {
                    loading: tr('map.loading', 'Loading relief and map tiles…'),
                    partial: tr('map.partial', 'Some map tiles did not load; the earthquakes are still in place.'),
                    offline: tr('map.offline', 'Map tiles did not load. Earthquakes are drawn on a flat surface.'),
                }[s] || '';
            },
            onHover: (q, x, y) => {
                const tip = $('#map-tip');
                if (!q) { tip.hidden = true; return; }
                tip.replaceChildren(
                    el('div', { class: 'tooltip__title' }, `M ${mag(q.mag)} · ${q.place}`),
                    el('div', { class: 'tooltip__row' }, el('span', {}, tr('map.tipWhen', 'When')), el('strong', {}, `${ago(q.t)} · ${when(q.t)}`)),
                    el('div', { class: 'tooltip__row' }, el('span', {}, tr('map.tipDepth', 'Depth')), el('strong', {}, km(q.depth))),
                    el('div', { class: 'tooltip__row' }, el('span', {}, tr('map.tipDistance', 'From the city')), el('strong', {}, km(q.km))),
                );
                tip.hidden = false;
                const box = $('#map3d').getBoundingClientRect();
                tip.style.left = `${Math.min(x + 14, box.width - tip.offsetWidth - 8)}px`;
                tip.style.top = `${Math.min(y + 14, box.height - tip.offsetHeight - 8)}px`;
            },
        });
        $('#spin').checked = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        renderMap();
    } catch (error) {
        console.error(error);
        status.hidden = false;
        status.textContent = tr('map.noWebgl', 'The 3D map needs WebGL, which this browser did not provide. Everything else on the page works.');
    }
}

function renderMap() {
    const legend = [
        [0, tr('legend.m1', 'under M2')], [2, 'M2–3'], [3, 'M3–4'], [4, 'M4–5'], [5, tr('legend.m5', 'M5 and up')],
    ];
    if (state.magColor) {
        $('#map-legend').replaceChildren(
            ...legend.map(([m, text]) => el('li', {}, el('i', { class: 'dot', style: `background:${state.magColor(m + 0.5)}` }), text)),
            el('li', {}, el('i', { class: 'key key--ring' }), tr('legend.ring', '{r} km radius', { r: state.radius })),
            el('li', {}, el('i', { class: 'dot dot--faded' }), tr('legend.older', 'faded: 8–30 days ago')),
        );
    }
    state.map?.update({ center: state.place, radius: state.radius, quakes: state.near });
}

// ---------- Seismograph ----------

function renderSeismograph() {
    const W = 640, H = 200, mid = H * 0.52;
    const t1 = Date.now(), t0 = t1 - 7 * DAY;
    const quakes = state.near.filter(q => q.t >= t0);
    const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': tr('seis.aria', 'Earthquakes of the last 7 days as a seismograph strip') });
    root.append(svg('rect', { x: 0, y: 0, width: W, height: H - 22, rx: 8, class: 'seis-paper' }));
    for (let d = 1; d < 7; d++) root.append(svg('line', { x1: W * d / 7, x2: W * d / 7, y1: 6, y2: H - 28, class: 'grid' }));
    root.append(svg('line', { x1: 0, x2: W, y1: mid, y2: mid, class: 'seis-base' }));
    for (let d = 0; d < 7; d++) {
        const text = svg('text', { x: W * (d + 0.5) / 7, y: H - 6, 'text-anchor': 'middle', class: 'tick' });
        text.textContent = dateTime(t0 + d * DAY + DAY / 2, { weekday: 'short', day: 'numeric' }, tz());
        root.append(text);
    }
    for (const q of quakes) {
        const x = (q.t - t0) / (t1 - t0) * W;
        const h = Math.min(mid - 8, 4 + Math.max(0, q.mag) ** 2 * 4.2);
        const line = svg('line', { x1: x.toFixed(1), x2: x.toFixed(1), y1: (mid - h).toFixed(1), y2: (mid + h * 0.55).toFixed(1), class: q.mag >= 3 ? 'seis-strong' : 'seis-weak' });
        const title = svg('title');
        title.textContent = `M ${mag(q.mag)} · ${q.place} · ${when(q.t)}`;
        line.append(title);
        root.append(line);
    }
    $('#seis-chart').replaceChildren(root);
    $('#seis-meta').textContent = tr('seis.meta', '{n} earthquakes · M1 and up', { n: num(quakes.length) });
}

// ---------- Weather ----------

function renderWeather() {
    const w = state.wx;
    if (!w) { $('#wx-title').textContent = tr('kpi.noWeather', 'Weather not available'); $('#wx-tiles').replaceChildren(); $('#wx-days').replaceChildren(); return; }
    const c = w.current;
    $('#wx-title').textContent = `${deg(c.temperature_2m)} · ${WMO(c.weather_code)}`;
    $('#wx-meta').textContent = tr('wx.meta', 'Local time {time}', { time: dateTime(Date.now(), { hour: 'numeric', minute: '2-digit' }, w.timezone) });
    const tile = (labelText, value) => el('div', { class: 'tile' }, el('div', { class: 'tile__value' }, value), el('div', { class: 'tile__label' }, labelText));
    $('#wx-tiles').replaceChildren(
        tile(tr('wx.feelsLabel', 'Feels like'), deg(c.apparent_temperature)),
        tile(tr('wx.humidity', 'Humidity'), `${num(c.relative_humidity_2m)} %`),
        tile(tr('wx.pressure', 'Pressure'), `${num(c.surface_pressure)} hPa`),
        tile(tr('wx.wind', 'Wind'), `${num(c.wind_speed_10m)} km/h`),
        tile(tr('wx.rain', 'Rain now'), `${num(c.precipitation, 1)} mm`),
    );
    const d = w.daily;
    const start = Math.max(0, d.time.indexOf(c.time.slice(0, 10)));
    $('#wx-days').replaceChildren(...d.time.slice(start, start + 6).map((iso, k) => {
        const i = start + k;
        const name = k === 0 ? tr('wx.today', 'Today') : new Intl.DateTimeFormat(localeFor(language), { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
        return el('div', { class: 'day', title: WMO(d.weather_code[i]) },
            el('span', { class: 'day__name' }, name),
            el('strong', {}, deg(d.temperature_2m_max[i])),
            el('span', { class: 'day__low' }, deg(d.temperature_2m_min[i])),
            el('span', { class: 'day__rain' }, `${num(d.precipitation_probability_max[i] ?? 0)} %`));
    }));
}

// ---------- 30-day check ----------

function renderTest() {
    const w = state.wx;
    const verdict = $('#verdict');
    $('#test-legend').replaceChildren(
        el('li', {}, el('i', { class: 'key key--temp' }), tr('legend.temp', 'hourly temperature')),
        el('li', {}, el('i', { class: 'dot', style: 'background:var(--quake)' }), tr('legend.quake', 'earthquake')),
    );
    if (!w) { verdict.textContent = tr('test.noWeather', 'No weather data to compare with.'); $('#test-chart').replaceChildren(); $('#bands').replaceChildren(); $('#means').textContent = ''; return; }
    const offset = w.utc_offset_seconds * 1000, hourly = w.hourly;
    const h0 = Date.parse(`${hourly.time[0]}Z`), now = Date.now() + offset, start = now - 30 * DAY;
    const hours = [];
    hourly.time.forEach((iso, i) => {
        const local = Date.parse(`${iso}Z`);
        if (local >= start && local <= now && hourly.temperature_2m[i] != null) hours.push({ local, temp: hourly.temperature_2m[i], p: hourly.surface_pressure[i] });
    });
    const quakes = [];
    for (const q of state.near) {
        const local = q.t + offset;
        if (local < start) continue;
        const i = Math.floor((local - h0) / 36e5);
        if (i >= 0 && i < hourly.time.length && hourly.temperature_2m[i] != null) quakes.push({ ...q, local, temp: hourly.temperature_2m[i], p: hourly.surface_pressure[i] });
    }
    drawTestChart(hours, quakes);
    if (quakes.length < 10) {
        verdict.textContent = tr('test.few', 'Only {n} earthquakes within {r} km in 30 days: too few to compare. Try a larger radius.', { n: quakes.length, r: state.radius });
        $('#bands').replaceChildren();
        $('#means').textContent = '';
        return;
    }
    const group = (key, names) => {
        const values = hours.map(h => h[key]).filter(v => v != null).sort((a, b) => a - b);
        const a = values[Math.floor(values.length / 3)], b = values[Math.floor(values.length * 2 / 3)];
        const band = x => x < a ? 0 : x < b ? 1 : 2;
        const hc = [0, 0, 0], qc = [0, 0, 0];
        hours.forEach(h => { if (h[key] != null) hc[band(h[key])]++; });
        quakes.forEach(q => { if (q[key] != null) qc[band(q[key])]++; });
        const hn = hc[0] + hc[1] + hc[2], qn = qc[0] + qc[1] + qc[2];
        return names.map((name, i) => ({ name, expected: hc[i] / hn, observed: qc[i] / qn, count: qc[i] }));
    };
    const temp = group('temp', [tr('band.cold', 'Cold'), tr('band.mild', 'Mild'), tr('band.hot', 'Hot')]);
    const pressure = group('p', [tr('band.low', 'Low pressure'), tr('band.mid', 'Medium pressure'), tr('band.high', 'High pressure')]);
    const pct = v => `${num(v * 100)} %`;
    const bars = rows => el('ul', { class: 'cost-bars band-bars' }, rows.map(r => el('li', {},
        el('span', { class: 'cost-bars__name' }, r.name),
        el('span', { class: 'cost-bars__track' },
            el('span', { class: 'cost-bars__bar', style: `width:${(r.observed * 100).toFixed(1)}%;background:var(--quake)` }),
            el('span', { class: 'band-bars__expected', style: `left:${(r.expected * 100).toFixed(1)}%` })),
        el('span', { class: 'cost-bars__val' }, el('strong', {}, pct(r.observed)),
            el('small', {}, tr('test.expected', 'expected {p}', { p: pct(r.expected) }))))));
    $('#bands').replaceChildren(
        el('p', { class: 'field' }, tr('test.byTemp', 'By temperature')), bars(temp),
        el('p', { class: 'field' }, tr('test.byPressure', 'By air pressure')), bars(pressure));
    const gap = Math.max(...temp.concat(pressure).map(r => Math.abs(r.observed - r.expected))) * 100;
    const avg = list => list.reduce((s, x) => s + x, 0) / list.length;
    $('#means').textContent = tr('test.means', 'Average temperature when the ground shook: {q}. Average of every hour this month: {h}. Sample: {n} earthquakes.', {
        q: `${num(avg(quakes.map(q => q.temp)), 1)} °C`, h: `${num(avg(hours.map(h => h.temp)), 1)} °C`, n: num(quakes.length),
    });
    verdict.textContent = gap < 10
        ? tr('test.none', 'No visible link: the {n} earthquakes fell almost evenly across cold, mild and hot hours.', { n: num(quakes.length) })
        : tr('test.gap', 'There is a gap of {gap} points, but that is not a link: one cluster of aftershocks over a few days shares the same weather and is enough to move the bars. Change the radius or the city and the gap changes side.', { gap: num(gap) });
}

function drawTestChart(hours, quakes) {
    const host = $('#test-chart');
    if (!hours.length) { host.replaceChildren(); return; }
    const W = 720, H = 300, pl = 40, pr = 12, pt = 14, pb = 28;
    const x0 = hours[0].local, x1 = hours[hours.length - 1].local;
    const temps = hours.map(h => h.temp);
    const lo = Math.floor(Math.min(...temps) - 2), hi = Math.ceil(Math.max(...temps) + 2);
    const X = t => pl + (t - x0) / (x1 - x0 || 1) * (W - pl - pr);
    const Y = v => pt + (hi - v) / (hi - lo || 1) * (H - pt - pb);
    const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': tr('test.aria', 'Hourly temperature over 30 days with each earthquake marked') });
    const step = Math.max(2, Math.ceil((hi - lo) / 5));
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
        root.append(svg('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: 'grid' }));
        const t = svg('text', { x: pl - 6, y: Y(v) + 4, 'text-anchor': 'end', class: 'tick' });
        t.textContent = `${v}°`;
        root.append(t);
    }
    const fmt = new Intl.DateTimeFormat(localeFor(language), { day: 'numeric', month: 'short', timeZone: 'UTC' });
    for (let k = 0; k <= 5; k++) {
        const t = x0 + (x1 - x0) * k / 5;
        const text = svg('text', { x: X(t), y: H - 6, 'text-anchor': k === 0 ? 'start' : k === 5 ? 'end' : 'middle', class: 'tick' });
        text.textContent = fmt.format(t);
        root.append(text);
    }
    root.append(svg('path', { d: hours.map((h, i) => `${i ? 'L' : 'M'}${X(h.local).toFixed(1)} ${Y(h.temp).toFixed(1)}`).join(''), class: 'line line--temp' }));
    for (const q of quakes) {
        const dot = svg('circle', { cx: X(q.local).toFixed(1), cy: Y(q.temp).toFixed(1), r: (2 + Math.max(0, q.mag) * 1.3).toFixed(1), class: 'quake-dot' });
        const title = svg('title');
        title.textContent = `M ${mag(q.mag)} · ${q.place} · ${num(q.temp, 1)} °C`;
        dot.append(title);
        root.append(dot);
    }
    host.replaceChildren(root);
}

// ---------- Countries in USGS place names ----------

// USGS names places in English: "12 km SW of Town, Country", "Town, CA", or a sea region with no comma.
const US_STATES = { AK: 'Alaska', AL: 'Alabama', AR: 'Arkansas', AZ: 'Arizona', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', IA: 'Iowa', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', MA: 'Massachusetts', MD: 'Maryland', ME: 'Maine', MI: 'Michigan', MN: 'Minnesota', MO: 'Missouri', MS: 'Mississippi', MT: 'Montana', NC: 'North Carolina', ND: 'North Dakota', NE: 'Nebraska', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NV: 'Nevada', NY: 'New York', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VA: 'Virginia', VT: 'Vermont', WA: 'Washington', WI: 'Wisconsin', WV: 'West Virginia', WY: 'Wyoming' };
const US_STATE_NAMES = new Set(Object.values(US_STATES));
const MX_STATES = { 'B.C.': 'Baja California', 'B.C.S.': 'Baja California Sur', 'Son.': 'Sonora', 'Chih.': 'Chihuahua' };
/** English country name → ISO code, from the browser's own list plus the spellings USGS uses that differ. */
const COUNTRY_CODES = (() => {
    const map = { Turkey: 'TR', 'Türkiye': 'TR', Myanmar: 'MM', Burma: 'MM', 'Burma (Myanmar)': 'MM', 'East Timor': 'TL', 'Timor Leste': 'TL', 'Timor-Leste': 'TL', Micronesia: 'FM', 'Federated States of Micronesia': 'FM', 'Democratic Republic of the Congo': 'CD', 'Republic of the Congo': 'CG', 'Ivory Coast': 'CI', "Cote d'Ivoire": 'CI', Russia: 'RU', 'South Korea': 'KR', 'North Korea': 'KP', Macedonia: 'MK', 'Puerto Rico': 'PR', 'U.S. Virgin Islands': 'VI', 'British Virgin Islands': 'VG', 'Saint Helena': 'SH', Palestine: 'PS', 'Svalbard': 'SJ', 'Jan Mayen': 'SJ' };
    try {
        const names = new Intl.DisplayNames(['en'], { type: 'region' });
        const A = 65;
        for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) {
            const code = String.fromCharCode(A + i, A + j);
            const name = names.of(code);
            if (!name || name === code) continue;
            map[name] ??= code;
            map[name.replace(/ & /g, ' and ')] ??= code;
            map[name.replace(/ \(.*\)$/, '')] ??= code;
        }
    } catch { /* old browser: the aliases above still work */ }
    return map;
})();
const SEA = 'sea';
/** Joins sentences: Japanese and Chinese put no space between them. */
const sentences = (...parts) => parts.filter(Boolean).join(['ja', 'zh'].includes(language) ? '' : ' ');
/** { country: ISO code, "x:Name" for unknown names, or "sea"; region: state or nearest town }. */
function parsePlace(placeText) {
    const s = String(placeText || '').trim();
    const comma = s.lastIndexOf(',');
    const strip = x => x.replace(/^.*?\bof\s+/, '').replace(/^(offshore|near the (east |west |north |south )?coast of)\s+/i, '').trim();
    if (comma < 0) {
        if (/Gulf of California/i.test(s)) return { country: 'MX', region: 'Gulf of California' };
        const code = COUNTRY_CODES[strip(s).replace(/ region$/, '')];
        return code ? { country: code, region: strip(s) } : { country: SEA, region: strip(s) || s };
    }
    // "Bonin Islands, Japan region": waters off a country count for that country.
    const last = s.slice(comma + 1).trim().replace(/ region$/, ''), head = s.slice(0, comma).trim(), town = strip(head);
    if (US_STATES[last]) return { country: 'US', region: US_STATES[last] };
    if (US_STATE_NAMES.has(last)) return { country: 'US', region: last };
    if (last === 'MX' || /^m[eé]xico$/i.test(last)) {
        const parts = head.split(','), st = parts.length > 1 ? parts[parts.length - 1].trim() : '';
        return { country: 'MX', region: MX_STATES[st] || st || town || last };
    }
    const code = COUNTRY_CODES[last];
    return { country: code || `x:${last}`, region: town || last };
}
const placeOf = q => q.parsed || (q.parsed = parsePlace(q.place));
const countryLabel = key => key === SEA ? tr('country.sea', 'Open sea and remote areas') : key.startsWith('x:') ? key.slice(2) : countryName(key);

// ---------- List ----------

async function loadMonth() {
    try { state.month = (await getJSON('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson')).features.map(toQuake); }
    catch { state.month = []; $('#alert').hidden = false; $('#alert').textContent = tr('country.monthFailed', 'The last 30 days of world earthquakes did not load. Try Last 7 days or press Refresh now.'); }
    renderList();
}

/** "Countries with the most earthquakes": counts and strongest per country, open sea left out. */
function renderRanking(source, days) {
    const min = state.rankMin, totals = {};
    let total = 0;
    for (const q of source) {
        if (q.mag < min) continue;
        total++;
        const key = placeOf(q).country;
        if (key === SEA) continue;
        const t = totals[key] ||= { n: 0, max: 0 };
        t.n++;
        t.max = Math.max(t.max, q.mag);
    }
    const ranked = Object.entries(totals).sort((a, b) => b[1].n - a[1].n || b[1].max - a[1].max);
    if (!ranked.length) { $('#rank').replaceChildren(el('p', { class: 'panel__note' }, tr('country.noRank', 'No earthquakes of M{m}+ in this period.', { m: mag(min) }))); return; }
    const top = ranked.slice(0, 15), most = top[0][1].n;
    const strongest = [...ranked].sort((a, b) => b[1].max - a[1].max)[0];
    let lead = tr('country.lead', '{country} leads with {n} earthquakes of M{m}+ in {d} days.', { country: countryLabel(top[0][0]), n: num(top[0][1].n), m: mag(min), d: days });
    if (strongest[0] !== top[0][0]) lead = sentences(lead, tr('country.leadStrongest', 'The strongest was in {country} (M{mag}).', { country: countryLabel(strongest[0]), mag: mag(strongest[1].max) }));
    const note = sentences(
        ranked.length > 15
            ? tr('country.rankNoteCut', '{total} earthquakes of M{m}+ worldwide in {d} days, in {c} countries; the top 15 are shown.', { total: num(total), m: mag(min), d: days, c: num(ranked.length) })
            : tr('country.rankNote', '{total} earthquakes of M{m}+ worldwide in {d} days.', { total: num(total), m: mag(min), d: days }),
        tr('country.rankHow', 'Each row: how many earthquakes and the strongest. Choose a country to see where it shook.'),
        min < 4.5 ? tr('country.rankBias', 'With M2.5 the United States and its border rank high because the USGS records even small earthquakes there; for a fair comparison between countries use M4.5.')
            : tr('country.rankSea', 'Earthquakes in the open sea, far from any country, are left out of the ranking.'),
    );
    $('#rank').replaceChildren(
        el('h3', { class: 'mini-title' }, tr('country.rankTitle', 'Countries with the most earthquakes')),
        el('p', { class: 'rank-lead' }, lead),
        el('div', { class: 'rank' }, top.map(([key, t], i) => el('button', {
            type: 'button', class: 'rank__row', 'aria-pressed': String(key === state.country),
            onclick: () => {
                state.country = key;
                renderList();
                $('#country-sum').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
            },
        },
        el('span', { class: 'rank__pos' }, num(i + 1)),
        el('span', { class: 'rank__name' }, countryLabel(key)),
        el('span', { class: 'cost-bars__track' }, el('span', { class: 'cost-bars__bar', style: `width:${(t.n / most * 100).toFixed(1)}%;background:var(--quake)` })),
        el('span', { class: 'rank__val' }, `${num(t.n)} · M${mag(t.max)}`)))),
        el('p', { class: 'panel__note' }, note),
    );
}

/** One country: summary, "Where it shook most" by state or nearest town, and the rows for the table. */
function renderCountry(source, days) {
    const counts = {};
    for (const q of source) { const key = placeOf(q).country; counts[key] = (counts[key] || 0) + 1; }
    counts[state.country] ??= 0;
    const collator = new Intl.Collator(localeFor(language));
    const select = $('#country');
    select.replaceChildren(...Object.entries(counts)
        .sort((a, b) => b[1] - a[1] || collator.compare(countryLabel(a[0]), countryLabel(b[0])))
        .map(([key, n]) => el('option', { value: key }, `${countryLabel(key)} (${num(n)})`)));
    select.value = state.country;
    const rows = source.filter(q => placeOf(q).country === state.country);
    const name = countryLabel(state.country);
    if (!rows.length) { $('#country-sum').replaceChildren(); return rows; }
    const regions = {};
    for (const q of rows) { const r = regions[placeOf(q).region] ||= { n: 0, max: 0 }; r.n++; r.max = Math.max(r.max, q.mag); }
    const top = Object.entries(regions).sort((a, b) => b[1].n - a[1].n || b[1].max - a[1].max).slice(0, 10), most = top[0][1].n;
    const big = rows.reduce((best, q) => (!best || q.mag > best.mag ? q : best), null);
    const by = state.country === 'US' ? tr('country.byState', 'by state') : state.country === 'MX' ? tr('country.byStateOrPlace', 'by state or place') : tr('country.byTown', 'nearest town');
    $('#country-sum').replaceChildren(
        el('p', { class: 'rank-lead' }, tr('country.summary', '{country}: {n} earthquakes of M2.5+ in {d} days. The strongest, M{mag}: {place}, {ago}.', { country: name, n: num(rows.length), d: days, mag: mag(big.mag), place: big.place, ago: ago(big.t) })),
        el('h3', { class: 'mini-title' }, tr('country.where', 'Where it shook most ({by})', { by })),
        el('ul', { class: 'cost-bars region-bars' }, top.map(([region, r]) => el('li', {},
            el('span', { class: 'cost-bars__name' }, region),
            el('span', { class: 'cost-bars__track' }, el('span', { class: 'cost-bars__bar', style: `width:${(r.n / most * 100).toFixed(1)}%;background:var(--quake)` })),
            el('span', { class: 'cost-bars__val' }, el('strong', {}, `${num(r.n)} · M${mag(r.max)}`))))),
        el('p', { class: 'panel__note' }, tr('country.whereNote', 'Each bar: how many earthquakes, then the strongest.')),
    );
    return rows;
}

function renderList() {
    const tabs = [
        ['near', tr('list.near', 'Near {city}', { city: placeName(state.place) })],
        ['country', tr('list.byCountry', 'By country')],
        ['world', tr('list.world', 'World (M4.5+)')],
    ];
    if (!tabs.some(([key]) => key === state.tab)) state.tab = 'near';
    $('#tabs').replaceChildren(...tabs.map(([key, text]) => el('button', {
        type: 'button', class: 'button button--small', 'aria-pressed': String(state.tab === key),
        onclick: () => { state.tab = key; renderList(); },
    }, text)));
    const byCountry = state.tab === 'country';
    $('#country-tools').hidden = !byCountry;
    $('#rank').replaceChildren();
    $('#country-sum').replaceChildren();
    $('#list-title').textContent = byCountry && state.period === 30 ? tr('list.title30', 'The last 30 days') : tr('list.title', 'The last 7 days');
    let rows, note;
    if (state.tab === 'near') { rows = state.near.filter(q => q.recent); note = tr('list.nearNote', 'Every earthquake within {r} km, M1 and up.', { r: state.radius }); }
    else if (byCountry) {
        const source = state.period === 30 ? state.month : state.week;
        $('#period').value = String(state.period);
        $('#rank-min').value = String(state.rankMin);
        if (!source) {
            $('#list-note').textContent = tr('country.monthLoading', 'Loading 30 days of earthquakes around the world…');
            $('#quake-table').replaceChildren();
            loadMonth();
            return;
        }
        renderRanking(source, state.period);
        rows = renderCountry(source, state.period);
        note = state.country === 'US' || state.country === 'PR'
            ? tr('country.note', '{country}, M2.5 and up, last {d} days.', { country: countryLabel(state.country), d: state.period })
            : tr('country.noteOutside', '{country}, M2.5 and up, last {d} days (USGS). Outside the United States small earthquakes can be missing; the national seismological service has the full record.', { country: countryLabel(state.country), d: state.period });
    }
    else { rows = state.week.filter(q => q.mag >= 4.5); note = tr('list.worldNote', 'The whole world, M4.5 and up.'); }
    rows = [...rows].sort((a, b) => b.t - a.t);
    // Back to page 1 whenever the view changes (tab, country, period, city or radius); a refresh keeps the page.
    const view = [state.tab, state.country, state.period, placeKey(state.place), state.radius].join('|');
    if (view !== state.listView) { state.listView = view; state.page = 1; }
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), pages);
    const first = (state.page - 1) * PAGE_SIZE;
    $('#list-note').textContent = sentences(note, tr('list.count', '{n} in total.', { n: num(rows.length) }));
    const color = state.magColor || (() => 'var(--ink-3)');
    const head = [tr('list.mag', 'Magnitude'), tr('list.place', 'Place'), tr('list.when', 'When'), tr('list.depth', 'Depth'), tr('list.detail', 'Detail')];
    $('#quake-table').replaceChildren(
        el('thead', {}, el('tr', {}, head.map((h, i) => el('th', { scope: 'col', class: i === 3 ? 'num' : '' }, h)))),
        el('tbody', {}, rows.length ? rows.slice(first, first + PAGE_SIZE).map(q => el('tr', {},
            el('td', {}, el('span', { class: 'mag-chip', style: `--chip:${color(q.mag)}` }, mag(q.mag))),
            el('td', { class: 'wrap-cell' }, q.place),
            el('td', {}, ago(q.t), el('div', { class: 'muted' }, when(q.t))),
            el('td', { class: 'num' }, km(q.depth)),
            el('td', {}, q.url ? el('a', { href: q.url, target: '_blank', rel: 'noopener' }, 'USGS') : '—'))) :
            el('tr', {}, el('td', { colspan: '5', class: 'muted' }, tr('list.empty', 'No earthquakes in this view.')))));
    renderPager(rows.length, pages, first);
}

/** Previous / next under the table, with "Page 2 of 9 · 21–40 of 172". Hidden when everything fits on one page. */
function renderPager(total, pages, first) {
    const pager = $('#pager');
    pager.hidden = pages < 2;
    if (pager.hidden) { pager.replaceChildren(); return; }
    const go = page => {
        state.page = page;
        renderList();
        const top = $('#quake-table').getBoundingClientRect().top;
        if (top < 80) $('#quake-table').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };
    pager.replaceChildren(
        el('button', { type: 'button', class: 'button button--small', disabled: state.page === 1 ? '' : null, onclick: () => go(state.page - 1) }, tr('list.prev', '← Previous')),
        el('span', { class: 'pager__info', 'aria-live': 'polite' },
            el('strong', {}, tr('list.page', 'Page {p} of {pages}', { p: num(state.page), pages: num(pages) })),
            el('span', { class: 'muted' }, tr('list.range', '{a}–{b} of {n}', { a: num(first + 1), b: num(Math.min(first + PAGE_SIZE, total)), n: num(total) }))),
        el('button', { type: 'button', class: 'button button--small', disabled: state.page === pages ? '' : null, onclick: () => go(state.page + 1) }, tr('list.next', 'Next →')),
    );
}

// ---------- Compare places ----------

function addCompare(place) {
    if (state.compare.length >= 4 || state.compare.some(p => placeKey(p) === placeKey(place))) { renderCompare(); return; }
    state.compare.push(place);
    saveCompare();
    loadCompare();
}
function removeCompare(index) {
    if (state.compare.length < 2) return;
    state.compare.splice(index, 1);
    saveCompare();
    renderCompare();
}
const saveCompare = () => store.set('eqw-compare', state.compare.map(p => p.id ? { id: p.id, lat: p.lat, lon: p.lon } : p));
const compareKey = p => `${placeKey(p)}|${state.radius}|${state.cmpMin}`;

/** Weather now and 30 days of earthquakes for each compared place; cached until the next refresh. */
async function loadCompare(fresh = false) {
    if (fresh) state.cmpData.clear();
    renderCompare();
    const since = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 19);
    await Promise.all(state.compare.map(async p => {
        const key = compareKey(p);
        if (state.cmpData.has(key)) return;
        state.cmpData.set(key, { loading: true });
        const [w, q] = await Promise.allSettled([
            getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,relative_humidity_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`),
            getJSON(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${p.lat}&longitude=${p.lon}&maxradiuskm=${state.radius}&starttime=${since}&minmagnitude=${state.cmpMin}&orderby=time&limit=4000`),
        ]);
        state.cmpData.set(key, { wx: w.status === 'fulfilled' ? w.value : null, quakes: q.status === 'fulfilled' ? q.value.features.map(toQuake) : null });
        renderCompare();
    }));
}

/** Rough area where the USGS record is complete down to small magnitudes: the US, its border with Mexico, Alaska, Hawaii, Puerto Rico. */
const wellCovered = p => (p.lat > 14 && p.lat < 50 && p.lon > -126 && p.lon < -86) || (p.lat > 51 && p.lon < -129)
    || (p.lat > 18 && p.lat < 23 && p.lon < -154) || (p.lat > 17 && p.lat < 19.5 && p.lon > -68 && p.lon < -64.5);

function renderCompare() {
    const full = state.compare.length >= 4;
    const taken = new Set(state.compare.map(placeKey));
    const select = $('#cmp-add');
    const collator = new Intl.Collator(localeFor(language));
    select.replaceChildren(el('option', { value: '' }, tr('cmp.choose', 'Choose a city…')), ...REGIONS.map(([key, fallback]) => el('optgroup', { label: tr(`region.${key}`, fallback) },
        PRESETS.filter(p => p.region === key && !taken.has(placeKey(p)))
            .sort((a, b) => collator.compare(placeName(a), placeName(b)))
            .map(p => el('option', { value: p.id }, `${placeName(p)} · ${countryName(p.cc)}`)))));
    select.value = '';
    select.disabled = full;
    $('#cmp-search').disabled = full;
    $('#cmp-search-form').querySelector('button').disabled = full;
    $('#cmp-limit').hidden = !full;
    $('#cmp-limit').textContent = full ? tr('cmp.full', 'Up to four places. Remove one with × to add another.') : '';

    const now = Date.now();
    const rows = state.compare.map((p, i) => {
        const d = state.cmpData.get(compareKey(p)) || { loading: true };
        const quakes = d.quakes, c = d.wx?.current;
        return {
            p, i, d, name: placeName(p), ok: Boolean(quakes),
            n30: quakes ? quakes.length : null, n7: quakes ? quakes.filter(q => q.t > now - 7 * DAY).length : null,
            max: quakes ? quakes.reduce((best, q) => (!best || q.mag > best.mag ? q : best), null) : null, last: quakes ? quakes[0] : null,
            temp: c ? c.temperature_2m : null, hum: c ? c.relative_humidity_2m : null, desc: c ? WMO(c.weather_code) : '',
            hi: d.wx?.daily?.temperature_2m_max?.[0], lo: d.wx?.daily?.temperature_2m_min?.[0], tz: d.wx?.timezone,
        };
    });
    const wait = r => (r.d.loading ? '…' : '—');
    const kv = (label, value) => el('div', { class: 'cmp-card__row' }, el('span', {}, label), el('strong', {}, value));
    $('#cmp-grid').replaceChildren(...rows.map(r => el('article', { class: 'cmp-card' },
        state.compare.length > 1 ? el('button', { type: 'button', class: 'cmp-card__remove', 'aria-label': tr('cmp.remove', 'Remove {city}', { city: r.name }), onclick: () => removeCompare(r.i) }, '×') : null,
        el('h3', { class: 'cmp-card__name' }, r.name),
        el('p', { class: 'muted cmp-card__admin' }, placeAdmin(r.p)),
        el('div', { class: 'cmp-card__big' },
            el('div', {}, el('div', { class: 'tile__label' }, tr('cmp.weatherNow', 'Weather now')), el('div', { class: 'tile__value cmp-card__temp' }, r.temp == null ? wait(r) : deg(r.temp))),
            el('div', {}, el('div', { class: 'tile__label' }, tr('cmp.quakes30', 'Earthquakes, 30 days')), el('div', { class: 'tile__value cmp-card__quakes' }, r.n30 == null ? wait(r) : num(r.n30)))),
        el('p', { class: 'muted cmp-card__desc' }, r.desc),
        kv(tr('cmp.hiLo', 'High / low today'), r.hi == null ? '—' : `${deg(r.hi)} / ${deg(r.lo)}`),
        kv(tr('wx.humidity', 'Humidity'), r.hum == null ? '—' : `${num(r.hum)} %`),
        kv(tr('cmp.quakes7', 'Earthquakes, 7 days'), r.n7 == null ? wait(r) : num(r.n7)),
        kv(tr('cmp.strongest', 'Strongest, 30 days'), r.max
            ? el('span', {}, `M ${mag(r.max.mag)}`, el('span', { class: 'muted cmp-card__sub' }, `${r.max.place} · ${dateTime(r.max.t, { day: 'numeric', month: 'short' }, r.tz)}`))
            : (r.ok ? tr('cmp.none', 'None') : wait(r))),
        kv(tr('cmp.latest', 'Latest earthquake'), r.last ? ago(r.last.t) : (r.ok ? tr('cmp.none30', 'None in 30 days') : wait(r))),
        r.d.loading || (r.ok && r.d.wx) ? null : el('p', { class: 'cmp-card__error' }, tr('cmp.failed', 'Some data for this place did not load.')),
    )));

    const min = mag(state.cmpMin);
    $('#cmp-bars-quakes-title').textContent = tr('cmp.quakesTitle', 'Earthquakes in 30 days (M{m}+, within {r} km)', { m: min, r: state.radius });
    const withQuakes = rows.filter(r => r.n30 != null), most = Math.max(1, ...withQuakes.map(r => r.n30));
    const bars = (list, width, value, color) => el('ul', { class: 'cost-bars cmp-bar-list' }, list.map(r => el('li', {},
        el('span', { class: 'cost-bars__name' }, r.name),
        el('span', { class: 'cost-bars__track' }, el('span', { class: 'cost-bars__bar', style: `width:${width(r).toFixed(1)}%;background:${color}` })),
        el('span', { class: 'cost-bars__val' }, el('strong', {}, value(r))))));
    $('#cmp-bars-quakes').replaceChildren(bars(rows, r => r.n30 == null ? 0 : r.n30 / most * 100, r => r.n30 == null ? wait(r) : num(r.n30), 'var(--quake)'));
    const withTemp = rows.filter(r => r.temp != null);
    const tLow = withTemp.length ? Math.min(...withTemp.map(r => r.temp)) - 5 : 0, tHigh = withTemp.length ? Math.max(...withTemp.map(r => r.temp)) : 1;
    $('#cmp-bars-temp').replaceChildren(bars(rows, r => r.temp == null ? 0 : Math.max(4, (r.temp - tLow) / ((tHigh - tLow) || 1) * 100), r => r.temp == null ? wait(r) : `${deg(r.temp)} C`, 'var(--sky)'));

    let summary = tr('cmp.loading', 'Loading the comparison…');
    if (rows.length === 1) summary = tr('cmp.addOne', 'Add another place to compare.');
    else if (withQuakes.length === rows.length) {
        const sorted = [...withQuakes].sort((a, b) => b.n30 - a.n30), a = sorted[0], b = sorted[sorted.length - 1];
        summary = a.n30 === b.n30
            ? tr('cmp.same', 'In 30 days every place had {n} earthquakes of M{m}+.', { n: num(a.n30), m: min })
            : tr('cmp.more', 'In 30 days it shook most in {a} ({na}) and least in {b} ({nb}).', { a: a.name, na: num(a.n30), b: b.name, nb: num(b.n30) });
        if (withTemp.length > 1) {
            const warm = [...withTemp].sort((x, y) => y.temp - x.temp);
            summary = sentences(summary, tr('cmp.warmer', 'Right now it is warmest in {a} ({ta}) and coolest in {b} ({tb}).', { a: warm[0].name, ta: deg(warm[0].temp), b: warm[warm.length - 1].name, tb: deg(warm[warm.length - 1].temp) }));
        }
    }
    $('#cmp-sum').textContent = summary;
    $('#cmp-note').textContent = tr('cmp.note', 'Each place counts earthquakes within {r} km (change it above in Earthquake radius). In the United States and along its border with Mexico the USGS records nearly every earthquake, even small ones; elsewhere its record is complete only from about magnitude 4.5.', { r: state.radius });
    const far = rows.filter(r => !wellCovered(r.p)).map(r => r.name);
    const warn = $('#cmp-warn');
    warn.hidden = !far.length || state.cmpMin >= 4.5;
    let list = far.join(', ');
    try { list = new Intl.ListFormat(localeFor(language), { type: 'conjunction' }).format(far); } catch { /* keep commas */ }
    warn.textContent = warn.hidden ? '' : tr('cmp.warn', '{list}: outside that area, so with M{m} the count comes out lower than the real one. For a fair comparison choose M 4.5.', { list, m: min });
}

// ---------- Sources ----------

function renderSources() {
    const rows = [
        ['USGS Earthquake Hazards Program', 'https://earthquake.usgs.gov/fdsnws/event/1/', tr('sources.usgsNear2', 'Earthquakes near the city and the compared places, last 30 days'), tr('sources.publicDomain', 'US public domain')],
        ['USGS Earthquake Hazards Program', 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php', tr('sources.usgsWorld2', 'Earthquakes by country and around the world, last 7 or 30 days, M2.5 and up'), tr('sources.publicDomain', 'US public domain')],
        ['Open-Meteo', 'https://open-meteo.com/en/docs', tr('sources.weather', 'Weather now, hourly temperature and pressure for 30 days, six-day forecast'), 'CC BY 4.0'],
        ['Open-Meteo', 'https://open-meteo.com/en/docs/geocoding-api', tr('sources.geocoding', 'City search'), 'CC BY 4.0'],
        ['Terrain Tiles (Mapzen, AWS Open Data)', 'https://registry.opendata.aws/terrain-tiles/', tr('sources.relief', 'Relief and sea floor for the 3D map'), tr('sources.reliefLicence', 'Open, with attribution')],
        ['Esri World Imagery', 'https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9', tr('sources.basemap', 'Satellite imagery drawn on the relief'), tr('sources.esriLicence', 'Esri terms of use, with attribution')],
    ];
    $('#sources-table').replaceChildren(
        el('thead', {}, el('tr', {}, [tr('sources.publisher', 'Publisher'), tr('sources.use', 'Used for'), tr('sources.licence', 'Licence')].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, rows.map(([name, href, use, licence]) => el('tr', {},
            el('td', {}, el('a', { href, target: '_blank', rel: 'noopener' }, name)),
            el('td', { class: 'wrap-cell' }, use),
            el('td', {}, licence)))));
}

// ---------- Start ----------

translatePage();
initNav();
initControls();
renderSources();
initMap();
loadAll();
