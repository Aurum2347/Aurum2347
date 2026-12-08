/* Тосты в духе «Достижение получено!»: тёмная панель, пиксельная иконка, выезд справа сверху */
'use strict';

// Пиксельные иконки 10×10: '#' — закрашенный пиксель
const TOAST_ICONS = {
    success: ['..........', '........##', '.......###', '##....###.', '###..###..', '.######...', '..####....', '...##.....', '..........', '..........'],
    error: ['##......##', '###....###', '.###..###.', '..######..', '...####...', '...####...', '..######..', '.###..###.', '###....###', '##......##'],
    info: ['....##....', '....##....', '..........', '...###....', '....##....', '....##....', '....##....', '....##....', '...####...', '..........']
};
const toastIconCache = {};
function toastIcon(type) {
    if (!toastIconCache[type]) {
        let d = '';
        (TOAST_ICONS[type] || TOAST_ICONS.info).forEach((row, y) => {
            for (let x = 0; x < row.length; x++) if (row[x] === '#') d += `M${x} ${y}h1v1h-1z`;
        });
        toastIconCache[type] = `<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
    }
    return toastIconCache[type];
}

const TOAST_MAX = 3;
const TOAST_MS = 3200;
// type: success | error | info
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    if (!TOAST_ICONS[type]) type = 'info';
    const toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.innerHTML = toastIcon(type);
    const body = document.createElement('span');
    body.className = 'toast-body';
    const title = document.createElement('span');
    title.className = 'toast-title';
    title.textContent = t('toast_title_' + type);
    const text = document.createElement('span');
    text.className = 'toast-text';
    text.textContent = message;
    body.append(title, text);
    toast.append(icon, body);
    // не больше трёх сразу: старые уходят
    const live = container.querySelectorAll('.toast:not(.leaving)');
    for (let k = 0; k <= live.length - TOAST_MAX; k++) hideToast(live[k]);
    container.appendChild(toast);
    if (type === 'error') { if (typeof playError === 'function') playError(); }
    else if (typeof playSuccess === 'function') playSuccess();
    // следующий кадр — чтобы сработал переход выезда
    requestAnimationFrame(() => toast.classList.add('visible'));
    toast._timer = setTimeout(() => hideToast(toast), TOAST_MS);
    return toast;
}
function hideToast(toast) {
    if (!toast || toast.classList.contains('leaving')) return;
    clearTimeout(toast._timer);
    toast.classList.add('leaving');
    toast.classList.remove('visible');
    const done = () => toast.remove();
    toast.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 400); // запасной вариант (переходы выключены)
}
MM.toast = showToast;
