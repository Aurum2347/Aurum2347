/* Главная: герой (титульный экран), сетка работ партиями, фильтры */
'use strict';
const G = MM.gallery = { list: [], shown: 0, randomId: null, splash: -1 };
const $ = id => document.getElementById(id);
// Короткий создатель элементов (текст через textContent, без innerHTML с данными)
function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
}
const frameCount = p => (Array.isArray(p.gallery) ? p.gallery.length : 0) || 1;
const pickRandom = (arr, notId) => {
    const pool = arr.length > 1 ? arr.filter(p => p.id !== notId) : arr;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
};
MM.workHref = id => '?w=' + encodeURIComponent(id);

// ===== Герой =====
// Жёлтая фраза-сплэш: новая при каждом визите и клике
function nextSplash() {
    const list = t('splashes');
    if (!Array.isArray(list) || !list.length) return;
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === G.splash) i = (i + 1) % list.length;
    G.splash = i;
    const s = $('heroSplashText');
    s.textContent = list[i];
    // перезапуск «прыжка» без rAF
    const btn = $('heroSplash');
    btn.classList.remove('pop');
    void btn.offsetWidth;
    btn.classList.add('pop');
}
function renderStats() {
    const all = MM.state.projects;
    const frames = all.reduce((s, p) => s + frameCount(p), 0);
    const years = all.map(p => p._year).filter(y => /^\d{4}$/.test(y)).sort();
    $('statWorks').textContent = all.length;
    $('statWorksLabel').textContent = plural(all.length, 'works');
    $('statFrames').textContent = frames;
    $('statFramesLabel').textContent = plural(frames, 'frames');
    const y0 = years[0], y1 = years[years.length - 1];
    $('statYears').textContent = !y0 ? '—' : (y0 === y1 ? y0 : `${y0}–${y1}`);
}
// «Случайная работа» — из текущей выборки (учитывает поиск и фильтры)
function rollRandom() {
    const pool = G.list.length ? G.list : MM.state.projects;
    const p = pickRandom(pool, G.randomId);
    G.randomId = p ? p.id : null;
    $('heroRandom').href = p ? MM.workHref(p.id) : './';
}
G.initHero = function () {
    nextSplash();
    renderStats();
    $('heroSplash').addEventListener('click', () => { nextSplash(); if (typeof playClick === 'function') playClick(); });
    $('heroRandom').addEventListener('click', e => {
        if (!G.randomId || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault();
        const id = G.randomId;
        rollRandom();
        MM.openWork(id, 0);
    });
    // панорама не крутится, когда герой вне экрана
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => {
            es.forEach(en => $('hero').classList.toggle('hero--off', !en.isIntersecting));
        }).observe($('hero'));
    }
};

// ===== Карточка-слот =====
function cardFor(p, i) {
    const li = el('li', 'slot');
    li.style.setProperty('--i', i);
    const a = el('a', 'card');
    a.href = MM.workHref(p.id);
    a.dataset.id = p.id;
    const media = el('span', 'card-media');
    const src = p.preview || (p.gallery && p.gallery[0] && (p.gallery[0].thumb || p.gallery[0].poster));
    if (src) {
        const img = el('img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = p.previewW || 800;
        img.height = p.previewH || 450;
        img.addEventListener('error', () => a.classList.add('card--noimg'), { once: true });
        // плавное появление картинки после загрузки
        img.addEventListener('load', () => img.classList.add('is-in'), { once: true });
        img.src = src;
        if (img.complete && img.naturalWidth) img.classList.add('is-in');
        media.appendChild(img);
    } else {
        a.classList.add('card--noimg');
    }
    media.appendChild(el('span', 'card-noimg', t('no_preview')));
    a.appendChild(media);
    const n = frameCount(p);
    if (n > 1) {
        const badge = el('span', 'card-badge', '×' + n);
        badge.setAttribute('aria-hidden', 'true');
        a.appendChild(badge);
    }
    if (p.hasVideo || p.type === 'animation') {
        const v = el('span', 'card-video');
        v.setAttribute('aria-hidden', 'true');
        v.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
        a.appendChild(v);
    }
    // тултип «как у предмета»: название, дата, число кадров
    const tip = el('span', 'card-tip');
    tip.appendChild(el('span', 'tip-name', localized(p.name, p.id)));
    tip.appendChild(el('span', 'tip-date', formatDateAbs(p.date)));
    const lore = n + ' ' + plural(n, 'frames') + (p.hasVideo ? ' · ' + t('video') : '');
    tip.appendChild(el('span', 'tip-lore', lore));
    a.appendChild(tip);
    li.appendChild(a);
    return li;
}

// ===== Сетка партиями =====
function columns() {
    const cols = getComputedStyle($('projectsGrid')).gridTemplateColumns.split(' ').filter(Boolean).length;
    return Math.max(1, Math.min(6, cols || 1));
}
const batchSize = () => columns() * 3;
// первая партия меньше: экономит трафик первой загрузки
const firstBatch = () => Math.max(4, columns() * 2);
function appendBatch(count) {
    const grid = $('projectsGrid');
    const from = G.shown;
    const to = Math.min(G.list.length, from + (count || batchSize()));
    const frag = document.createDocumentFragment();
    for (let k = from; k < to; k++) frag.appendChild(cardFor(G.list[k], k - from));
    grid.appendChild(frag);
    G.shown = to;
    updateMore();
    return from;
}
function updateMore() {
    const rest = G.list.length - G.shown;
    $('gridMore').hidden = rest <= 0;
    if (rest > 0) $('loadMore').textContent = t('load_more', { n: rest });
}
function updateResults() {
    const total = MM.state.projects.length;
    $('resultsInfo').textContent = MM.isFiltered()
        ? t('results_count', { count: G.list.length, total })
        : t('results_all', { count: total });
}
function updateEmpty() {
    const box = $('emptyState');
    const empty = MM.state.projects.length > 0 && G.list.length === 0;
    box.hidden = !empty;
    if (!empty) return;
    $('emptyTitle').textContent = t('no_results');
    $('emptyText').textContent = MM.state.q ? t('no_results_query', { q: MM.state.q }) : t('no_results_text');
}
// Перерисовка списка; keep — сохранить число показанных карточек (смена языка)
G.render = function (keep) {
    const grid = $('projectsGrid');
    const prev = G.shown;
    G.list = MM.getFiltered();
    G.shown = 0;
    grid.textContent = '';
    grid.removeAttribute('aria-busy');
    if (G.list.length) appendBatch(keep ? Math.max(prev, firstBatch()) : firstBatch());
    else updateMore();
    updateResults();
    updateEmpty();
    G.renderChips();
    rollRandom();
    rearmIO();
};
// IO сообщает только о смене пересечения: после перерисовки подписываемся заново
function rearmIO() {
    if (!G.io) return;
    G.io.unobserve($('gridSentinel'));
    G.io.observe($('gridSentinel'));
}

// ===== Чипы фильтров по данным (с количеством) =====
G.renderChips = function () {
    const box = $('filters');
    const focused = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.chip : null;
    box.textContent = '';
    const st = MM.state;
    let yearsStarted = false;
    MM.getFilterChips().forEach(c => {
        if (c.kind === 'year' && !yearsStarted) {
            yearsStarted = true;
            const sep = el('span', 'filters-sep', t('years_label'));
            sep.setAttribute('aria-hidden', 'true');
            box.appendChild(sep);
        }
        const b = el('button', 'filter-btn');
        b.type = 'button';
        b.dataset.chip = c.kind + ':' + c.value;
        const active = c.kind === 'all' ? (st.filter === 'all' && st.year === 'all')
            : c.kind === 'type' ? st.filter === c.value : st.year === c.value;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        b.classList.toggle('is-zero', c.count === 0 && !active);
        b.appendChild(el('span', 'filter-name', c.kind === 'all' ? t('filter_all') : c.kind === 'type' ? t(c.key) : c.value));
        b.appendChild(document.createTextNode(' '));
        b.appendChild(el('span', 'filter-count', c.count));
        b.addEventListener('click', () => onChip(c));
        box.appendChild(b);
    });
    if (focused) {
        const again = box.querySelector(`[data-chip="${focused}"]`);
        if (again) again.focus();
    }
};
function onChip(c) {
    const st = MM.state;
    if (c.kind === 'all') { st.filter = 'all'; st.year = 'all'; }
    else if (c.kind === 'type') st.filter = st.filter === c.value ? 'all' : c.value;
    else st.year = st.year === c.value ? 'all' : c.value;
    if (typeof playToggle === 'function') playToggle();
    MM.refresh();
}
// Применить состояние: URL + перерисовка
MM.refresh = function () {
    MM.writeListState();
    G.render(false);
};

G.initGrid = function () {
    const grid = $('projectsGrid');
    // клик по карточке открывает работу (средняя кнопка/Ctrl — обычная ссылка)
    grid.addEventListener('click', e => {
        const a = e.target.closest('a.card');
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        const idx = G.list.findIndex(p => p.id === a.dataset.id);
        MM.openWork(a.dataset.id, 0, idx);
    });
    $('loadMore').addEventListener('click', () => {
        const from = appendBatch();
        const first = grid.children[from];
        if (first) first.querySelector('a').focus();
    });
    // автодогрузка у края; кнопка «Показать ещё» остаётся запасным вариантом
    if ('IntersectionObserver' in window) {
        G.io = new IntersectionObserver(es => {
            if (es.some(en => en.isIntersecting) && G.shown < G.list.length) {
                appendBatch();
                // если край всё ещё виден, IO сообщит снова
                rearmIO();
            }
        }, { rootMargin: '0px 0px 400px 0px' });
        G.io.observe($('gridSentinel'));
    }
    $('emptyReset').addEventListener('click', () => {
        if (!MM.state.projects.length) return;
        MM.resetFilters();
        MM.emit('reset');
        MM.refresh();
        $('searchInput').focus();
    });
    MM.on('lang', () => {
        G.render(true);
        renderStats();
        nextSplash();
    });
};
// Ошибка загрузки или пустые данные
G.showMessage = function (titleKey, textKey, retry) {
    const grid = $('projectsGrid');
    grid.textContent = '';
    grid.removeAttribute('aria-busy');
    $('emptyState').hidden = false;
    $('emptyTitle').textContent = t(titleKey);
    $('emptyText').textContent = t(textKey);
    const b = $('emptyReset');
    b.hidden = !retry;
    if (retry) { b.textContent = t('retry'); b.onclick = () => location.reload(); }
    $('resultsInfo').textContent = '';
};
