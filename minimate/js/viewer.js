/* Просмотрщик работ: грузится лениво (MM.loadViewer), сам строит свою разметку.
   Кадры, миниатюры, зум к курсору с подменой на оригинал, жесты, работа ←/→, ссылки ?w=&i= */
(function () {
'use strict';

// ===== Иконки (24×24) =====
const IC = {
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    left: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
    right: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
    workPrev: 'M18.41 7.41L17 6l-6 6 6 6 1.41-1.41L13.83 12zM12.41 7.41L11 6l-6 6 6 6 1.41-1.41L7.83 12z',
    workNext: 'M5.59 7.41L7 6l6 6-6 6-1.41-1.41L10.17 12zM11.59 7.41L13 6l6 6-6 6-1.41-1.41L16.17 12z',
    download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
    copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    zoomIn: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm.5-7H9v2H7v1h2v2h1v-2h2V9h-2z',
    zoomOut: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7z',
    full: 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
    play: 'M8 5v14l11-7z',
    loop: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
    shot: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
    warn: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
    cube: 'M21 16.5c0 .38-.21.71-.53.88l-7.9 4.44c-.16.12-.36.18-.57.18s-.41-.06-.57-.18l-7.9-4.44A.99.99 0 0 1 3 16.5v-9c0-.38.21-.71.53-.88l7.9-4.44c.16-.12.36-.18.57-.18s.41.06.57.18l7.9 4.44c.32.17.53.5.53.88v9z',
    send: 'M2.01 21L23 12 2.01 3 2 10l15 2-15 2z',
    open: 'M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z'
};
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// кнопка-иконка с подписью для экранного диктора (подпись — ключ i18n)
const iconBtn = (cls, icon, key) =>
    `<button type="button" class="${cls}" data-i18n-aria="${key}" data-i18n-title="${key}">${svg(icon)}</button>`;

function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZMAX = 5;      // предел зума
const HD_AT = 1.5;   // выше этого зума показываем оригинал вместо webp

// ===== Разметка (строится один раз) =====
const overlay = h('div', 'modal-overlay viewer-overlay');
overlay.id = 'viewerOverlay';
overlay.hidden = true;
overlay.innerHTML = `
<div class="viewer" role="dialog" aria-modal="true" aria-labelledby="vTitle" tabindex="-1">
  <header class="v-top">
    <div class="v-worknav">
      ${iconBtn('v-ibtn v-work-prev', IC.workPrev, 'prev_work')}
      <span class="v-workpos" aria-live="polite"></span>
      ${iconBtn('v-ibtn v-work-next', IC.workNext, 'next_work')}
    </div>
    <div class="v-heading">
      <h2 class="v-title" id="vTitle"></h2>
      <span class="v-sub"></span>
    </div>
    ${iconBtn('modal-close v-close', IC.close, 'close')}
  </header>
  <div class="v-stage">
    <div class="v-track"></div>
    ${iconBtn('v-arrow v-prev', IC.left, 'prev_image')}
    ${iconBtn('v-arrow v-next', IC.right, 'next_image')}
    <div class="v-tools">
      ${iconBtn('v-ibtn v-zoom-out', IC.zoomOut, 'zoom_out')}
      <button type="button" class="v-ibtn v-zoom-val" data-i18n-aria="zoom_reset" data-i18n-title="zoom_reset">100%</button>
      ${iconBtn('v-ibtn v-zoom-in', IC.zoomIn, 'zoom_in')}
      ${iconBtn('v-ibtn v-full', IC.full, 'fullscreen')}
    </div>
    <span class="v-count" aria-live="polite"></span>
  </div>
  <div class="v-thumbs" role="group" data-i18n-aria="thumbs_label"></div>
  <aside class="v-side">
    <div class="v-info">
      <p class="v-desc"></p>
      <h3 class="v-h" data-i18n="info_image"></h3>
      <dl class="v-meta v-meta-img"></dl>
      <h3 class="v-h" data-i18n="info_work"></h3>
      <dl class="v-meta v-meta-work"></dl>
      <p class="v-total"></p>
      <div class="v-project"></div>
    </div>
    <div class="v-actions">
      <div class="v-row v-row-img">
        <button type="button" class="mc-btn v-dl">${svg(IC.download)}<span data-i18n="download_original"></span></button>
        <button type="button" class="mc-btn mc-btn-stone v-copy">${svg(IC.copy)}<span data-i18n="copy_image"></span></button>
      </div>
      <div class="v-row v-row-video" hidden>
        <button type="button" class="mc-btn mc-btn-stone v-loop" aria-pressed="true">${svg(IC.loop)}<span data-i18n="video_loop"></span></button>
        <button type="button" class="mc-btn mc-btn-stone v-shot">${svg(IC.shot)}<span data-i18n="video_shot"></span></button>
      </div>
      <button type="button" class="mc-btn mc-btn-stone v-link" data-i18n-title="copy_link_title">${svg(IC.link)}<span data-i18n="copy_link"></span></button>
      <div class="v-row">
        <button type="button" class="mc-btn mc-btn-purple v-mi">${svg(IC.cube)}<span data-i18n="mi_get"></span></button>
        <a class="mc-btn mc-btn-tg v-tg" href="https://t.me/aurums2347" target="_blank" rel="noopener" data-i18n-title="tg_write">${svg(IC.send)}<span>Telegram</span></a>
      </div>
      <p class="v-keys" data-i18n="keys_hint"></p>
    </div>
  </aside>
</div>`;
document.body.insertBefore(overlay, document.getElementById('toastContainer'));

const $ = s => overlay.querySelector(s);
const ui = {
    panel: $('.viewer'), title: $('.v-title'), sub: $('.v-sub'), workPos: $('.v-workpos'),
    workPrev: $('.v-work-prev'), workNext: $('.v-work-next'), close: $('.v-close'),
    stage: $('.v-stage'), track: $('.v-track'), prev: $('.v-prev'), next: $('.v-next'),
    tools: $('.v-tools'), zoomIn: $('.v-zoom-in'), zoomOut: $('.v-zoom-out'), zoomVal: $('.v-zoom-val'),
    full: $('.v-full'), count: $('.v-count'), thumbs: $('.v-thumbs'),
    side: $('.v-side'), info: $('.v-info'), desc: $('.v-desc'), metaImg: $('.v-meta-img'), metaWork: $('.v-meta-work'),
    total: $('.v-total'), project: $('.v-project'),
    rowImg: $('.v-row-img'), rowVideo: $('.v-row-video'), dl: $('.v-dl'), copy: $('.v-copy'),
    loop: $('.v-loop'), shot: $('.v-shot'), link: $('.v-link'), mi: $('.v-mi')
};
// подписи по data-i18n* только внутри просмотрщика
function translateStatic() {
    overlay.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    overlay.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
    overlay.querySelectorAll('[data-i18n-title]').forEach(e => { e.title = t(e.dataset.i18nTitle); });
}
translateStatic();
if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) ui.full.hidden = true;

// ===== Состояние =====
let P = null;           // открытый проект
let items = [];         // его кадры
let cur = 0;            // текущий кадр (с 0)
let isOpen = false;
let opener = null;      // кто открыл (вернуть фокус)
let firstId = null;     // с какой работы открыли
const sizeCache = new Map(); // размер оригинала, если его нет в данных (HEAD)

const name = () => localized(P.name, P.id);
const isNum = v => typeof v === 'number' && v >= 0;
const extOf = src => ((String(src || '').split('?')[0].match(/\.([a-z0-9]+)$/i) || [])[1] || '').toLowerCase();

// ===== Слайды =====
function makeSlide(item, k) {
    const s = h('div', 'v-slide');
    const bg = item.thumb || item.poster;
    if (bg) { const b = h('div', 'v-slide-bg'); b.dataset.bg = bg; s.appendChild(b); }
    if (item.type === 'youtube') {
        const btn = h('button', 'v-yt');
        btn.type = 'button';
        btn.setAttribute('aria-label', t('video_play'));
        if (item.poster) { const im = h('img'); im.alt = ''; im.dataset.src = item.poster; btn.appendChild(im); }
        btn.insertAdjacentHTML('beforeend', `<span class="v-playicon">${svg(IC.play)}</span>`);
        btn.addEventListener('click', () => {
            playClick();
            const f = h('iframe', 'v-ytframe');
            f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.id)}?autoplay=1&rel=0`;
            f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            f.allowFullscreen = true;
            f.title = name();
            btn.hidden = true;
            s.appendChild(f);
            f.focus();
        });
        s.appendChild(btn);
    } else if (item.type === 'video') {
        const v = h('video', 'v-video');
        v.preload = 'none';
        v.controls = true;
        v.loop = true;
        v.playsInline = true;
        if (item.poster) v.poster = item.poster;
        v.dataset.src = item.src;
        v.setAttribute('aria-label', t('img_alt', { name: name(), n: k + 1 }));
        const err = h('div', 'v-error');
        err.hidden = true;
        err.appendChild(h('span', '', t('video_error')));
        const a = h('a', 'mc-btn mc-btn-small mc-btn-stone');
        a.href = item.src; a.target = '_blank'; a.rel = 'noopener';
        a.innerHTML = svg(IC.open);
        a.appendChild(h('span', '', t('video_open')));
        err.appendChild(a);
        v.addEventListener('error', () => { err.hidden = false; v.hidden = true; });
        // на старте видео обновить его кнопки (повтор, кадр)
        v.addEventListener('play', () => syncVideoRow());
        s.append(v, err);
    } else {
        const im = h('img', 'v-img');
        im.alt = t('img_alt', { name: name(), n: k + 1 });
        im.draggable = false;
        im.decoding = 'async';
        im.dataset.src = item.view || item.src;
        const ld = h('div', 'v-loader');
        ld.innerHTML = '<span></span><span></span><span></span>';
        ld.setAttribute('aria-label', t('img_loading'));
        ld.setAttribute('role', 'img');
        s.append(im, ld);
        s.classList.add('is-loading');
    }
    return s;
}
// подгрузить кадр k (картинка, фон, постер, видео без предзагрузки)
function loadSlide(k) {
    const s = ui.track.children[k];
    if (!s || s._loaded) return;
    s._loaded = true;
    const b = s.querySelector('.v-slide-bg');
    if (b) b.style.backgroundImage = `url("${b.dataset.bg}")`;
    const im = s.querySelector('img[data-src]');
    if (im) {
        const done = ok => {
            s.classList.remove('is-loading');
            if (ok) { s.classList.add('is-ready'); if (k === cur) renderImageInfo(); return; }
            if (!im.classList.contains('v-img')) return;
            s.classList.add('is-error');
            const e = h('div', 'v-error');
            e.appendChild(h('span', '', t('img_error')));
            s.appendChild(e);
        };
        im.addEventListener('load', () => done(true), { once: true });
        im.addEventListener('error', () => done(false), { once: true });
        im.src = im.dataset.src;
        im.removeAttribute('data-src');
    }
    const v = s.querySelector('video[data-src]');
    if (v) { v.src = v.dataset.src; v.removeAttribute('data-src'); }
}
// остановить видео и встройки YouTube (на смене кадра и закрытии)
function stopMedia() {
    ui.track.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) {} });
    ui.track.querySelectorAll('.v-ytframe').forEach(f => {
        const btn = f.parentElement.querySelector('.v-yt');
        if (btn) btn.hidden = false;
        f.remove();
    });
}
const curSlide = () => ui.track.children[cur] || null;
const curImg = () => { const s = curSlide(); return s ? s.querySelector('img.v-img') : null; };
const curVideo = () => { const s = curSlide(); return s ? s.querySelector('video') : null; };

// ===== Тексты и сведения =====
function metaRows(dl, rows) {
    dl.textContent = '';
    rows.forEach(([key, val]) => {
        if (val === null) return;
        const row = h('div', 'v-mrow');
        row.append(h('dt', '', t(key)), h('dd', '', val || t('info_unknown')));
        dl.appendChild(row);
    });
}
// кадр: разрешение, вес оригинала, формат (из полей w/h/bytes, иначе — что удалось узнать)
function renderImageInfo() {
    const it = items[cur];
    if (!it) return;
    const im = curImg();
    let res = it.w && it.h ? `${it.w} × ${it.h}` : '';
    // без w/h: натуральный размер, только если показан сам оригинал
    if (!res && im && im.naturalWidth && (im.currentSrc || '').endsWith(encodeURI(it.src).split('/').pop())) {
        res = `${im.naturalWidth} × ${im.naturalHeight}`;
    }
    let bytes = isNum(it.bytes) ? it.bytes : sizeCache.get(it.src);
    if (bytes === undefined && it.src && it.type !== 'youtube') fetchSize(it.src);
    const ext = it.type === 'youtube' ? 'YouTube' : extOf(it.src).toUpperCase().replace('JPEG', 'JPG');
    metaRows(ui.metaImg, [
        ['info_resolution', it.type === 'youtube' ? null : res],
        ['info_filesize', it.type === 'youtube' ? null : (isNum(bytes) ? formatBytes(bytes) : '')],
        ['info_format', ext]
    ]);
}
// размер файла без enrich-данных: HEAD и Content-Length (один раз на файл)
function fetchSize(src) {
    sizeCache.set(src, null);
    fetch(src, { method: 'HEAD' }).then(r => {
        const n = parseInt(r.headers.get('content-length'), 10);
        sizeCache.set(src, r.ok && n >= 0 ? n : null);
        if (isOpen && items[cur] && items[cur].src === src) renderImageInfo();
    }).catch(() => {});
}
// итог по оригиналам: «Оригиналы: 3 файла, 11.2 MB»
function totalText() {
    const imgs = items.filter(it => it.type === 'image' && it.src);
    if (!imgs.length) return '';
    const n = imgs.length;
    let sum = isNum(P.totalBytes) ? P.totalBytes : null;
    if (sum === null && imgs.every(it => isNum(it.bytes))) sum = imgs.reduce((a, it) => a + it.bytes, 0);
    const files = plural(n, 'files');
    return sum === null ? t('originals_count', { n, files }) : t('originals_total', { n, files, size: formatBytes(sum) });
}
// файл проекта: ссылка или честная причина, почему его нет
const DL_REASON = {
    lost: ['dl_lost', 'dl_lost_text'],
    too_big: ['dl_too_big', 'too_big_tooltip'],
    disabled: ['dl_disabled', 'disabled_tooltip']
};
function renderProject() {
    const box = ui.project;
    box.textContent = '';
    const dl = P.download || { kind: 'none', reason: 'lost' };
    box.appendChild(h('h3', 'v-h', t('project_file')));
    if (dl.kind === 'none' || !dl.url) {
        const [title, text] = DL_REASON[dl.reason] || ['dl_unknown', 'dl_lost_text'];
        const st = h('div', 'v-status v-status--' + (DL_REASON[dl.reason] ? dl.reason : 'unknown'));
        st.innerHTML = svg(IC.warn);
        const tx = h('span', 'v-status-text');
        tx.append(h('strong', '', t(title)), h('span', '', t(text)));
        st.appendChild(tx);
        box.appendChild(st);
        return;
    }
    const a = h('a', 'mc-btn mc-btn-forest v-project-dl');
    a.href = dl.url;
    if (dl.kind === 'local') a.setAttribute('download', `minimate-${P.id}.${extOf(dl.url) || 'zip'}`);
    else { a.target = '_blank'; a.rel = 'noopener'; }
    a.innerHTML = svg(dl.kind === 'local' ? IC.download : IC.open);
    a.appendChild(h('span', '', t('download_project')));
    box.append(h('p', 'v-note', t('dl_ready')), a);
}
function renderText() {
    ui.title.textContent = name();
    ui.sub.textContent = (P.type === 'animation' ? t('type_animation') : t('type_render')) + ' · ' + formatDateAbs(P.date);
    const d = localized(P.description, '');
    ui.desc.textContent = d;
    ui.desc.hidden = !d;
    metaRows(ui.metaWork, [
        ['tech_type', P.type === 'animation' ? t('type_animation') : t('type_render')],
        ['tech_date', formatDateAbs(P.date)],
        ['info_frames', String(items.length)]
    ]);
    const tot = totalText();
    ui.total.textContent = tot;
    ui.total.hidden = !tot;
    renderProject();
}

// ===== Миниатюры =====
function renderThumbs() {
    ui.thumbs.textContent = '';
    ui.thumbs.hidden = items.length < 2;
    if (items.length < 2) return;
    items.forEach((it, k) => {
        const b = h('button', 'v-thumb');
        b.type = 'button';
        b.setAttribute('aria-label', t('thumb_label', { n: k + 1 }));
        const src = it.thumb || it.poster;
        if (src) {
            const im = h('img');
            im.alt = '';
            im.loading = 'lazy';
            im.decoding = 'async';
            im.src = src;
            b.appendChild(im);
        }
        if (it.type !== 'image') b.insertAdjacentHTML('beforeend', `<span class="v-playicon">${svg(IC.play)}</span>`);
        b.addEventListener('click', () => goTo(k));
        ui.thumbs.appendChild(b);
    });
}

// ===== Кадры: показ, переход, адрес =====
// лента слайдов: с анимацией при листании, без неё при открытии
function setTrack(animate) {
    ui.track.classList.toggle('no-anim', !animate);
    ui.track.style.transform = `translate3d(${-cur * 100}%, 0, 0)`;
    if (!animate) { void ui.track.offsetWidth; ui.track.classList.remove('no-anim'); }
}
function showImage(animate) {
    const n = items.length;
    setTrack(animate);
    [...ui.track.children].forEach((s, k) => {
        const on = k === cur;
        s.classList.toggle('is-current', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        s.inert = !on;
    });
    [...ui.thumbs.children].forEach((b, k) => {
        if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    // активная миниатюра — в центр ленты (страница не прокручивается)
    const tb = ui.thumbs.children[cur];
    if (tb && !ui.thumbs.hidden) {
        const left = tb.offsetLeft - (ui.thumbs.clientWidth - tb.offsetWidth) / 2;
        ui.thumbs.scrollTo({ left, behavior: animate && !reduceMotion() ? 'smooth' : 'auto' });
    }
    ui.count.textContent = n > 1 ? `${cur + 1} / ${n}` : '';
    ui.count.title = n > 1 ? t('image_pos', { n: cur + 1, total: n }) : '';
    ui.count.hidden = n < 2;
    loadSlide(cur);
    if (n > 1) { loadSlide((cur + 1) % n); loadSlide((cur - 1 + n) % n); }
    const it = items[cur] || { type: 'image' };
    const isImg = it.type === 'image';
    ui.rowImg.hidden = !isImg;
    ui.rowVideo.hidden = it.type !== 'video';
    ui.tools.hidden = !isImg;
    ui.stage.classList.toggle('on-media', !isImg);
    renderImageInfo();
    syncVideoRow();
    updateZoomUI();
    if (isOpen) writeUrl(false);
}
function goTo(k) {
    const n = items.length;
    if (n < 2) return;
    k = ((k % n) + n) % n;
    if (k === cur) return;
    stopMedia();
    resetZoom(true);
    cur = k;
    showImage(true);
    playSlide();
}
// ?w=id&i=n (n с 1; первый кадр — без i); push — новая запись истории
function writeUrl(push) {
    const ch = { w: P.id, i: cur > 0 ? cur + 1 : null };
    if (push) MM.url.set(ch, true, { mmViewer: 1 });
    else MM.url.set(ch, false, history.state);
}

// ===== Соседние работы (по текущей выборке галереи) =====
function workList() {
    const l = MM.gallery.list;
    return l && l.some(x => x.id === P.id) ? l : MM.state.projects;
}
function updateWorkNav() {
    const l = workList();
    const k = l.findIndex(x => x.id === P.id);
    ui.workPos.textContent = t('work_pos', { n: k + 1, total: l.length });
    ui.workPrev.disabled = ui.workNext.disabled = l.length < 2;
}
function stepWork(d) {
    const l = workList();
    if (l.length < 2) return;
    const k = l.findIndex(x => x.id === P.id);
    const nk = (k + d + l.length) % l.length;
    MM.openListIndex = l === MM.gallery.list ? nk : -1;
    showWork(l[nk], 0, d);
    playPage();
}
// показать работу p с кадра k; dir — откуда «въезжает» (для плавной смены)
function showWork(p, k, dir) {
    stopMedia();
    resetZoom(true);
    P = p;
    items = p.gallery && p.gallery.length ? p.gallery : (p.preview ? [{ type: 'image', src: p.preview }] : []);
    cur = Math.max(0, Math.min(items.length - 1, k | 0));
    ui.track.textContent = '';
    items.forEach((it, j) => ui.track.appendChild(makeSlide(it, j)));
    renderThumbs();
    renderText();
    updateWorkNav();
    ui.prev.hidden = ui.next.hidden = items.length < 2;
    ui.info.scrollTop = 0;
    showImage(false);
    if (dir && !reduceMotion()) {
        const x = dir > 0 ? 28 : -28;
        const ease = { duration: 280, easing: getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim() || 'ease-out' }; // токен --ease-out
        [ui.stage, ui.thumbs, ui.info].forEach(e => e.animate(
            [{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: 'none' }], ease));
        ui.title.animate([{ opacity: 0 }, { opacity: 1 }], ease);
    }
}

// ===== Зум и панорама =====
let zoom = 1, panX = 0, panY = 0;
const pointers = new Map();
let mode = null;     // 'pan' | 'pinch' | 'swipe' | null
let start = null;    // точка начала жеста
let zoomSoundAt = 0;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// видимый размер картинки при зуме 1 (object-fit: contain в рамке сцены)
function bounds() {
    const r = ui.stage.getBoundingClientRect();
    const im = curImg();
    const it = items[cur] || {};
    const nw = it.w || it.viewW || (im && im.naturalWidth) || r.width;
    const nh = it.h || it.viewH || (im && im.naturalHeight) || r.height;
    const f = Math.min(r.width / nw, r.height / nh);
    return { r, x: Math.max(0, (nw * f * zoom - r.width) / 2), y: Math.max(0, (nh * f * zoom - r.height) / 2) };
}
function clampPan() {
    const b = bounds();
    panX = clamp(panX, -b.x, b.x);
    panY = clamp(panY, -b.y, b.y);
}
// за краем — «резиновое» сопротивление
const rubber = (v, m) => (v > m ? m + (v - m) * 0.35 : v < -m ? -m + (v + m) * 0.35 : v);
// smooth — плавный переход (кнопки, колесо, двойной клик); без него — следом за пальцем
function apply(smooth) {
    const im = curImg();
    if (im) {
        im.classList.toggle('is-live', !smooth);
        im.style.transform = zoom === 1 && !panX && !panY ? '' : `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`;
    }
    ui.stage.classList.toggle('is-zoomed', zoom > 1);
    if (zoom > HD_AT) loadOriginal();
    updateZoomUI();
}
// зум до z так, чтобы точка экрана (sx, sy) осталась под курсором
function zoomTo(z, sx, sy, smooth = true) {
    z = clamp(z, 1, ZMAX);
    const r = ui.stage.getBoundingClientRect();
    const cx = (sx === undefined ? r.left + r.width / 2 : sx) - (r.left + r.width / 2);
    const cy = (sy === undefined ? r.top + r.height / 2 : sy) - (r.top + r.height / 2);
    const k = z / zoom;
    panX = cx - k * (cx - panX);
    panY = cy - k * (cy - panY);
    const was = zoom;
    zoom = z;
    if (zoom === 1) panX = panY = 0;
    clampPan();
    apply(smooth);
    const now = performance.now();
    if (z !== was && now - zoomSoundAt > 140) { zoomSoundAt = now; if (z > was) playZoomIn(); else playZoomOut(); }
}
function resetZoom(instant) {
    pointers.clear();
    mode = null;
    ui.stage.classList.remove('is-dragging');
    zoom = 1; panX = panY = 0;
    apply(!instant);
}
// выше HD_AT — подменить webp на оригинал (после полной загрузки, без мигания)
function loadOriginal() {
    const it = items[cur], im = curImg(), s = curSlide();
    if (!it || !im || !s || !it.src || !it.view || it.view === it.src || s._hd) return;
    s._hd = 'loading';
    const pre = new Image();
    pre.onload = () => {
        const done = () => {
            if (!im.isConnected) return;
            im.src = it.src;
            s._hd = 'ready';
            s.classList.add('is-hd');
            if (s === curSlide()) { updateZoomUI(); renderImageInfo(); }
        };
        if (pre.decode) pre.decode().then(done, done); else done();
    };
    pre.onerror = () => { s._hd = 'failed'; };
    pre.src = it.src;
}
function updateZoomUI() {
    const s = curSlide();
    ui.zoomVal.textContent = Math.round(zoom * 100) + '%' + (s && s._hd === 'ready' ? ' · ' + t('zoom_original') : '');
    ui.zoomVal.disabled = zoom === 1;
    ui.zoomOut.disabled = zoom === 1;
    ui.zoomIn.disabled = zoom >= ZMAX;
}
// двойной клик слушает сцена: после захвата указателя события приходят ей, а не картинке
function onDblClick(e) {
    if (!curImg() || e.target.closest('button, a, .v-error')) return;
    e.preventDefault();
    if (zoom > 1) resetZoom(false), playZoomOut();
    else zoomTo(2.5, e.clientX, e.clientY);
}

// ===== Жесты: перетаскивание при зуме, щипок, свайп (листать / вниз — закрыть) =====
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
ui.stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // кнопки, ссылки и плееры работают как обычно
    if (e.target.closest('button, a, input, video, iframe, .v-error')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { ui.stage.setPointerCapture(e.pointerId); } catch (err) {}
    if (pointers.size === 2 && curImg()) {
        if (mode === 'swipe') setTrack(true);
        const [a, b] = [...pointers.values()];
        start = { dist: dist(a, b), zoom };
        mode = 'pinch';
    } else if (pointers.size === 1) {
        start = { x: e.clientX, y: e.clientY, panX, panY };
        mode = zoom > 1 ? 'pan' : (e.pointerType === 'mouse' ? null : 'swipe');
        if (mode === 'pan') ui.stage.classList.add('is-dragging');
    }
});
ui.stage.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (mode === 'pinch' && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        if (start.dist > 0) zoomTo(start.zoom * dist(a, b) / start.dist, (a.x + b.x) / 2, (a.y + b.y) / 2, false);
    } else if (mode === 'pan') {
        const b = bounds();
        panX = rubber(start.panX + e.clientX - start.x, b.x);
        panY = rubber(start.panY + e.clientY - start.y, b.y);
        apply(false);
    } else if (mode === 'swipe' && items.length > 1) {
        // лента едет за пальцем
        const dx = e.clientX - start.x;
        if (Math.abs(dx) > Math.abs(e.clientY - start.y)) {
            ui.track.classList.add('no-anim');
            ui.track.style.transform = `translate3d(calc(${-cur * 100}% + ${dx}px), 0, 0)`;
        }
    }
});
function onPointerEnd(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (mode === 'swipe') {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        mode = null;
        ui.track.classList.remove('no-anim');
        if (e.type === 'pointerup') {
            if (dy > 90 && dy > Math.abs(dx) * 1.5) { close(); return; }
            if (items.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) { goTo(cur + (dx < 0 ? 1 : -1)); return; }
        }
        setTrack(true);
        return;
    }
    if (mode === 'pinch' && pointers.size === 1) {
        // остался один палец — продолжаем перетаскивать
        const pt = [...pointers.values()][0];
        start = { x: pt.x, y: pt.y, panX, panY };
        mode = zoom > 1 ? 'pan' : null;
        return;
    }
    if (pointers.size === 0) {
        if (mode === 'pan' || mode === 'pinch') { clampPan(); apply(true); }
        mode = null;
        ui.stage.classList.remove('is-dragging');
    }
}
ui.stage.addEventListener('dblclick', onDblClick);
ui.stage.addEventListener('pointerup', onPointerEnd);
ui.stage.addEventListener('pointercancel', onPointerEnd);
ui.stage.addEventListener('wheel', e => {
    if (!curImg() || e.target.closest('.v-tools')) return;
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    // щипок на тачпаде приходит как ctrl+колесо с мелким шагом
    zoomTo(zoom * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX, e.clientY, true);
}, { passive: false });

// ===== Действия: скачать, копировать картинку, ссылка, видео =====
let busy = false;
async function downloadOriginal() {
    const it = items[cur];
    if (!it || it.type !== 'image' || busy) return;
    busy = true;
    ui.dl.setAttribute('aria-busy', 'true');
    try {
        const r = await fetch(it.src);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const url = URL.createObjectURL(await r.blob());
        const a = h('a');
        a.href = url;
        a.download = `minimate-${P.id}-${cur + 1}.${extOf(it.src) || 'png'}`;
        overlay.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        showToast(t('toast_downloaded'), 'success');
    } catch (err) {
        showToast(t('toast_download_error'), 'error');
    } finally {
        busy = false;
        ui.dl.removeAttribute('aria-busy');
    }
}
// буфер обмена понимает только PNG: JPG перерисовываем
function toPng(blob) {
    if (blob.type === 'image/png') return Promise.resolve(blob);
    return createImageBitmap(blob).then(bmp => new Promise((res, rej) => {
        const c = document.createElement('canvas');
        c.width = bmp.width;
        c.height = bmp.height;
        c.getContext('2d').drawImage(bmp, 0, 0);
        c.toBlob(b => (b ? res(b) : rej(new Error('png'))), 'image/png');
    }));
}
function copyImage() {
    const it = items[cur];
    if (!it || it.type !== 'image') return;
    if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) {
        showToast(t('toast_copy_unsupported'), 'error');
        return;
    }
    // Safari: write() вызываем сразу в обработчике клика, а саму картинку отдаём обещанием
    const data = fetch(it.src).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); }).then(toPng);
    let ci;
    try { ci = new ClipboardItem({ 'image/png': data }); } catch (err) { showToast(t('toast_copy_unsupported'), 'error'); return; }
    navigator.clipboard.write([ci]).then(
        () => showToast(t('toast_copied'), 'success'),
        () => showToast(t('toast_copy_error'), 'error'));
}
// чистая ссылка на работу и кадр: ?w=id&i=n (n с 1)
function workLink() {
    const u = new URL(location.href);
    u.search = '';
    u.hash = '';
    u.searchParams.set('w', P.id);
    u.searchParams.set('i', cur + 1);
    return u.href;
}
function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    return legacyCopy(text);
}
function legacyCopy(text) {
    const ta = h('textarea', 'v-copybuf');
    ta.value = text;
    ta.setAttribute('readonly', '');
    overlay.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) {}
    ta.remove();
    ui.link.focus();
    return ok ? Promise.resolve() : Promise.reject(new Error('copy'));
}
function copyLink() {
    copyText(workLink()).then(
        () => showToast(t('toast_link_copied'), 'success'),
        () => showToast(t('toast_link_error'), 'error'));
}
function syncVideoRow() {
    const v = curVideo();
    ui.loop.setAttribute('aria-pressed', v && v.loop ? 'true' : 'false');
}
function toggleLoop() {
    const v = curVideo();
    if (!v) return;
    v.loop = !v.loop;
    syncVideoRow();
    showToast(t(v.loop ? 'toast_loop_on' : 'toast_loop_off'), 'info');
}
function saveFrame() {
    const v = curVideo();
    try {
        if (!v || !v.videoWidth) throw new Error('no frame');
        const c = document.createElement('canvas');
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        c.toBlob(b => {
            if (!b) { showToast(t('toast_screenshot_error'), 'error'); return; }
            const url = URL.createObjectURL(b);
            const a = h('a');
            a.href = url;
            a.download = `minimate-${P.id}-${cur + 1}-${Math.floor(v.currentTime)}s.png`;
            overlay.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 5000);
            showToast(t('toast_screenshot'), 'success');
        }, 'image/png');
    } catch (err) {
        showToast(t('toast_screenshot_error'), 'error');
    }
}
function toggleFull() {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = ui.stage.requestFullscreen || ui.stage.webkitRequestFullscreen;
    if (!req) return;
    const r = req.call(ui.stage);
    if (r && r.catch) r.catch(() => {});
}

// ===== Кнопки =====
ui.close.addEventListener('click', () => close());
ui.prev.addEventListener('click', () => goTo(cur - 1));
ui.next.addEventListener('click', () => goTo(cur + 1));
ui.workPrev.addEventListener('click', () => stepWork(-1));
ui.workNext.addEventListener('click', () => stepWork(1));
ui.zoomIn.addEventListener('click', () => zoomTo(zoom * 1.5));
ui.zoomOut.addEventListener('click', () => zoomTo(zoom / 1.5));
ui.zoomVal.addEventListener('click', () => { if (zoom > 1) { resetZoom(false); playZoomOut(); } });
ui.full.addEventListener('click', toggleFull);
ui.dl.addEventListener('click', downloadOriginal);
ui.copy.addEventListener('click', copyImage);
ui.link.addEventListener('click', copyLink);
ui.loop.addEventListener('click', toggleLoop);
ui.shot.addEventListener('click', saveFrame);
ui.mi.addEventListener('click', () => MM.openMIModal(ui.mi));
overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

// ===== Клавиши (их передаёт MM.dialog, пока просмотрщик сверху) =====
function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return false;
    const tag = e.target && e.target.tagName;
    // в плеере и ползунках стрелки работают как обычно
    if (tag === 'VIDEO' || tag === 'INPUT' || tag === 'IFRAME') return false;
    const k = e.key;
    if (k === 'PageDown' || (e.shiftKey && k === 'ArrowRight')) stepWork(1);
    else if (k === 'PageUp' || (e.shiftKey && k === 'ArrowLeft')) stepWork(-1);
    else if (k === 'ArrowRight') goTo(cur + 1);
    else if (k === 'ArrowLeft') goTo(cur - 1);
    else if (k === 'Home' && items.length > 1) goTo(0);
    else if (k === 'End' && items.length > 1) goTo(items.length - 1);
    else if (/^[1-9]$/.test(k) && +k <= items.length) goTo(+k - 1);
    else if ((k === '+' || k === '=') && curImg()) zoomTo(zoom * 1.5);
    else if (k === '-' && curImg()) zoomTo(zoom / 1.5);
    else if (k === '0' && zoom > 1) { resetZoom(false); playZoomOut(); }
    else return false;
    e.preventDefault();
    return true;
}

// ===== Открытие и закрытие =====
let clearTimer = 0;
// opts.history — из popstate или глубокой ссылки (запись уже есть); opts.deep — глубокая ссылка
function open(p, k = 0, opts = {}) {
    if (isOpen) {
        // уже открыт: другая работа (стрелки истории) или другой кадр
        if (p.id === P.id) { goTo(k); return; }
        const l = workList();
        const dir = l.findIndex(x => x.id === p.id) >= l.findIndex(x => x.id === P.id) ? 1 : -1;
        showWork(p, k, dir);
        return;
    }
    clearTimeout(clearTimer);
    opener = MM.opener && MM.opener !== document.body ? MM.opener : document.activeElement;
    firstId = p.id;
    translateStatic();
    showWork(p, k, 0);
    isOpen = true;
    if (opts.deep) {
        // глубокая ссылка: под работой — запись списка, тогда «Назад» закроет просмотр, а не уйдёт с сайта
        MM.url.set({ w: null, i: null }, false, null);
        writeUrl(true);
    } else if (!opts.history) {
        writeUrl(true);
    }
    MM.dialog.open(overlay, { opener, initialFocus: ui.close, close: () => close(), onKey });
    playOpen();
}
function close(opts = {}) {
    if (!isOpen) return;
    isOpen = false;
    stopMedia();
    resetZoom(true);
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs && overlay.contains(fs)) toggleFull();
    MM.dialog.close(overlay, false);
    // после затухания убрать слайды: картинки и лоадеры не живут в фоне (A3)
    clearTimer = setTimeout(() => {
        if (isOpen) return;
        ui.track.textContent = '';
        ui.thumbs.textContent = '';
    }, 340);
    // адрес: своя запись — шаг назад; иначе (старая запись) — просто убрать ?w&i
    if (!opts.history) {
        if (history.state && history.state.mmViewer) history.back();
        else MM.url.set({ w: null, i: null }, false, null);
    }
    // фокус: на карточку работы, которую смотрели последней, иначе — туда, откуда открыли
    const card = document.querySelector(`.card[data-id="${CSS.escape(P.id)}"]`);
    let to = P.id !== firstId && card ? card : opener;
    if (!to || !to.isConnected || to === document.body || to.closest('[inert]')) to = card;
    if (to) { try { to.focus({ preventScroll: P.id === firstId }); } catch (err) { to.focus(); } }
    MM.opener = null;
    playClose();
}

// смена языка: перевести подписи и тексты открытой работы
MM.on('lang', () => {
    translateStatic();
    if (!P) return;
    renderText();
    updateWorkNav();
    renderImageInfo();
    updateZoomUI();
    [...ui.thumbs.children].forEach((b, k) => b.setAttribute('aria-label', t('thumb_label', { n: k + 1 })));
});

MM.viewer = {
    open,
    close,
    isOpen: () => isOpen,
    // для проверок: текущее состояние
    state: () => ({ id: P && P.id, index: cur, zoom, hd: !!(curSlide() && curSlide()._hd === 'ready') })
};
})();
