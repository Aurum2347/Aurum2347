/* Витрины «Избранного»: у каждого проекта своя мини-сцена. Подключается из main.js. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Запускает fn(dt) в цикле, только пока элемент на экране и вкладка видима.
  function whileVisible(elem, fn) {
    var on = false, raf = 0, last = 0;
    function tick(t) { fn(Math.min(0.05, (t - (last || t)) / 1000)); last = t; raf = requestAnimationFrame(tick); }
    function set(v) { if (v === on) return; on = v; if (v) { last = 0; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }
    var seen = false;
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; set(seen && !document.hidden); }).observe(elem);
    document.addEventListener('visibilitychange', function () { set(seen && !document.hidden); });
  }

  var visuals = {};

  /* Playly — настоящие скриншоты; телефон чуть смещается при прокрутке. */
  visuals.playly = function (box) {
    box.className += ' v-playly';
    box.innerHTML =
      '<img class="pc" src="assets/playly/nowplaying.webp" width="1600" height="1000" loading="lazy" alt="Playly на компьютере: экран «Сейчас играет»">' +
      '<img class="phone" src="assets/playly/player.webp" width="540" height="1136" loading="lazy" alt="Playly на Android: экран плеера">';
    if (reduce) return;
    var phone = box.querySelector('.phone');
    whileVisible(box, function () {
      var r = box.getBoundingClientRect(), k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      phone.style.setProperty('--lift', (k * 36).toFixed(1) + 'px');
    });
  };

  /* Minimate — бесконечная лента рендеров (дублируется для бесшовности). */
  visuals.minimate = function (box, p) {
    box.className += ' v-minimate';
    var items = (p.featured.strip || []).map(function (r) {
      return '<figure><img src="assets/minimate/' + r.id + '.webp" height="320" loading="lazy" alt="Рендер «' + r.title + '»">' +
        '<figcaption><span>' + r.title + '</span><span>' + r.date.slice(0, 4) + '</span></figcaption></figure>';
    }).join('');
    box.innerHTML = '<div class="reel">' + items + items.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"') + '</div>';
  };

  /* Square — квадрат следует за курсором и уворачивается от неоновых снарядов. */
  visuals.square = function (box) {
    box.className += ' v-square';
    box.innerHTML = '<canvas aria-hidden="true"></canvas><span class="sq-hint">Наведи курсор — квадрат за ним</span><span class="sq-score"></span>';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', 'Мини-сцена в стиле Square: белый квадрат уворачивается от разноцветных снарядов');
    var cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), score = box.querySelector('.sq-score');
    var COLORS = ['#ffce44', '#7ee7ff', '#6dffc0', '#c77dff', '#ff4a5a', '#ff9f45'];
    var W = 0, H = 0, dpr = 1, me = { x: 0, y: 0, s: 14 }, aim = null, bullets = [], spawn = 0, alive = 0, best = 0, hurt = 0, t = 0;
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = box.clientWidth; H = box.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!me.x) { me.x = W / 2; me.y = H / 2; }
    }
    size(); new ResizeObserver(size).observe(box);
    box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(); aim = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    box.addEventListener('pointerleave', function () { aim = null; });

    function shoot() {
      var side = Math.random() * 4 | 0, x, y;
      if (side === 0) { x = Math.random() * W; y = -10; } else if (side === 1) { x = W + 10; y = Math.random() * H; }
      else if (side === 2) { x = Math.random() * W; y = H + 10; } else { x = -10; y = Math.random() * H; }
      var tx = me.x + (Math.random() - .5) * W * .5, ty = me.y + (Math.random() - .5) * H * .5;
      var a = Math.atan2(ty - y, tx - x), v = 90 + Math.random() * 120;
      bullets.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 4, c: COLORS[Math.random() * COLORS.length | 0] });
    }
    function draw() {
      ctx.fillStyle = '#07070a'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 32) { ctx.beginPath(); ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, H); ctx.stroke(); }
      for (var gy = 0; gy < H; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy + .5); ctx.lineTo(W, gy + .5); ctx.stroke(); }
      bullets.forEach(function (b) { ctx.fillStyle = b.c; ctx.shadowColor = b.c; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill(); });
      ctx.shadowBlur = 0;
      ctx.fillStyle = hurt > 0 && (hurt * 20 | 0) % 2 ? '#ff4a5a' : '#ffffff';
      ctx.fillRect(me.x - me.s / 2, me.y - me.s / 2, me.s, me.s);
    }
    if (reduce) { for (var i = 0; i < 14; i++) { shoot(); var b = bullets[i]; b.x += b.vx * 1.4; b.y += b.vy * 1.4; } draw(); return; }

    whileVisible(box, function (dt) {
      t += dt; spawn -= dt; alive += dt; if (hurt > 0) hurt -= dt;
      if (spawn <= 0) { shoot(); spawn = .16 + Math.random() * .16; }
      // Без курсора квадрат сам гуляет и отходит от ближайшего снаряда.
      var target = aim;
      if (!target) {
        target = { x: W / 2 + Math.cos(t * .7) * W * .25, y: H / 2 + Math.sin(t * 1.1) * H * .22 };
        bullets.forEach(function (b) { var dx = me.x - b.x, dy = me.y - b.y, d = Math.hypot(dx, dy); if (d < 60) { target.x += dx / d * 50; target.y += dy / d * 50; } });
      }
      me.x += (target.x - me.x) * Math.min(1, dt * 9); me.y += (target.y - me.y) * Math.min(1, dt * 9);
      me.x = Math.max(8, Math.min(W - 8, me.x)); me.y = Math.max(8, Math.min(H - 8, me.y));
      bullets = bullets.filter(function (b) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (hurt <= 0 && Math.abs(b.x - me.x) < b.r + me.s / 2 && Math.abs(b.y - me.y) < b.r + me.s / 2) { hurt = .7; best = Math.max(best, alive); alive = 0; return false; }
        return b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20;
      });
      score.textContent = alive.toFixed(1) + ' с' + (best ? ' · рекорд ' + best.toFixed(1) : '');
      draw();
    });
  };

  /* Memora — знак и тихий граф связей (одна из функций приложения). */
  visuals.memora = function (box) {
    box.className += ' v-memora';
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var pts = [], i, j, lines = '', dots = '';
    for (i = 0; i < 16; i++) pts.push([6 + rnd() * 88, 8 + rnd() * 84]);
    for (i = 0; i < pts.length; i++) {
      var near = pts.map(function (q, k) { return [Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), k]; }).sort(function (a, b) { return a[0] - b[0]; });
      for (j = 1; j <= 2; j++) lines += '<line x1="' + pts[i][0] + '%" y1="' + pts[i][1] + '%" x2="' + pts[near[j][1]][0] + '%" y2="' + pts[near[j][1]][1] + '%"/>';
      dots += '<circle cx="' + pts[i][0] + '%" cy="' + pts[i][1] + '%" r="' + (3 + rnd() * 4).toFixed(1) + '"/>';
    }
    box.innerHTML = '<svg aria-hidden="true">' + lines + dots + '</svg><span class="glyph" aria-hidden="true">m<span>.</span></span>';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', 'Знак Memora на фоне графа связей между заметками');
  };

  window.WorkshopVisuals = visuals;
})();
