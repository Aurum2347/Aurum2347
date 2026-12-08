/* Данные, фильтры, сортировка, поиск и состояние списка в URL */
'use strict';
const ST = MM.state = {
    projects: [],
    filter: 'all',      // all | render | animation | available
    year: 'all',        // all | 'YYYY'
    sort: 'date-desc',  // date-desc | date-asc | name-asc | name-desc
    q: ''
};
const SORTS = ['date-desc', 'date-asc', 'name-asc', 'name-desc'];
const TYPE_FILTERS = ['all', 'render', 'animation', 'available'];

// ===== Загрузка (ETag-ревалидация вместо ?t=) =====
MM.loadProjects = async function () {
    const res = await fetch('projects/index.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    ST.projects = (data.projects || []).filter(p => p && p.id);
    ST.projects.forEach(p => { p._search = buildSearchText(p); p._year = String(p.date || '').slice(0, 4); });
    return ST.projects;
};
function canDownload(p) {
    return !!(p.download && p.download.kind !== 'none');
}
MM.canDownload = canDownload;
MM.findProject = id => ST.projects.find(p => p.id === id) || null;

// ===== Поиск: регистр, ё→е, название и описание на обоих языках =====
function normalizeText(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}
function buildSearchText(p) {
    const parts = [p.id];
    [p.name, p.description].forEach(v => {
        if (!v) return;
        if (typeof v === 'string') parts.push(v);
        else Object.keys(v).forEach(k => parts.push(v[k]));
    });
    return normalizeText(parts.join(' '));
}
MM.normalizeText = normalizeText;

// ===== Фильтрация =====
function matchType(p, f) {
    if (f === 'all') return true;
    if (f === 'available') return canDownload(p);
    return p.type === f;
}
function matchQuery(p, q) {
    if (!q) return true;
    return normalizeText(q).split(' ').every(w => p._search.includes(w));
}
// skip: какое измерение не учитывать (для счётчиков на чипах)
function filterBy(skip) {
    return ST.projects.filter(p =>
        matchQuery(p, ST.q) &&
        (skip === 'type' || matchType(p, ST.filter)) &&
        (skip === 'year' || ST.year === 'all' || p._year === ST.year));
}
// Чипы фильтров по данным: только с ≥1 работой; тип, не сужающий выборку, не показываем
MM.getFilterChips = function () {
    const all = ST.projects;
    const byType = filterBy('type'), byYear = filterBy('year');
    const chips = [{ kind: 'all', value: 'all', count: filterBy('both').length }];
    const types = [
        { value: 'render', key: 'filter_renders' },
        { value: 'animation', key: 'filter_animations' },
        { value: 'available', key: 'filter_available' }
    ];
    types.forEach(tp => {
        const total = all.filter(p => matchType(p, tp.value)).length;
        if (total === 0 || total === all.length) return;
        chips.push({ kind: 'type', value: tp.value, key: tp.key, count: byType.filter(p => matchType(p, tp.value)).length });
    });
    const years = [...new Set(all.map(p => p._year).filter(y => /^\d{4}$/.test(y)))].sort().reverse();
    if (years.length > 1) {
        years.forEach(y => chips.push({ kind: 'year', value: y, count: byYear.filter(p => p._year === y).length }));
    }
    return chips;
};
function filterBoth() {
    return ST.projects.filter(p => matchQuery(p, ST.q) && matchType(p, ST.filter) && (ST.year === 'all' || p._year === ST.year));
}

// ===== Сортировка: устойчивая, при равных датах — по названию, затем по id =====
function sortName(p) { return localized(p.name, p.id); }
function compareName(a, b) {
    return sortName(a).localeCompare(sortName(b), currentLang, { sensitivity: 'base' }) || a.id.localeCompare(b.id);
}
function compareDate(a, b) {
    return (parseDate(a.date) - parseDate(b.date)) || 0;
}
MM.getFiltered = function () {
    const list = filterBoth();
    const s = ST.sort;
    list.sort((a, b) => {
        if (s === 'date-desc') return -compareDate(a, b) || compareName(a, b);
        if (s === 'date-asc') return compareDate(a, b) || compareName(a, b);
        if (s === 'name-desc') return -compareName(a, b);
        return compareName(a, b);
    });
    return list;
};
MM.isFiltered = () => !!(ST.q || ST.filter !== 'all' || ST.year !== 'all');
MM.resetFilters = function () {
    ST.q = ''; ST.filter = 'all'; ST.year = 'all';
};

// ===== Состояние в URL: ?q= &sort= &filter= &year= (список), ?w= &i= (открытая работа, этап 2) =====
MM.url = {
    params() { return new URLSearchParams(location.search); },
    // Собрать адрес с изменёнными параметрами (null/'' удаляет параметр)
    build(changes) {
        const sp = this.params();
        Object.keys(changes).forEach(k => {
            const v = changes[k];
            if (v === null || v === undefined || v === '') sp.delete(k);
            else sp.set(k, String(v));
        });
        const qs = sp.toString();
        return location.pathname + (qs ? '?' + qs : '') + location.hash;
    },
    // push: новая запись истории; иначе replace
    set(changes, push = false, state = null) {
        const url = this.build(changes);
        if (url === location.pathname + location.search + location.hash) return;
        history[push ? 'pushState' : 'replaceState'](state, '', url);
    }
};
// Прочитать состояние списка из URL (с проверкой значений)
MM.readListState = function () {
    const sp = MM.url.params();
    const q = (sp.get('q') || '').slice(0, 100);
    const sort = sp.get('sort');
    const filter = sp.get('filter');
    const year = sp.get('year');
    ST.q = q.trim();
    ST.sort = SORTS.includes(sort) ? sort : 'date-desc';
    ST.filter = TYPE_FILTERS.includes(filter) ? filter : 'all';
    ST.year = /^\d{4}$/.test(year || '') ? year : 'all';
};
// Записать состояние списка в URL (replaceState: набор текста не засоряет историю)
MM.writeListState = function () {
    MM.url.set({
        q: ST.q || null,
        sort: ST.sort !== 'date-desc' ? ST.sort : null,
        filter: ST.filter !== 'all' ? ST.filter : null,
        year: ST.year !== 'all' ? ST.year : null
    });
};
