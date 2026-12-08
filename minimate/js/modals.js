/* Диалоги: общая логика (стек, фокус, inert, Tab), модалки Mine-imator, версий и мема, ленивая загрузка просмотрщика */
'use strict';

// ===== Стек открытых диалогов =====
// Каждый диалог — .modal-overlay с панелью [role=dialog] внутри.
// Пока диалог открыт, всё остальное в body получает inert (кроме тостов).
const dialogStack = [];
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, iframe, video[controls], [tabindex]:not([tabindex="-1"])';

function focusables(root) {
    return [...root.querySelectorAll(FOCUSABLE)].filter(el => el.getClientRects().length > 0 && !el.closest('[hidden], [inert]'));
}
function applyInert() {
    const top = dialogStack.length ? dialogStack[dialogStack.length - 1].overlay : null;
    [...document.body.children].forEach(el => {
        if (el.tagName === 'SCRIPT' || el.id === 'toastContainer') return;
        el.inert = !!top && el !== top;
    });
    document.documentElement.classList.toggle('mm-locked', !!top);
}
function topDialog() {
    return dialogStack.length ? dialogStack[dialogStack.length - 1] : null;
}

MM.dialog = {
    // opts: { opener, initialFocus, close() — как закрывать по Esc, onKey(e) — true, если клавиша обработана, onClose(), fallbackFocus() }
    open(overlay, opts = {}) {
        if (dialogStack.some(d => d.overlay === overlay)) return;
        const entry = { overlay, opts, opener: opts.opener || document.activeElement };
        dialogStack.push(entry);
        clearTimeout(overlay._hideTimer);
        overlay.hidden = false;
        void overlay.offsetWidth; // кадр без .active, чтобы сработал переход появления
        overlay.classList.add('active');
        applyInert();
        const panel = overlay.querySelector('[role="dialog"]') || overlay;
        const first = opts.initialFocus || focusables(panel)[0] || panel;
        try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
    },
    // restore: вернуть фокус тому, кто открыл диалог
    close(overlay, restore = true) {
        const k = dialogStack.findIndex(d => d.overlay === overlay);
        if (k < 0) return false;
        const [entry] = dialogStack.splice(k, 1);
        overlay.classList.remove('active');
        // после затухания убрать из раскладки совсем
        overlay._hideTimer = setTimeout(() => { if (!overlay.classList.contains('active')) overlay.hidden = true; }, 320);
        applyInert();
        if (entry.opts.onClose) entry.opts.onClose();
        if (restore) {
            let to = entry.opener;
            if (!to || !to.isConnected || to.closest('[inert]') || to === document.body) {
                to = entry.opts.fallbackFocus ? entry.opts.fallbackFocus() : null;
            }
            if (to && to.focus) { try { to.focus({ preventScroll: true }); } catch (e) { to.focus(); } }
        }
        return true;
    },
    isOpen: overlay => dialogStack.some(d => d.overlay === overlay),
    top: () => (topDialog() ? topDialog().overlay : null),
    // Клавиши верхнего диалога: Tab по кругу внутри, Esc закрывает
    keydown(e) {
        const d = topDialog();
        if (!d) return false;
        if (e.key === 'Tab') {
            const panel = d.overlay.querySelector('[role="dialog"]') || d.overlay;
            const list = focusables(panel);
            if (!list.length) { e.preventDefault(); panel.focus(); return true; }
            const i = list.indexOf(document.activeElement);
            if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
            else if (!e.shiftKey && (i === -1 || i === list.length - 1)) { e.preventDefault(); list[0].focus(); }
            return true;
        }
        if (d.opts.onKey && d.opts.onKey(e)) return true;
        if (e.key === 'Escape') { e.preventDefault(); (d.opts.close || (() => MM.dialog.close(d.overlay)))(); return true; }
        return false;
    }
};
// Фокус «убежал» из диалога (клик по фону и т.п.) — вернуть внутрь
document.addEventListener('focusin', e => {
    const d = topDialog();
    if (!d || d.overlay.contains(e.target) || e.target.closest('#toastContainer')) return;
    const panel = d.overlay.querySelector('[role="dialog"]') || d.overlay;
    (focusables(panel)[0] || panel).focus();
});

// Клик по затемнению вокруг панели закрывает диалог
function closeOnBackdrop(overlay, close) {
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
}
// Ленивая подгрузка картинки модалки (data-src -> src) только при открытии
function loadLazyImg(root) {
    const img = root.querySelector('img[data-src]');
    if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
}

// ===== Mine-imator, версии, мем =====
const miModalOverlay = document.getElementById('miModalOverlay');
const versionModalOverlay = document.getElementById('versionModalOverlay');
const memeOverlay = document.getElementById('memeOverlay');

function openMIModal(opener) {
    loadLazyImg(miModalOverlay);
    MM.dialog.open(miModalOverlay, { opener, close: closeMIModal });
    playOpen();
}
function closeMIModal() { if (MM.dialog.close(miModalOverlay)) playClose(); }
function openVersionModal() {
    MM.dialog.open(versionModalOverlay, { close: closeVersionModal });
    playOpen();
}
function closeVersionModal() { if (MM.dialog.close(versionModalOverlay)) playClose(); }
function openMemeModal() {
    if (MM.dialog.isOpen(memeOverlay)) return;
    loadLazyImg(memeOverlay);
    MM.dialog.open(memeOverlay, { close: closeMemeModal });
    playSecret();
}
function closeMemeModal() { if (MM.dialog.close(memeOverlay)) playClose(); }
MM.openMIModal = openMIModal;
MM.openMemeModal = openMemeModal;

document.getElementById('miModalClose').addEventListener('click', closeMIModal);
document.getElementById('btnArchive').addEventListener('click', openVersionModal);
document.getElementById('versionModalClose').addEventListener('click', closeVersionModal);
// «Назад»: окно Mine-imator под версиями так и осталось открытым, фокус вернётся на «Личный архив»
document.getElementById('versionBackBtn').addEventListener('click', closeVersionModal);
document.getElementById('memeClose').addEventListener('click', closeMemeModal);
closeOnBackdrop(miModalOverlay, closeMIModal);
closeOnBackdrop(versionModalOverlay, closeVersionModal);
closeOnBackdrop(memeOverlay, closeMemeModal);

// ===== Просмотрщик: js/viewer.js и css/viewer.css грузятся при первом открытии работы =====
let viewerPromise = null;
function injectOnce(tag, attr, url) {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`${tag}[${attr}$="${url}"]`)) { resolve(); return; }
        const el = document.createElement(tag);
        if (tag === 'link') { el.rel = 'stylesheet'; el.href = url; document.head.appendChild(el); }
        else { el.src = url; el.async = false; document.body.appendChild(el); }
        el.onload = () => resolve();
        el.onerror = () => { el.remove(); reject(new Error(url)); };
    });
}
MM.loadViewer = function () {
    if (MM.viewer) return Promise.resolve(MM.viewer);
    if (!viewerPromise) {
        // стили ждём, чтобы панель не мелькнула без оформления
        viewerPromise = Promise.all([injectOnce('link', 'href', 'css/viewer.css'), injectOnce('script', 'src', 'js/viewer.js')])
            .then(() => {
                if (!MM.viewer) throw new Error('viewer');
                return MM.viewer;
            })
            .catch(err => { viewerPromise = null; throw err; });
    }
    return viewerPromise;
};
// Подгрузить заранее, когда пользователь явно целится в работу (наведение или фокус на карточке)
function prefetchViewer(e) {
    if (!e.target.closest || !e.target.closest('.card, #heroRandom')) return;
    document.removeEventListener('pointerover', prefetchViewer);
    document.removeEventListener('focusin', prefetchViewer);
    MM.loadViewer().catch(() => {});
}
document.addEventListener('pointerover', prefetchViewer, { passive: true });
document.addEventListener('focusin', prefetchViewer);

// ===== История: «Назад» закрывает работу, «Вперёд» открывает снова =====
window.addEventListener('popstate', () => {
    const sp = MM.url.params();
    const w = sp.get('w');
    const i = Math.max(0, (parseInt(sp.get('i'), 10) || 1) - 1);
    if (w && MM.findProject(w)) {
        MM.openWork(w, i, -1, { history: true });
    } else {
        MM.pendingOpen = null;
        if (MM.viewer && MM.viewer.isOpen()) MM.viewer.close({ history: true });
    }
});
