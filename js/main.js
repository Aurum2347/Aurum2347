(function () {
  'use strict';
  var D = window.WORKSHOP, V = window.WorkshopVisuals || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isExternal = function (u) { return /^https?:/.test(u); };
  var linkAttrs = function (u) { return 'href="' + esc(u) + '"' + (isExternal(u) ? ' target="_blank" rel="noopener"' : ''); };
  var arrow = function (u) { return isExternal(u) ? '↗' : '→'; };
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var fmtDate = function (d) { var p = d.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- Шапка: тень при прокрутке, меню, текущий раздел ---------- */
  var header = $('#header'), nav = $('#nav'), menuBtn = $('#menuBtn');
  function onScroll() { header.classList.toggle('is-scrolled', scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  var navLinks = $$('#nav a');
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { spy.observe(s); });

  /* ---------- Лампа: курсор подсвечивает рендер ---------- */
  var lamp = $('#lamp'), lit = lamp && $('.lamp-lit', lamp);
  if (lit) {
    var pos = { x: 38, y: 62 }, goal = { x: 38, y: 62 }, hover = false, t0 = performance.now(), on = false;
    var radius = function () { lit.style.setProperty('--rpx', Math.round(lamp.clientWidth * .34) + 'px'); };
    radius(); new ResizeObserver(radius).observe(lamp);
    lamp.addEventListener('pointermove', function (e) {
      var r = lit.getBoundingClientRect();
      goal.x = (e.clientX - r.left) / r.width * 100; goal.y = (e.clientY - r.top) / r.height * 100; hover = true;
    });
    lamp.addEventListener('pointerleave', function () { hover = false; });
    var frame = function (t) {
      if (!hover) { var k = (t - t0) / 1000; goal.x = 40 + Math.sin(k * .35) * 16; goal.y = 58 + Math.sin(k * .52) * 10; }
      pos.x += (goal.x - pos.x) * .08; pos.y += (goal.y - pos.y) * .08;
      lit.style.setProperty('--x', pos.x.toFixed(2) + '%'); lit.style.setProperty('--y', pos.y.toFixed(2) + '%');
      if (on) requestAnimationFrame(frame);
    };
    if (!reduce) new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(frame); } else if (!v) on = false; }).observe(lamp);
  }

  /* ---------- Избранное ---------- */
  var featured = D.projects.filter(function (p) { return p.featured; }).sort(function (a, b) { return a.featured.order - b.featured.order; });
  $('#stands').innerHTML = featured.map(function (p, i) {
    var f = p.featured, url = p.url;
    return '<article class="stand reveal" id="p-' + esc(p.id) + '" style="--accent:' + esc(f.accent || '#ecebe6') + '">' +
      '<div class="stand-text">' +
        '<p class="stand-kind mono"><b>' + pad(i + 1) + '</b><span>' + esc(D.kinds[p.kind].one) + '</span><span>' + esc(p.meta) + '</span></p>' +
        '<h3><a ' + linkAttrs(url) + '>' + esc(p.title) + '</a></h3>' +
        '<p class="stand-lead">' + esc(f.lead) + '</p>' +
        '<ul class="facts">' + f.facts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="stand-links"><a class="stand-cta" ' + linkAttrs(url) + '>' + esc(f.cta) + ' <span aria-hidden="true">' + arrow(url) + '</span></a>' +
          (p.repo && p.repo !== url ? '<a class="link stand-repo" ' + linkAttrs(p.repo) + '>Исходный код ↗</a>' : '') +
        '</div>' +
      '</div>' +
      '<div class="stand-visual" data-visual="' + esc(f.visual) + '"></div>' +
    '</article>';
  }).join('');
  $$('.stand-visual').forEach(function (box) {
    var p = featured.filter(function (x) { return x.featured.visual === box.dataset.visual; })[0];
    if (V[box.dataset.visual]) V[box.dataset.visual](box, p);
  });

  /* ---------- Рендеры и просмотр ---------- */
  var R = D.renders;
  $('#gallery').innerHTML = R.map(function (r, i) {
    return '<button class="g-item reveal" type="button" data-i="' + i + '" style="--r:' + (r.w / r.h).toFixed(3) + '" aria-label="Открыть рендер «' + esc(r.title) + '»">' +
      '<img src="assets/renders/' + esc(r.id) + '-720.webp" srcset="assets/renders/' + esc(r.id) + '-720.webp 720w, assets/renders/' + esc(r.id) + '-1600.webp 1600w" sizes="(max-width: 700px) 100vw, 36vw" width="' + r.w + '" height="' + r.h + '" loading="lazy" alt="' + esc(r.alt) + '">' +
      '<span class="g-cap"><span>' + esc(r.title) + '</span><span class="mono">' + r.date.slice(0, 4) + '</span></span>' +
    '</button>';
  }).join('');

  var viewer = $('#viewer'), vImg = $('#viewerImg'), vi = 0;
  function show(i) {
    vi = (i + R.length) % R.length; var r = R[vi];
    vImg.src = 'assets/renders/' + r.id + '-1600.webp'; vImg.alt = r.alt;
    $('#viewerCap').textContent = r.title;
    $('#viewerMeta').textContent = fmtDate(r.date) + ' · ' + pad(vi + 1) + ' / ' + pad(R.length);
    [vi + 1, vi - 1].forEach(function (k) { new Image().src = 'assets/renders/' + R[(k + R.length) % R.length].id + '-1600.webp'; });
  }
  function openViewer(i) { show(i); if (!viewer.open) viewer.showModal(); }
  $('#gallery').addEventListener('click', function (e) { var b = e.target.closest('.g-item'); if (b) openViewer(+b.dataset.i); });
  $('#viewerClose').addEventListener('click', function () { viewer.close(); });
  $('#viewerPrev').addEventListener('click', function () { show(vi - 1); });
  $('#viewerNext').addEventListener('click', function () { show(vi + 1); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(vi - 1); if (e.key === 'ArrowRight') show(vi + 1); });
  var sx = null;
  viewer.addEventListener('pointerdown', function (e) { sx = e.clientX; });
  viewer.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(vi + (e.clientX < sx ? 1 : -1)); sx = null; });

  /* ---------- Каталог ---------- */
  var kinds = Object.keys(D.kinds), filter = 'all', query = '';
  var count = function (k) { return D.projects.filter(function (p) { return k === 'all' || p.kind === k; }).length; };
  $('#filters').innerHTML = ['all'].concat(kinds).map(function (k) {
    return '<button type="button" data-kind="' + k + '" aria-pressed="' + (k === 'all') + '">' + (k === 'all' ? 'Все' : esc(D.kinds[k].many)) + '<sup>' + count(k) + '</sup></button>';
  }).join('');
  $('#ledger').innerHTML = D.projects.map(function (p, i) {
    return '<li data-kind="' + esc(p.kind) + '" data-text="' + esc([p.title, p.summary, p.meta, p.tags || '', D.kinds[p.kind].many, D.kinds[p.kind].one].join(' ').toLowerCase()) + '">' +
      '<a ' + linkAttrs(p.url) + '>' +
        '<span class="l-num mono">' + pad(i + 1) + '</span>' +
        '<span class="l-title">' + esc(p.title) + '</span>' +
        '<span class="l-sum">' + esc(p.summary) + '</span>' +
        '<span class="l-kind mono">' + esc(D.kinds[p.kind].one) + '</span>' +
        '<span class="l-meta mono">' + esc(p.meta) + '</span>' +
        '<span class="l-arrow" aria-hidden="true">' + arrow(p.url) + '</span>' +
      '</a></li>';
  }).join('');
  function applyCatalog() {
    var shown = 0, q = query.trim().toLowerCase();
    $$('#ledger li').forEach(function (li) {
      var ok = (filter === 'all' || li.dataset.kind === filter) && (!q || li.dataset.text.indexOf(q) >= 0);
      li.hidden = !ok; if (ok) shown++;
    });
    $$('#filters button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kind === filter); });
    $('#ledgerEmpty').hidden = shown > 0;
  }
  function setFilter(k) { filter = k; applyCatalog(); }
  $('#filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setFilter(b.dataset.kind); });
  $('#catSearch').addEventListener('input', function (e) { query = e.target.value; applyCatalog(); });
  $('#ledgerReset').addEventListener('click', function () { query = ''; $('#catSearch').value = ''; setFilter('all'); });
  $$('[data-filter-link]').forEach(function (a) { a.addEventListener('click', function () { setFilter(a.dataset.filterLink); }); });

  /* ---------- Связь ---------- */
  var order = ['channel', 'personal', 'github', 'youtube', 'tiktok'];
  $('#contacts').innerHTML = order.map(function (k) {
    var l = D.links[k];
    var ic = (window.WorkshopIcons || {})[l.icon] || '';
    return '<li><a ' + linkAttrs(l.url) + '><span class="c-label">' + (ic ? '<span class="icon c-icon">' + ic + '</span>' : '') + esc(l.label) + '</span><span class="c-handle">' + esc(l.handle) + '</span><span class="c-note">' + esc(l.note) + '</span><span class="c-arrow" aria-hidden="true">↗</span></a></li>';
  }).join('');

  /* ---------- Быстрый переход (Ctrl+K или /) ---------- */
  var finder = $('#finder'), fInput = $('#finderInput'), fList = $('#finderList'), sel = 0, results = [];
  var entries = [
    { t: 'Избранное', s: 'раздел', u: '#featured' }, { t: 'Рендеры', s: 'раздел', u: '#renders' },
    { t: 'Каталог мастерской', s: 'раздел', u: '#catalog' }, { t: 'Обо мне', s: 'раздел', u: '#about' }, { t: 'Связь', s: 'раздел', u: '#contact' }
  ].concat(D.projects.map(function (p) { return { t: p.title, s: D.kinds[p.kind].one, u: p.url, k: p.summary + ' ' + (p.tags || '') }; }))
   .concat(R.map(function (r, i) { return { t: r.title, s: 'рендер', u: '#renders', render: i }; }))
   .concat(order.map(function (k) { return { t: D.links[k].label, s: D.links[k].handle, u: D.links[k].url }; }));
  function renderFinder() {
    var q = fInput.value.trim().toLowerCase();
    results = entries.filter(function (x) { return !q || (x.t + ' ' + x.s + ' ' + (x.k || '')).toLowerCase().indexOf(q) >= 0; }).slice(0, 12);
    sel = Math.min(sel, Math.max(0, results.length - 1));
    fList.innerHTML = results.length ? results.map(function (x, i) {
      return '<li role="option" aria-selected="' + (i === sel) + '"><a ' + linkAttrs(x.u) + ' data-i="' + i + '"><span>' + esc(x.t) + '</span><small>' + esc(x.s) + (isExternal(x.u) ? ' ↗' : '') + '</small></a></li>';
    }).join('') : '<li class="empty">Ничего не нашлось</li>';
  }
  function openFinder() { fInput.value = ''; sel = 0; renderFinder(); finder.showModal(); fInput.focus(); }
  function pick(i) {
    var x = results[i]; if (!x) return;
    finder.close();
    if (x.render !== undefined) { location.hash = '#renders'; openViewer(x.render); return true; }
  }
  $('#findOpen').addEventListener('click', openFinder);
  addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.key === 'k' || e.key === 'K' || e.key === 'л' || e.key === 'Л') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finder.open ? finder.close() : openFinder(); }
    else if (e.key === '/' && !typing && !finder.open && !viewer.open) { e.preventDefault(); openFinder(); }
  });
  fInput.addEventListener('input', function () { sel = 0; renderFinder(); });
  fInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % Math.max(1, results.length); renderFinder(); var c = fList.children[sel]; if (c) c.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); var a = fList.querySelector('[aria-selected="true"] a'); if (a) a.click(); }
  });
  fList.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (pick(+a.dataset.i)) e.preventDefault();
  });
  finder.addEventListener('click', function (e) { if (e.target === finder) finder.close(); });

  /* ---------- Появление при прокрутке ---------- */
  $$('.sec-head, .crafts-list, .principles').forEach(function (n) { n.classList.add('reveal'); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (n) { io.observe(n); });
  } else $$('.reveal').forEach(function (n) { n.classList.add('is-in'); });

  $('#year').textContent = new Date().getFullYear();
})();
