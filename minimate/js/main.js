/* Запуск и связывание: шапка, поиск, сортировка, клавиатура */
'use strict';

// ===== Открытие работы: просмотрщик (js/viewer.js) грузится лениво =====
// id — проект, imageIndex — кадр (с 0), listIndex — позиция в текущей выборке (для «следующей работы»)
// opts.history — вызов из popstate или глубокой ссылки: в историю ничего не добавлять
MM.openWork = function (id, imageIndex = 0, listIndex = -1, opts = {}) {
    const p = MM.findProject(id);
    if (!p) return false;
    const viewerOpen = MM.viewer && MM.viewer.isOpen();
    if (!viewerOpen) MM.opener = document.activeElement;
    MM.openListIndex = listIndex >= 0 ? listIndex : MM.gallery.list.findIndex(x => x.id === id);
    if (MM.viewer) { MM.viewer.open(p, imageIndex, opts); return true; }
    // до загрузки просмотрщика запоминаем последний запрос
    const req = MM.pendingOpen = { p, imageIndex, opts };
    document.documentElement.classList.add('mm-wait');
    MM.loadViewer().then(v => {
        if (MM.pendingOpen === req) { MM.pendingOpen = null; v.open(p, imageIndex, opts); }
    }).catch(err => {
        console.warn('Minimate: viewer', err);
        showToast(t('load_error_text'), 'error');
    }).finally(() => document.documentElement.classList.remove('mm-wait'));
    return true;
};

// ===== Выпадающие меню (язык, сортировка): aria-expanded, Esc, стрелки =====
const dropdowns = [];
function makeDropdown(btn, menu) {
    const items = () => [...menu.querySelectorAll('[role^="menuitem"]')];
    const dd = {
        open() {
            dropdowns.forEach(o => o !== dd && o.close());
            menu.hidden = false;
            menu.classList.add('open');
            btn.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
        },
        close(focusBtn) {
            if (menu.hidden) return;
            menu.hidden = true;
            menu.classList.remove('open');
            btn.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
            if (focusBtn) btn.focus();
        },
        isOpen: () => !menu.hidden
    };
    btn.addEventListener('click', e => {
        e.stopPropagation();
        if (dd.isOpen()) dd.close(); else dd.open();
    });
    btn.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            dd.open();
            const list = items();
            const cur = list.find(i => i.getAttribute('aria-checked') === 'true') || list[0];
            if (cur) cur.focus();
        }
    });
    menu.addEventListener('keydown', e => {
        const list = items();
        const k = list.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); list[(k + 1) % list.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(k - 1 + list.length) % list.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
        else if (e.key === 'Tab') dd.close();
    });
    menu.addEventListener('click', e => e.stopPropagation());
    dropdowns.push(dd);
    return dd;
}
document.addEventListener('click', () => dropdowns.forEach(d => d.close()));
MM.closeDropdowns = (focusBtn) => {
    const open = dropdowns.filter(d => d.isOpen());
    open.forEach(d => d.close(focusBtn));
    return open.length > 0;
};

// ===== Язык =====
const langDd = makeDropdown(document.getElementById('langBtn'), document.getElementById('langDropdown'));
document.querySelectorAll('.lang-option').forEach(opt => {
    opt.addEventListener('click', () => {
        langDd.close(true);
        if (opt.dataset.lang !== currentLang) {
            setLang(opt.dataset.lang);
            playToggle();
        }
    });
});

// ===== Сортировка =====
const sortDd = makeDropdown(document.getElementById('sortTrigger'), document.getElementById('sortDropdownMenu'));
function syncSortUI() {
    let key = 'sort_date_new';
    document.querySelectorAll('.sort-option').forEach(opt => {
        const on = opt.dataset.sort === MM.state.sort;
        opt.classList.toggle('active', on);
        opt.setAttribute('aria-checked', on ? 'true' : 'false');
        if (on) key = opt.querySelector('[data-i18n]').dataset.i18n;
    });
    const text = document.getElementById('sortTriggerText');
    text.dataset.i18n = key;
    text.textContent = t(key);
}
document.querySelectorAll('.sort-option').forEach(opt => {
    opt.addEventListener('click', () => {
        sortDd.close(true);
        if (opt.dataset.sort === MM.state.sort) return;
        MM.state.sort = opt.dataset.sort;
        syncSortUI();
        playToggle();
        MM.refresh();
    });
});

// ===== Поиск =====
const searchInput = document.getElementById('searchInput');
const searchClear = document.getElementById('searchClear');
let searchTimer = 0;
function syncSearchUI() {
    if (searchInput.value !== MM.state.q) searchInput.value = MM.state.q;
    searchClear.classList.toggle('visible', searchInput.value.length > 0);
}
searchInput.addEventListener('input', () => {
    searchClear.classList.toggle('visible', searchInput.value.length > 0);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        const q = searchInput.value.trim();
        if (q === MM.state.q) return;
        MM.state.q = q;
        MM.refresh();
    }, 220);
});
searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        clearTimeout(searchTimer);
        MM.state.q = searchInput.value.trim();
        MM.refresh();
    }
});
searchClear.addEventListener('click', () => {
    clearTimeout(searchTimer);
    searchInput.value = '';
    MM.state.q = '';
    syncSearchUI();
    MM.refresh();
    searchInput.focus();
});
MM.on('reset', syncSearchUI);

// ===== Клавиатура =====
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;
document.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const typing = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable);
    if (!typing) {
        const konamiKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (konamiKey === konamiSequence[konamiIndex]) {
            konamiIndex++;
            if (konamiIndex === konamiSequence.length) {
                konamiIndex = 0;
                openMemeModal();
            }
        } else {
            konamiIndex = konamiKey === konamiSequence[0] ? 1 : 0;
        }
    }
    // открытый диалог (просмотрщик, Mine-imator, версии, мем) получает клавиши сам
    if (MM.dialog.top()) { MM.dialog.keydown(e); return; }
    // главная: стрелки ничего не листают (не мешают коду Konami)
    if (e.key === 'Escape') {
        if (MM.closeDropdowns(true)) { e.preventDefault(); return; }
        if (typing) {
            if (searchInput.value && document.activeElement === searchInput) {
                searchClear.click();
            } else {
                document.activeElement.blur();
            }
        }
        return;
    }
    // «/» — фокус в поиск
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
    }
});
// ===== Высота шапки (для отступов и модалок) =====
const headerEl = document.getElementById('header');
function updateHeaderHeight() {
    document.documentElement.style.setProperty('--header-h', headerEl.offsetHeight + 'px');
}
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(headerEl);
else window.addEventListener('resize', updateHeaderHeight);
updateHeaderHeight();

// ===== Старт =====
(async function init() {
    updateTranslations();
    MM.readListState();
    syncSearchUI();
    syncSortUI();
    MM.gallery.initGrid();
    try {
        await MM.loadProjects();
    } catch (err) {
        console.warn('Minimate: projects/index.json', err);
        MM.gallery.showMessage('load_error_title', 'load_error_text', true);
        return;
    }
    if (!MM.state.projects.length) {
        MM.gallery.showMessage('empty_data_title', 'empty_data_text', false);
        return;
    }
    MM.gallery.initHero();
    MM.gallery.render(false);
    // глубокая ссылка ?w=id&i=n (i с 1): открыть без новой записи в истории
    const sp = MM.url.params();
    const w = sp.get('w');
    if (w && MM.findProject(w)) MM.openWork(w, Math.max(0, (parseInt(sp.get('i'), 10) || 1) - 1), -1, { history: true, deep: true });
})();
