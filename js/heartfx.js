/* ============================================================
   VoltHub — heartfx.js
   أداة «قلب بالبارتيكلز»: بتكتب اسمك، آلاف النقاط بتتجمع وتكوّن
   قلب بينبض والاسم جواه، وممكن تحوّلها صورة PNG.

   كل حاجة بجوه المتصفح: كانفس 2D بس، مفيش أي مكتبة خارجية،
   ومفيش صورة محمّلة — الشكل كله مرسوم من معادلة القلب.

   التحميل: بعد tools.js و tools-lab.js و pixelfx.js. بيسجّل نفسه
   في window.VOLTHUB_TOOLS من غير ما يلمس tools.js.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  var TAU = Math.PI * 2;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ============================================================
     ١) الرياضيات: منحنى القلب
     x = 16 sin³t
     y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t
     الناتج بنطبّعه على ١٧ عشان يبقى في حدود ١ تقريبًا، وبنقلب
     محور y لأن الكانفس بيزيد لتحت.
     ============================================================ */
  var HEART_CY = 0.15;               // مركز القلب رأسيًا بعد التطبيع

  function heartXY(t) {
    var s = Math.sin(t);
    var x = 16 * s * s * s;
    var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return [x / 17, -y / 17];
  }

  /* نقطة على القلب: r = ١ على المحيط، وأقل منها جوه القلب */
  function heartPoint(t, r) {
    var p = heartXY(t);
    return [p[0] * r, HEART_CY + (p[1] - HEART_CY) * r];
  }

  /* دوران + تكبير + إزاحة لمجموعة نقاط (لمود القلبين) */
  function place(p, cx, cy, sc, rot) {
    var c = Math.cos(rot), s = Math.sin(rot);
    var x = p[0] * sc, y = p[1] * sc;
    return [cx + x * c - y * s, cy + x * s + y * c];
  }

  /* ============================================================
     ١ب) مضلّع القلب: بنستخدمه عشان نعرف النقطة جوّه الشكل ولا لأ
     (توزيع نقاط الملء بالتساوي على المساحة بدل ما تتكدس في النص).
     ============================================================ */
  var POLY = (function () {
    var a = [];
    for (var i = 0; i < 360; i++) a.push(heartXY((i / 360) * TAU));
    return a;
  })();

  function insidePoly(px, py) {
    var inside = false;
    for (var i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
      var xi = POLY[i][0], yi = POLY[i][1];
      var xj = POLY[j][0], yj = POLY[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  /* نقطة عشوائية جوّه القلب (رفض: ارسم في المستطيل واقبل اللي جوّه) */
  function fillPoint() {
    for (var k = 0; k < 50; k++) {
      var x = rnd(-0.95, 0.95);
      var y = rnd(-0.70, 1.0);
      if (insidePoly(x, y)) return [x, y];
    }
    return heartPoint(rnd(0, TAU), Math.sqrt(Math.random()) * 0.85);
  }

  /* ============================================================
     ٢) النبضة: ضربتين سريعتين كل دورة
     ============================================================ */
  var BEAT_MS = 1180;

  function pulseAt(p, start, dur) {
    if (p < start || p > start + dur) return 0;
    var x = (p - start) / dur;
    return Math.pow(Math.sin(Math.PI * x), 1.6);
  }
  function beatPulse(now) {
    var p = (now % BEAT_MS) / BEAT_MS;
    var a = pulseAt(p, 0, 0.17);
    var b = pulseAt(p, 0.26, 0.15) * 0.6;
    return Math.max(a, b);
  }

  /* ============================================================
     ٣) سبرايت متوهج: نقطة واحدة مرسومة مرة واحدة وبعدها بنرسمها
     كصورة — أسرع بكتير من shadowBlur لكل جزيء.
     ============================================================ */
  function makeSprite(mid, core) {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, core);
    rg.addColorStop(0.3, mid);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(32, 32, 32, 0, TAU);
    g.fill();
    return c;
  }

  var SPR = {
    white: makeSprite('rgba(255,232,239,.85)', 'rgba(255,255,255,1)'),
    pink: makeSprite('rgba(255,125,151,.8)', 'rgba(255,214,224,1)'),
    red: makeSprite('rgba(255,45,85,.8)', 'rgba(255,150,172,1)'),
    deep: makeSprite('rgba(190,20,55,.75)', 'rgba(255,80,112,1)')
  };

  /* ============================================================
     ٤) بناء الجزيئات
     ============================================================ */
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function buildParticles(count, mode) {
    var list = [];
    var isDouble = mode === 'double';
    var nOut = Math.round(count * (isDouble ? 0.46 : 0.36));
    var nFill = Math.round(count * (isDouble ? 0.46 : 0.56));
    var nSpark = Math.max(0, count - nOut - nFill);
    var i, t, r, p, q;

    /* محيط القلب — أبيض */
    for (i = 0; i < nOut; i++) {
      t = (i / nOut) * TAU + rnd(-0.004, 0.004);
      r = rnd(0.97, 1.015);
      p = heartPoint(t, r);
      if (isDouble) {
        /* نص المحيط لقلب شمال، ونصه لقلب يمين — الشكل اللانهاية */
        var left = i % 2 === 0;
        p = place(p, left ? -0.44 : 0.44, 0.03, 0.70, left ? -0.19 : 0.19);
      }
      list.push({
        bx: p[0], by: p[1], role: 'out',
        spr: Math.random() < 0.22 ? SPR.pink : SPR.white,
        size: rnd(2.6, 4.4), a: rnd(0.8, 1), ph: rnd(0, TAU),
        wx: rnd(-0.9, 0.9), wy: rnd(-0.9, 0.9)
      });
    }

    /* الملء الأحمر — نقاط موزّعة على مساحة القلب كلها */
    for (i = 0; i < nFill; i++) {
      p = fillPoint();
      if (isDouble) p = place(p, 0, 0.05, 0.80, 0);
      list.push({
        bx: p[0], by: p[1], role: 'fill',
        spr: Math.random() < 0.3 ? SPR.deep : SPR.red,
        size: rnd(3.0, 5.0) * (isDouble ? 1.12 : 1),
        a: rnd(0.30, 0.62), ph: rnd(0, TAU),
        wx: rnd(-1.1, 1.1), wy: rnd(-1.1, 1.1)
      });
    }

    /* شرارات حوالين الشكل */
    for (i = 0; i < nSpark; i++) {
      t = rnd(0, TAU);
      r = rnd(1.06, 1.5);
      p = heartPoint(t, r);
      list.push({
        bx: p[0], by: p[1], role: 'spark',
        spr: Math.random() < 0.5 ? SPR.pink : SPR.white,
        size: rnd(1.1, 2.1), a: rnd(0.18, 0.55), ph: rnd(0, TAU),
        wx: rnd(-2.2, 2.2), wy: rnd(-2.2, 2.2)
      });
    }

    /* مواضع البداية: مبعترة برّه */
    for (i = 0; i < list.length; i++) {
      var ang = rnd(0, TAU), dist = rnd(1.1, 2.4);
      list[i].x = Math.cos(ang) * dist;
      list[i].y = Math.sin(ang) * dist;
      list[i].vx = 0;
      list[i].vy = 0;
    }
    return list;
  }

  /* ============================================================
     ٥) الواجهة
     ============================================================ */
  var ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.3s-7.3-4.4-7.3-9.4A4.2 4.2 0 0 1 12 8.2a4.2 4.2 0 0 1 7.3 2.7c0 5-7.3 9.4-7.3 9.4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5l11 6.5-11 6.5z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14"/></svg>',
    one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19.5s-6-3.6-6-7.7A3.5 3.5 0 0 1 12 9.4a3.5 3.5 0 0 1 6 2.4c0 4.1-6 7.7-6 7.7z"/></svg>',
    two: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15.6s-4.3-2.6-4.3-5.6A2.6 2.6 0 0 1 12 8.5a2.6 2.6 0 0 1 4.3 1.5c0 3-4.3 5.6-4.3 5.6z"/><path d="M3.6 8.4c0 3.2 3.4 5.6 3.4 5.6M20.4 8.4c0 3.2-3.4 5.6-3.4 5.6"/></svg>'
  };

  function mount(root) {
    var wrap = document.createElement('div');
    wrap.className = 'hfx';
    wrap.innerHTML =
      '<div class="hfx-stage">' +
        '<canvas class="hfx-canvas" aria-label="قلب متكوّن من جزيئات"></canvas>' +
        '<div class="hfx-empty" hidden>البارتيكلز لسه بتتجمع…</div>' +
      '</div>' +
      '<div class="hfx-form">' +
        '<label class="hfx-lbl" for="hfxName">الاسم</label>' +
        '<input class="hfx-inp" id="hfxName" type="text" maxlength="22" autocomplete="off" placeholder="اكتب اسمك… (مثال: عمرو)">' +
        '<button class="hfx-btn" type="button" data-act="form">' + ICON.heart + 'شكّل القلب</button>' +
      '</div>' +
      '<div class="hfx-form">' +
        '<div class="hfx-chips" role="group" aria-label="شكل القلب">' +
          '<button class="hfx-chip on" type="button" data-mode="single" aria-pressed="true">' + ICON.one + 'قلب واحد</button>' +
          '<button class="hfx-chip" type="button" data-mode="double" aria-pressed="false">' + ICON.two + 'قلبين (لانهاية)</button>' +
        '</div>' +
        '<button class="hfx-btn ghost" type="button" data-act="replay">' + ICON.play + 'نبضة تانية</button>' +
        '<button class="hfx-btn ghost" type="button" data-act="png">' + ICON.download + 'صورة PNG</button>' +
      '</div>' +
      '<p class="hfx-note">كل حاجة بتترسم على جهازك — الاسم مش بيتبعت لأي سيرفر ولا بيتحفظ.</p>' +
      '<p class="hfx-credit">Design by <a href="https://amressam.is-a.dev/" target="_blank" rel="noopener noreferrer">A. Essam</a></p>';

    root.appendChild(wrap);

    var stage = wrap.querySelector('.hfx-stage');
    var canvas = wrap.querySelector('.hfx-canvas');
    var input = wrap.querySelector('#hfxName');
    var emptyEl = wrap.querySelector('.hfx-empty');
    var ctx = canvas.getContext('2d');

    var state = {
      name: '',
      mode: 'single',
      W: 0, H: 0, R: 0, cx: 0, cy: 0,
      parts: [],
      running: false,
      raf: 0,
      start: 0,
      reduce: false
    };
    try {
      state.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { state.reduce = false; }

    /* ---------- القياس ---------- */
    function measure() {
      var w = Math.max(240, Math.round(stage.clientWidth || 320));
      var ratio = w < 520 ? 0.86 : 0.70;
      var h = Math.round(Math.min(520, Math.max(250, w * ratio)));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.W = w; state.H = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.cx = w / 2;
      state.cy = h / 2;
      state.R = Math.min(w * 0.34, h * 0.42) * (state.mode === 'double' ? 0.98 : 1);
      /* القلب في المعادلة مش متمركز حوالين الصفر: بيمتد من -0.69 لـ 1.0،
         فبنشيل الإزاحة دي عشان الشكل يتوسّط رأسيًا في الكانفس. */
      state.anchor = state.mode === 'double' ? 0.20 : 0.155;
    }

    function countFor() {
      var area = state.W * state.H;
      var n = Math.round(area / 190);
      var cap = window.innerWidth < 620 ? 900 : 1800;
      return Math.max(460, Math.min(cap, n));
    }

    /* ---------- إعادة البناء ---------- */
    function rebuild(scatter) {
      measure();
      state.parts = buildParticles(countFor(), state.mode);
      if (!scatter) {
        for (var i = 0; i < state.parts.length; i++) {
          var p = state.parts[i];
          p.x = p.bx; p.y = p.by; p.vx = 0; p.vy = 0;
        }
      }
    }

    /* ---------- الرسم ---------- */
    function drawName(now, s) {
      if (!state.name) return;
      var R = state.R;
      var size = Math.min(R * 0.40, 52);
      var font = function (px) {
        return '900 ' + px.toFixed(1) + 'px Cairo, "Segoe UI", system-ui, sans-serif';
      };
      ctx.font = font(size);
      var w = ctx.measureText(state.name).width;
      var maxW = R * 1.25;
      if (w > maxW && w > 0) {
        size = Math.max(11, size * (maxW / w));
        ctx.font = font(size);
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;
      ctx.shadowColor = 'rgba(255,45,85,.85)';
      ctx.shadowBlur = 15 + 9 * s;
      ctx.fillStyle = 'rgba(255,246,249,.97)';
      ctx.fillText(state.name, state.cx, state.cy + R * 0.04);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    function paint(now) {
      var W = state.W, H = state.H, R = state.R;
      var pulse = state.reduce ? 0 : beatPulse(now);
      var s = 1 + 0.072 * pulse;
      var k = 0.082 + 0.03 * pulse;
      var damp = 0.855;

      /* تلاشي بطيء بدل المسح الكامل: بيعمل أثر توهج */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(6,4,14,.46)';
      ctx.fillRect(0, 0, W, H);

      /* توهج أحمر ثابت ورا القلب — بيتعاد رسمه كل فريم فمش بيتلخبط مع الأثر */
      var glow = ctx.createRadialGradient(state.cx, state.cy, R * 0.1, state.cx, state.cy, R * 1.25);
      glow.addColorStop(0, 'rgba(255,45,85,' + (0.16 + 0.08 * pulse).toFixed(3) + ')');
      glow.addColorStop(0.6, 'rgba(255,45,85,' + (0.05 + 0.04 * pulse).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(255,45,85,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';
      var list = state.parts;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var wob = Math.sin(now * 0.0016 + p.ph) * 1.5;
        var tx = state.cx + p.bx * R * s + wob * p.wx;
        var ty = state.cy + (p.by - state.anchor) * R * s + wob * p.wy;
        p.vx = (p.vx + (tx - p.x) * k) * damp;
        p.vy = (p.vy + (ty - p.y) * k) * damp;
        p.x += p.vx;
        p.y += p.vy;

        var tw = 0.84 + 0.16 * Math.sin(now * 0.0028 + p.ph * 2);
        var sz = p.size * (1 + 0.3 * pulse);
        ctx.globalAlpha = Math.min(1, p.a * tw * (0.86 + 0.24 * pulse));
        ctx.drawImage(p.spr, p.x - sz, p.y - sz, sz * 2, sz * 2);
      }

      ctx.globalAlpha = 1;
      drawName(now, s);

      /* ستارة خفيفة على الأطراف عشان التركيز يبقى في النص */
      ctx.globalCompositeOperation = 'source-over';
      var vg = ctx.createRadialGradient(state.cx, state.cy, R * 0.85, state.cx, state.cy, Math.max(W, H) * 0.72);
      vg.addColorStop(0, 'rgba(6,4,14,0)');
      vg.addColorStop(1, 'rgba(6,4,14,.72)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    /* ---------- الحلقة ---------- */
    function loop(now) {
      if (!canvas.isConnected) { state.running = false; return; }
      paint(now);
      state.raf = requestAnimationFrame(loop);
    }

    function start() {
      if (state.running) return;
      state.running = true;
      state.start = performance.now();
      state.raf = requestAnimationFrame(loop);
    }

    function stop() {
      state.running = false;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
    }

    function staticFrame() {
      /* وضع «تقليل الحركة»: الجزيئات في مكانها والرسمة ثابتة */
      var i, p;
      for (i = 0; i < state.parts.length; i++) {
        p = state.parts[i];
        p.x = p.bx; p.y = p.by; p.vx = 0; p.vy = 0;
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#06040e';
      ctx.fillRect(0, 0, state.W, state.H);
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < state.parts.length; i++) {
        p = state.parts[i];
        var sz = p.size * 1.1;
        ctx.globalAlpha = p.a;
        ctx.drawImage(p.spr, state.cx + p.bx * state.R - sz, state.cy + (p.by - state.anchor) * state.R - sz, sz * 2, sz * 2);
      }
      ctx.globalAlpha = 1;
      drawName(0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }

    /* ---------- أفعال ---------- */
    var hintTimer = 0;
    function form(withScatter) {
      state.name = input.value.trim().slice(0, 22);
      rebuild(!!withScatter);
      clearTimeout(hintTimer);
      emptyEl.hidden = !!state.name;
      if (!state.name) hintTimer = setTimeout(function () { emptyEl.hidden = true; }, 3600);
      if (state.reduce) { staticFrame(); return; }
      if (!state.running) start();
    }

    function setMode(mode) {
      if (state.mode === mode) return;
      state.mode = mode;
      wrap.querySelectorAll('[data-mode]').forEach(function (b) {
        var on = b.getAttribute('data-mode') === mode;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      form(true);
    }

    function savePNG() {
      try {
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var a = document.createElement('a');
          var url = URL.createObjectURL(blob);
          a.href = url;
          a.download = 'volthub-heart' + (state.name ? '-' + state.name.replace(/\s+/g, '-') : '') + '.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        }, 'image/png');
      } catch (e) {}
    }

    wrap.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act],[data-mode]') : null;
      if (!b) return;
      var mode = b.getAttribute('data-mode');
      if (mode) { setMode(mode); return; }
      var act = b.getAttribute('data-act');
      if (act === 'form') form(true);
      else if (act === 'replay') form(true);
      else if (act === 'png') savePNG();
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); form(true); }
    });

    /* ---------- إعادة القياس ---------- */
    var rt = 0;
    function onResize() {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var keepName = state.name;
        rebuild(true);
        state.name = keepName;
        if (state.reduce) staticFrame();
      }, 180);
    }
    if (typeof ResizeObserver === 'function') {
      try { new ResizeObserver(onResize).observe(stage); } catch (e) {}
    } else {
      window.addEventListener('resize', onResize);
    }

    /* ---------- وقفة لما الأداة تخرج من الشاشة أو التاب يتقفل ---------- */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (!state.reduce && canvas.isConnected) start();
    });
    if (typeof IntersectionObserver === 'function') {
      try {
        new IntersectionObserver(function (rows) {
          rows.forEach(function (r) {
            if (r.isIntersecting) { if (!state.reduce) start(); }
            else stop();
          });
        }, { threshold: 0.05 }).observe(stage);
      } catch (e) {}
    }

    /* ---------- أول رسم ---------- */
    measure();
    state.parts = buildParticles(countFor(), state.mode);
    if (state.reduce) {
      staticFrame();
      var hint = document.createElement('p');
      hint.className = 'hfx-note';
      hint.textContent = 'جهازك على وضع «تقليل الحركة» فالشكل ثابت. تقدر تشغّل النبضة لو حبيت.';
      wrap.querySelector('.hfx-credit').before(hint);
      var go = document.createElement('button');
      go.className = 'hfx-btn ghost';
      go.type = 'button';
      go.innerHTML = ICON.play + 'شغّل الحركة';
      go.addEventListener('click', function () {
        state.reduce = false;
        hint.remove();
        go.remove();
        form(true);
      });
      wrap.querySelector('.hfx-credit').before(go);
    } else {
      start();
    }
  }

  /* ============================================================
     ٦) التسجيل
     ============================================================ */
  T.meta.heartfx = {
    title: 'قلب بالبارتيكلز',
    icon: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-4px">' +
      '<path d="M12 20.3s-7.3-4.4-7.3-9.4A4.2 4.2 0 0 1 12 8.2a4.2 4.2 0 0 1 7.3 2.7c0 5-7.3 9.4-7.3 9.4z" fill="none" stroke="#ff5d7d" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<circle cx="9.2" cy="13" r="1" fill="#fff"/><circle cx="12" cy="15.4" r="1.1" fill="#fff"/>' +
      '<circle cx="14.8" cy="12.6" r="1" fill="#fff"/><circle cx="12" cy="11" r=".9" fill="#ffb3c4"/></svg>',
    desc: 'اكتب اسمك وشوف البارتيكلز بتكوّن قلب بينبض والاسم جواه — وتنزّلها صورة PNG'
  };

  var prevMount = T.mount;
  T.mount = function (id, root) {
    if (id === 'heartfx') {
      try { mount(root); }
      catch (e) {
        root.innerHTML = '<div class="out">الأداة وقعت وهي بتفتح: ' + esc(e && e.message ? e.message : e) + '</div>';
      }
      return true;
    }
    return prevMount.call(T, id, root);
  };

  /* الانضمام لمجال «البرمجة» من غير ما نلمس data.js */
  try {
    var D = window.VOLTHUB_DATA || {};
    var fields = D.fields || [];
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!f || f.id !== 'programming') continue;
      if (!f.tools) f.tools = [];
      if (f.tools.indexOf('heartfx') === -1) f.tools.push('heartfx');
      break;
    }
  } catch (e) {}
})();
