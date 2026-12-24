/* ============================================================
   VoltHub — tools-lab.js
   أدوات المجال السبعة: مولّد التدرج والبالِت، فاحص التباين، ضاغط
   ومحوّل الصور، مولّد الفلو تشارت، مخطط قاعدة البيانات، شجرة JSON،
   كود ← صورة.

   الملف ده بيتحمّل بعد tools.js وقبل app.js، وبيعيد تسجيل نفس الأدوات
   اللي في السجل (window.VOLTHUB_TOOLS) من غير ما يلمس tools.js نفسه.
   كل حاجة بتشتغل في المتصفح، مفيش سيرفر ولا مكتبات خارجية.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  /* ============================================================
     ١) أدوات مساعدة مشتركة
     ============================================================ */
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copyText(text) {
    var s = String(text == null ? '' : text);
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = s;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('اتنسخ'); }
      catch (e) { toast('مش قادر أنسخ، اختار النص بإيدك'); }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(function () { toast('اتنسخ'); }, fallback);
    } else fallback();
  }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
  }
  function downloadText(text, name, type) {
    downloadBlob(new Blob([text], { type: (type || 'text/plain') + ';charset=utf-8' }), name);
  }
  function bytes(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1024) return n + 'B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + 'KB';
    return (n / 1024 / 1024).toFixed(n < 10485760 ? 2 : 1) + 'MB';
  }
  function pct(a, b) {
    if (!b) return 0;
    return Math.round((1 - a / b) * 100);
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- ألوان ---------- */
  function normHex(v) {
    var s = String(v || '').trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (!/^[0-9a-f]{6}$/i.test(s)) return null;
    return '#' + s.toLowerCase();
  }
  function hexToRgb(h) {
    var s = normHex(h) || '#000000';
    return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  }
  function rgbToHex(r, g, b) {
    function p(v) { return clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'); }
    return '#' + p(r) + p(g) + p(b);
  }
  function relLum(hex) {
    var c = hexToRgb(hex).map(function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrastRatio(a, b) {
    var l1 = relLum(a), l2 = relLum(b);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }
  function mixHex(a, b, t) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    var h = 0, s = 0, l = (mx + mn) / 2, d = mx - mn;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s * 100, l * 100];
  }
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  /* ---------- كانفس ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function isAr(s) { return /[\u0600-\u06FF]/.test(String(s || '')); }
  function makeCanvas(w, h, scale) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    var ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    return { canvas: c, ctx: ctx };
  }
  function pngBlob(canvas) {
    return new Promise(function (res) {
      if (canvas.toBlob) canvas.toBlob(function (b) { res(b); }, 'image/png');
      else res(null);
    });
  }
  function fileSafe(s) {
    return String(s || 'file').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-').slice(0, 60);
  }
  function pickFile(accept, multiple, cb) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept || '';
    if (multiple) inp.multiple = true;
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', function () {
      var files = Array.prototype.slice.call(inp.files || []);
      inp.remove();
      if (files.length) cb(files);
    });
    inp.click();
  }

  /* ============================================================
     ٢) التسجيل في سجل الأدوات
     ============================================================ */
  var LAB = {};
  var origMount = T.mount;
  T.mount = function (id, root) {
    if (LAB[id]) {
      try { LAB[id](root); }
      catch (e) {
        root.innerHTML = '<div class="out">الأداة وقعت وهي بتفتح: ' + esc(e && e.message ? e.message : e) + '</div>';
      }
      return true;
    }
    return origMount.call(T, id, root);
  };
  function reg(id, meta, fn) {
    LAB[id] = fn;
    T.meta[id] = meta;
  }
  /* ============================================================
     ٣) مولّد التدرج والبالِت  (id: gradient)
     ============================================================ */
  function gradientTool(root) {
    var st = { c: ['#00d4e8', '#7c3aed', '#a855f7'], n: 2, angle: 135, type: 'linear' };

    root.appendChild(el(
      '<div>' +
        '<div class="tl-card" style="padding:9px">' +
          '<div class="tl-prev" data-prev>' +
            '<span class="tl-prev-hex a" data-hx="a"></span>' +
            '<span class="tl-prev-hex b" data-hx="b"></span>' +
            '<span class="tl-prev-badge" data-badge></span>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-crow">' +
            '<input type="color" class="tl-sw" data-sw="0" aria-label="اللون الأول">' +
            '<input type="text" class="tl-hex" data-hex="0" dir="ltr" maxlength="7" aria-label="كود اللون الأول">' +
            '<span class="tl-lbl">أول</span>' +
          '</div>' +
          '<button type="button" class="tl-swap" data-swap title="اعكس اللونين" aria-label="اعكس اللونين">⇅</button>' +
          '<div class="tl-crow">' +
            '<input type="color" class="tl-sw" data-sw="1" aria-label="اللون التاني">' +
            '<input type="text" class="tl-hex" data-hex="1" dir="ltr" maxlength="7" aria-label="كود اللون التاني">' +
            '<span class="tl-lbl">تاني</span>' +
          '</div>' +
          '<div class="tl-crow" data-row3 hidden>' +
            '<input type="color" class="tl-sw" data-sw="2" aria-label="اللون التالت">' +
            '<input type="text" class="tl-hex" data-hex="2" dir="ltr" maxlength="7" aria-label="كود اللون التالت">' +
            '<span class="tl-lbl">تالت</span>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-row"><span class="tl-lbl">الزاوية</span><span class="tl-val" data-ang>135°</span></div>' +
          '<input type="range" class="tl-range" min="0" max="360" step="1" value="135" data-range aria-label="زاوية التدرج">' +
          '<div class="tl-chips" style="margin-top:10px">' +
            '<button type="button" class="chip on" data-type="linear">خطي</button>' +
            '<button type="button" class="chip" data-type="conic">دائري</button>' +
            '<button type="button" class="chip" data-type="radial">شعاعي</button>' +
            '<button type="button" class="chip" data-add style="margin-inline-start:auto">+ نقطة تالتة</button>' +
          '</div>' +
          '<div class="tl-chips" style="margin-top:7px">' +
            '<button type="button" class="chip" data-rand>ألوان عشوائية</button>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>بالِت مقترح من نفس التدرج</span>' +
            '<button type="button" class="tl-btn-copy" data-copyall>نسخ الكل</button></div>' +
          '<div class="tl-pal" data-pal></div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>كود CSS جاهز</span>' +
            '<button type="button" class="tl-btn-copy" data-copycss>نسخ</button></div>' +
          '<pre class="tl-code" data-css></pre>' +
          '<p class="tl-note">الزاوية بنفس حساب CSS: 0° لفوق، والزيادة في اتجاه عقارب الساعة.</p>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var prev = $('[data-prev]'), badge = $('[data-badge]'), palEl = $('[data-pal]'), cssEl = $('[data-css]');

    function cssValue() {
      var list = st.c.slice(0, st.n).join(', ');
      if (st.type === 'conic') return 'conic-gradient(from ' + st.angle + 'deg, ' + list + ')';
      if (st.type === 'radial') return 'radial-gradient(circle at 50% 50%, ' + list + ')';
      return 'linear-gradient(' + st.angle + 'deg, ' + list + ')';
    }
    function typeLabel() {
      return st.type === 'conic' ? 'دائري' : (st.type === 'radial' ? 'شعاعي' : 'خطي');
    }
    function samplePalette() {
      var s = st.c.slice(0, st.n), out = [];
      for (var i = 0; i < 5; i++) {
        var t = i / 4;
        if (s.length === 2) out.push(mixHex(s[0], s[1], t));
        else out.push(t <= 0.5 ? mixHex(s[0], s[1], t * 2) : mixHex(s[1], s[2], (t - 0.5) * 2));
      }
      return out;
    }

    function draw() {
      prev.style.background = cssValue();
      $('[data-hx="a"]').textContent = st.c[0].toUpperCase();
      $('[data-hx="b"]').textContent = st.c[st.n - 1].toUpperCase();
      badge.textContent = st.type === 'radial' ? typeLabel() : typeLabel() + ' · ' + st.angle + '°';
      $('[data-ang]').textContent = st.angle + '°';
      $('[data-range]').value = st.angle;
      $('[data-range]').disabled = st.type === 'radial';
      st.c.slice(0, 3).forEach(function (hex, i) {
        var sw = $('[data-sw="' + i + '"]'), hx = $('[data-hex="' + i + '"]');
        if (sw) sw.value = hex;
        if (hx && document.activeElement !== hx) hx.value = hex.toUpperCase();
      });
      $('[data-row3]').hidden = st.n < 3;
      $('[data-add]').textContent = st.n < 3 ? '+ نقطة تالتة' : 'شيل النقطة التالتة';
      root.querySelectorAll('[data-type]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-type') === st.type);
      });
      var pal = samplePalette();
      palEl.innerHTML = pal.map(function (h) {
        return '<button type="button" data-pick="' + h + '" title="انسخ ' + h.toUpperCase() + '">' +
          '<i style="background:' + h + '"></i><span>' + h.slice(1).toUpperCase() + '</span></button>';
      }).join('');
      palEl.querySelectorAll('[data-pick]').forEach(function (b) {
        b.addEventListener('click', function () { copyText(b.getAttribute('data-pick').toUpperCase()); });
      });
      cssEl.textContent = 'background: ' + cssValue() + ';';
    }

    root.querySelectorAll('[data-sw]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        st.c[+inp.getAttribute('data-sw')] = inp.value;
        draw();
      });
    });
    root.querySelectorAll('[data-hex]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var v = normHex(inp.value);
        if (!v) { toast('كود اللون مش صح، مثال: #00D4E8'); draw(); return; }
        st.c[+inp.getAttribute('data-hex')] = v;
        draw();
      });
    });
    $('[data-swap]').addEventListener('click', function () {
      var a = st.c[0]; st.c[0] = st.c[st.n - 1]; st.c[st.n - 1] = a;
      draw();
    });
    $('[data-range]').addEventListener('input', function () {
      st.angle = +this.value; draw();
    });
    root.querySelectorAll('[data-type]').forEach(function (b) {
      b.addEventListener('click', function () { st.type = b.getAttribute('data-type'); draw(); });
    });
    $('[data-add]').addEventListener('click', function () {
      st.n = st.n < 3 ? 3 : 2;
      draw();
    });
    $('[data-rand]').addEventListener('click', function () {
      var h = Math.random() * 360;
      var s = 62 + Math.random() * 26, l = 46 + Math.random() * 12;
      st.c[0] = hslToHex(h, s, l);
      st.c[1] = hslToHex(h + 38 + Math.random() * 40, s, l + 6);
      st.c[2] = hslToHex(h + 90, s - 10, l - 8);
      draw();
    });
    $('[data-copycss]').addEventListener('click', function () { copyText(cssEl.textContent); });
    $('[data-copyall]').addEventListener('click', function () {
      copyText(samplePalette().map(function (h) { return h.toUpperCase(); }).join(', '));
    });

    draw();
  }
  /* ============================================================
     ٤) فاحص التباين WCAG  (id: contrast)
     ============================================================ */
  function contrastTool(root) {
    var st = { fg: '#8b84b8', bg: '#0b1226' };
    var PLATFORM = ['#e9f5f8', '#8b84b8', '#00d4e8'];

    root.appendChild(el(
      '<div>' +
        '<div class="tl-card">' +
          '<div class="tl-crow">' +
            '<input type="color" class="tl-sw" data-sw="fg" aria-label="لون النص">' +
            '<input type="text" class="tl-hex" data-hex="fg" dir="ltr" maxlength="7" aria-label="كود لون النص">' +
            '<span class="tl-lbl">النص</span>' +
          '</div>' +
          '<button type="button" class="tl-swap" data-swap title="بدّل النص والخلفية" aria-label="بدّل النص والخلفية">⇅</button>' +
          '<div class="tl-crow">' +
            '<input type="color" class="tl-sw" data-sw="bg" aria-label="لون الخلفية">' +
            '<input type="text" class="tl-hex" data-hex="bg" dir="ltr" maxlength="7" aria-label="كود لون الخلفية">' +
            '<span class="tl-lbl">الخلفية</span>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card" style="padding:0;overflow:hidden">' +
          '<div class="tl-pv" data-pv>' +
            '<div dir="ltr" style="font-size:40px;font-weight:800;line-height:1.1;text-align:center" data-aa>Aa</div>' +
            '<div style="font-size:15px;margin-top:6px" data-tn>نص عادي 16 بكسل، كده شكله على الخلفية</div>' +
            '<div style="font-size:23px;font-weight:800;margin-top:4px" data-tl>نص كبير 24 بكسل</div>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card" style="display:flex;align-items:center;gap:12px">' +
          '<div style="flex:0 0 auto;text-align:center">' +
            '<div class="tl-ratio"><span data-ratio>5.4</span><small>:1</small></div>' +
            '<div class="tl-lbl" style="margin-top:3px">نسبة التباين</div>' +
          '</div>' +
          '<div style="width:1px;align-self:stretch;background:rgba(255,255,255,.1)"></div>' +
          '<div style="flex:1;min-width:0"><div class="tl-badges" data-badges></div></div>' +
        '</div>' +
        '<div class="tl-card" data-sug style="border-color:rgba(0,212,232,.32);background:linear-gradient(180deg,rgba(0,212,232,.12),rgba(0,212,232,.03))">' +
          '<div class="tl-h"><span data-suglbl>أقرب درجة تعدّي AAA على نفس الخلفية</span><span class="tl-mono" data-sugr></span></div>' +
          '<div class="tl-row">' +
            '<span class="tl-sw" data-sugsw style="cursor:default"></span>' +
            '<input type="text" class="tl-hex" data-sughex dir="ltr" readonly aria-label="اللون المقترح">' +
            '<button type="button" class="btn" data-apply style="white-space:nowrap;padding:8px 14px">طبّق</button>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-lbl" style="margin-bottom:9px">حدود المعيار (WCAG 2.2)</div>' +
          '<div class="tl-chips">' +
            '<span class="chip">AA نص عادي 4.5:1</span>' +
            '<span class="chip">AAA نص عادي 7:1</span>' +
            '<span class="chip">نص كبير 3:1</span>' +
            '<span class="chip">حدود المكونات 3:1</span>' +
          '</div>' +
          '<div class="tl-lbl" style="margin:13px 0 8px">ألوان المنصة على الخلفية دي</div>' +
          '<div class="tl-chips" data-plat></div>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var sug = { hex: st.fg, ratio: 0, target: 7 };

    function nearestPass(textHex, bgHex, target) {
      var hsl = rgbToHsl.apply(null, hexToRgb(textHex));
      var best = null;
      [1, -1].forEach(function (dir) {
        for (var i = 1; i <= 100; i++) {
          var l = hsl[2] + dir * i;
          if (l < 0 || l > 100) break;
          var h = hslToHex(hsl[0], hsl[1], l);
          if (contrastRatio(h, bgHex) >= target) {
            if (!best || i < best.d) best = { hex: h, d: i };
            break;
          }
        }
      });
      return best;
    }

    function draw() {
      var ratio = contrastRatio(st.fg, st.bg);
      $('[data-sw="fg"]').value = st.fg;
      $('[data-sw="bg"]').value = st.bg;
      ['fg', 'bg'].forEach(function (k) {
        var hx = $('[data-hex="' + k + '"]');
        if (document.activeElement !== hx) hx.value = st[k].toUpperCase();
      });
      $('[data-pv]').style.background = st.bg;
      $('[data-aa]').style.color = st.fg;
      $('[data-tn]').style.color = st.fg;
      $('[data-tl]').style.color = st.fg;
      $('[data-ratio]').textContent = ratio.toFixed(2);

      var tests = [
        { k: 'AA نص عادي', v: 4.5 },
        { k: 'AAA نص عادي', v: 7 },
        { k: 'AA نص كبير', v: 3 },
        { k: 'AAA نص كبير', v: 4.5 }
      ];
      $('[data-badges]').innerHTML = tests.map(function (t) {
        var ok = ratio >= t.v;
        return '<div class="tl-badge ' + (ok ? 'ok' : 'no') + '"><span>' + (ok ? '✓' : '✕') + '</span><span>' + t.k + '</span></div>';
      }).join('');

      var s = nearestPass(st.fg, st.bg, 7);
      var lbl = 'أقرب درجة تعدّي AAA على نفس الخلفية';
      if (!s) { s = nearestPass(st.fg, st.bg, 4.5); lbl = 'أقرب درجة تعدّي AA على نفس الخلفية'; }
      if (!s) { s = { hex: relLum(st.bg) > 0.35 ? '#000000' : '#ffffff' }; lbl = 'أفضل بديل ممكن على الخلفية دي'; }
      sug = { hex: s.hex, ratio: contrastRatio(s.hex, st.bg) };
      $('[data-suglbl]').textContent = lbl;
      $('[data-sugr]').textContent = sug.ratio.toFixed(2) + ':1';
      $('[data-sugsw]').style.background = sug.hex;
      $('[data-sughex]').value = sug.hex.toUpperCase();
      var need = (lbl.indexOf('AAA') !== -1 && sug.ratio < 7) || (lbl.indexOf('AA') !== -1 && sug.ratio < 4.5);
      $('[data-sug]').style.borderColor = need ? 'rgba(255,182,72,.4)' : 'rgba(0,212,232,.32)';

      $('[data-plat]').innerHTML = PLATFORM.map(function (h) {
        var r = contrastRatio(h, st.bg);
        return '<button type="button" class="chip" data-platc="' + h + '" style="border-color:' + (r >= 4.5 ? 'rgba(57,229,140,.45)' : 'rgba(248,113,113,.45)') + '">' +
          '<span style="width:12px;height:12px;border-radius:4px;background:' + h + ';display:inline-block"></span>' +
          '<span class="tl-mono" style="font-size:11px">' + r.toFixed(1) + ':1</span></button>';
      }).join('');
      $('[data-plat]').querySelectorAll('[data-platc]').forEach(function (b) {
        b.addEventListener('click', function () {
          st.fg = b.getAttribute('data-platc');
          draw();
        });
      });
    }

    root.querySelectorAll('[data-sw]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        st[inp.getAttribute('data-sw')] = inp.value;
        draw();
      });
    });
    root.querySelectorAll('[data-hex]').forEach(function (inp) {
      if (inp.hasAttribute('readonly')) return;
      inp.addEventListener('change', function () {
        var v = normHex(inp.value);
        if (!v) { toast('كود اللون مش صح، مثال: #8B84B8'); draw(); return; }
        st[inp.getAttribute('data-hex')] = v;
        draw();
      });
    });
    $('[data-swap]').addEventListener('click', function () {
      var a = st.fg; st.fg = st.bg; st.bg = a; draw();
    });
    $('[data-apply]').addEventListener('click', function () {
      st.fg = sug.hex; draw();
      toast('اتطبّق اللون المقترح');
    });

    draw();
  }
  /* ============================================================
     ٥) ضاغط ومحوّل الصور  (id: imgzip)
     ============================================================ */
  function imgzipTool(root) {
    var st = { fmt: 'image/webp', q: 78, maxW: 0 };
    var cur = null, out = null, hist = [];

    root.appendChild(el(
      '<div>' +
        '<div class="tl-drop" data-drop tabindex="0" role="button" aria-label="اختار صورة">' +
          '<div class="tl-drop-ico" aria-hidden="true">🖼️</div>' +
          '<b>اسحب صورة هنا أو اضغط للاختيار</b>' +
          '<span>PNG · JPG · WebP · GIF · BMP · AVIF — وكل حاجة بتتم على جهازك</span>' +
        '</div>' +
        '<div data-main></div>' +
        '<div class="tl-card" data-set>' +
          '<div class="tl-lbl" style="margin-bottom:8px">الصيغة</div>' +
          '<div class="tl-chips" data-fmt>' +
            '<button type="button" class="chip on" data-f="image/webp">WebP</button>' +
            '<button type="button" class="chip" data-f="image/jpeg">JPG</button>' +
            '<button type="button" class="chip" data-f="image/png">PNG</button>' +
          '</div>' +
          '<div class="tl-row" style="margin-top:13px"><span class="tl-lbl">الجودة</span><span class="tl-val" data-qv>78%</span></div>' +
          '<input type="range" class="tl-range" min="10" max="100" step="1" value="78" data-q aria-label="جودة الضغط">' +
          '<div class="tl-lbl" style="margin:11px 0 8px">أقصى عرض</div>' +
          '<div class="tl-chips" data-mw>' +
            '<button type="button" class="chip on" data-w="0">زي ما هي</button>' +
            '<button type="button" class="chip" data-w="1920">1920</button>' +
            '<button type="button" class="chip" data-w="1280">1280</button>' +
            '<button type="button" class="chip" data-w="800">800</button>' +
          '</div>' +
          '<p class="tl-note" data-note></p>' +
        '</div>' +
        '<div class="tl-card" data-histcard hidden>' +
          '<div class="tl-lbl" style="margin-bottom:6px">آخر الصور اللي ضغطتها في الجلسة دي</div>' +
          '<div data-hist></div>' +
        '</div>' +
        '<div class="tl-chips" data-cta hidden>' +
          '<button type="button" class="btn" data-dl style="flex:1">نزّل الصورة المضغوطة</button>' +
          '<button type="button" class="btn ghost" data-more style="flex:0 0 auto">+ صورة</button>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var drop = $('[data-drop]'), main = $('[data-main]');

    function extOf(mime) { return mime === 'image/jpeg' ? 'jpg' : mime.split('/')[1]; }
    function baseName(n) { return String(n || 'image').replace(/\.[^.]+$/, '') || 'image'; }

    function drawMain() {
      if (!cur) { main.innerHTML = ''; $('[data-cta]').hidden = true; return; }
      var save = out ? pct(out.size, cur.size) : 0;
      main.innerHTML =
        '<div class="tl-card">' +
          '<div class="tl-file">' +
            '<span class="tl-thumb"><img alt="" src="' + (cur.thumb || cur.url) + '"></span>' +
            '<div style="flex:1;min-width:0">' +
              '<div class="tl-fname">' + esc(cur.name) + '</div>' +
              '<div class="tl-fmeta">' + cur.w + '×' + cur.h + ' · ' + esc(cur.typeLabel) + '</div>' +
            '</div>' +
            (out ? '<span class="tl-save' + (save <= 0 ? ' bad' : '') + '">' + (save > 0 ? '-' + save + '%' : '+' + Math.abs(save) + '%') + '</span>' : '') +
          '</div>' +
          '<div class="tl-before">' +
            '<span class="tl-btag">قبل</span>' +
            '<span class="tl-bar"><i style="width:100%;background:linear-gradient(90deg,rgba(248,113,113,.75),rgba(248,113,113,.35))"></i></span>' +
            '<span class="tl-bsz" style="color:#ffd0d0">' + bytes(cur.size) + '</span>' +
          '</div>' +
          '<div class="tl-after">' +
            '<span class="tl-btag">بعد</span>' +
            '<span class="tl-bar"><i style="width:' + (out ? Math.max(4, Math.round(out.size / cur.size * 100)) : 0) + '%;background:linear-gradient(90deg,#4ce4f5,#22d3ee)"></i></span>' +
            '<span class="tl-bsz" style="color:#8ef0fb">' + (out ? bytes(out.size) : '…') + '</span>' +
          '</div>' +
          (out && (out.w !== cur.w || out.h !== cur.h)
            ? '<p class="tl-note">المقاس الجديد: ' + out.w + '×' + out.h + '</p>' : '') +
          (out && out.size >= cur.size
            ? '<p class="tl-note" style="color:#ffb648">النتيجة أكبر من الأصل. جرّب جودة أقل، أو نزّل الأصل زي ما هو.</p>' : '') +
        '</div>';
      $('[data-cta]').hidden = false;
    }

    function drawHist() {
      var card = $('[data-histcard]');
      if (!hist.length) { card.hidden = true; return; }
      card.hidden = false;
      $('[data-hist]').innerHTML = hist.slice(0, 4).map(function (h) {
        return '<div class="tl-hist">' +
          '<span class="tl-hth"><img alt="" src="' + (h.thumb || h.url) + '"></span>' +
          '<div style="flex:1;min-width:0"><div class="tl-fname" style="font-size:11.5px">' + esc(h.name) + '</div></div>' +
          '<span class="tl-bsz" style="color:var(--muted-2);font-size:10px">' + bytes(h.from) + ' → ' + bytes(h.to) + '</span>' +
        '</div>';
      }).join('');
    }

    function note() {
      var n = '';
      if (st.fmt === 'image/png') n = 'PNG مش بيستخدم الجودة، هو بيحفظ الصورة من غير فقدان، فالحجم بينزل بالمقاس بس.';
      else if (st.fmt === 'image/jpeg') n = 'JPG مش بيدعم الشفافية، أي جزء شفاف هيطلع أبيض.';
      else n = 'WebP أفضل توازن بين الحجم والجودة في المتصفحات الحديثة.';
      $('[data-note]').textContent = n;
    }

    function process() {
      if (!cur) return;
      var img = cur.img;
      var scale = st.maxW && cur.w > st.maxW ? st.maxW / cur.w : 1;
      var w = Math.max(1, Math.round(cur.w * scale));
      var h = Math.max(1, Math.round(cur.h * scale));
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      if (st.fmt === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      var q = st.q / 100;
      c.toBlob(function (b) {
        if (!b) { toast('المتصفح مش قادر يطلع الصيغة دي'); return; }
        if (out && out.url) URL.revokeObjectURL(out.url);
        out = { blob: b, size: b.size, url: URL.createObjectURL(b), w: w, h: h };
        drawMain();
        var rec = { name: baseName(cur.name) + '.' + extOf(st.fmt), url: out.url, thumb: cur.thumb, from: cur.size, to: out.size };
        hist = [rec].concat(hist.filter(function (x) { return x.name !== rec.name; })).slice(0, 6);
        drawHist();
      }, st.fmt, st.fmt === 'image/png' ? undefined : q);
    }

    function load(file) {
      if (!file || !/^image\//.test(file.type)) { toast('الملف ده مش صورة'); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        if (cur && cur.url) URL.revokeObjectURL(cur.url);
        var fmt = (file.type || '').split('/')[1] || 'img';
        var tc = document.createElement('canvas');
        tc.width = 48; tc.height = 48;
        var tctx = tc.getContext('2d');
        var sq = Math.min(img.naturalWidth, img.naturalHeight) || 1;
        try {
          tctx.drawImage(img, (img.naturalWidth - sq) / 2, (img.naturalHeight - sq) / 2, sq, sq, 0, 0, 48, 48);
        } catch (e) {}
        var thumb = tc.toDataURL('image/png');
        cur = {
          name: file.name, url: url, thumb: thumb, img: img, w: img.naturalWidth, h: img.naturalHeight,
          size: file.size, typeLabel: fmt.toUpperCase()
        };
        out = null;
        drawMain();
        process();
      };
      img.onerror = function () { toast('مش قادر أقرا الصورة دي'); };
      img.src = url;
    }

    drop.addEventListener('click', function () { pickFile('image/*', false, function (f) { load(f[0]); }); });
    drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop.click(); } });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('hot'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('hot'); });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) load(f);
    });

    root.querySelectorAll('[data-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.fmt = b.getAttribute('data-f');
        root.querySelectorAll('[data-f]').forEach(function (x) { x.classList.toggle('on', x === b); });
        note();
        process();
      });
    });
    $('[data-q]').addEventListener('input', function () {
      st.q = +this.value;
      $('[data-qv]').textContent = st.q + '%';
      process();
    });
    root.querySelectorAll('[data-w]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.maxW = +b.getAttribute('data-w');
        root.querySelectorAll('[data-w]').forEach(function (x) { x.classList.toggle('on', x === b); });
        process();
      });
    });
    $('[data-dl]').addEventListener('click', function () {
      if (!out) { toast('لسه مفيش نتيجة'); return; }
      downloadBlob(out.blob, baseName(cur.name) + '-volthub.' + extOf(st.fmt));
    });
    $('[data-more]').addEventListener('click', function () { pickFile('image/*', false, function (f) { load(f[0]); }); });

    note();
  }
  /* ============================================================
     ٦) مولّد الفلو تشارت  (id: flowchart)
     بيقرا كود JS/TS/Python/شبه كود ويطلع مخطط: if/else، for/while،
     try/catch، switch، return/throw.
     ============================================================ */
  function parseFlow(src) {
    var raw = String(src || '').replace(/\/\*[\s\S]*?\*\//g, '');
    var lines = raw.split(/\r?\n/).map(function (l) { return l.replace(/\/\/.*$/, '').replace(/#.*$/, '').trim(); })
      .filter(function (l) { return l; });
    var root = { type: 'seq', items: [] };
    var stack = [{ items: root.items, node: root }];
    function cur() { return stack[stack.length - 1]; }
    function add(n) { cur().items.push(n); return n; }
    function condNode(label) {
      var n = { type: 'cond', label: label, then: { items: [] }, else: { items: [] } };
      return add(n);
    }
    function blockNode(label) {
      return add({ type: 'block', label: label, body: { items: [] } });
    }
    function act(label, kind) { return add({ type: 'act', label: label, kind: kind || '' }); }
    var ended = false;

    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      var m;

      if (/^\}\s*else\s+if\s*\(/.test(L)) {
        var prev = stack.pop();
        var cn = prev && prev.node;
        var cnd = L.replace(/^\}\s*else\s+if\s*\(/, '').replace(/\)\s*\{?\s*$/, '').trim();
        if (cn && cn.type === 'cond') {
          var nested = { type: 'cond', label: cnd, then: { items: [] }, else: { items: [] } };
          cn.else.items.push(nested);
          stack.push({ items: nested.then.items, node: nested });
        }
        continue;
      }
      if (/^\}\s*else\b/.test(L)) {
        var pv = stack.pop();
        var pc = pv && pv.node;
        if (pc && pc.type === 'cond') stack.push({ items: pc.else.items, node: pc });
        continue;
      }
      if (/^\}/.test(L)) { if (stack.length > 1) stack.pop(); continue; }
      if (/^break\s*;?$/.test(L)) { act('اقفل التكرار', 'loop'); continue; }
      if (/^continue\s*;?$/.test(L)) { act('كمّل التكرار', 'loop'); continue; }
      if (/^default\s*:?$/.test(L)) continue;

      m = L.match(/^if\s*\((.+?)\)\s*(.*)$/);
      if (m) {
        var n1 = condNode(m[1].trim());
        var rest = (m[2] || '').trim();
        if (rest && rest !== '{') {
          if (rest !== ';') n1.then.items.push({ type: 'act', label: rest.replace(/;$/, '') });
        } else stack.push({ items: n1.then.items, node: n1 });
        continue;
      }
      m = L.match(/^(for|while)\s*\((.+?)\)\s*(.*)$/);
      if (m) {
        var n2 = add({ type: 'loop', label: (m[1] === 'for' ? 'لكل ' : 'طول ما ') + m[2].trim(), body: { items: [] } });
        stack.push({ items: n2.body.items, node: n2 });
        continue;
      }
      m = L.match(/^do\s*\{?$/);
      if (m) {
        var n3 = add({ type: 'loop', label: 'اعمل', body: { items: [] } });
        stack.push({ items: n3.body.items, node: n3 });
        continue;
      }
      m = L.match(/^switch\s*\((.+?)\)\s*\{?$/);
      if (m) {
        var n4 = blockNode('اختر على ' + m[1].trim());
        stack.push({ items: n4.body.items, node: n4 });
        continue;
      }
      m = L.match(/^case\s+(.+?)\s*:\s*(.*)$/);
      if (m) {
        var n5 = blockNode('حالة ' + m[1].trim());
        if (m[2] && m[2].trim() && m[2].trim() !== '{') n5.body.items.push({ type: 'act', label: m[2].trim() });
        stack.push({ items: n5.body.items, node: n5 });
        continue;
      }
      m = L.match(/^try\s*\{?$/);
      if (m) {
        var n6 = blockNode('جرّب');
        stack.push({ items: n6.body.items, node: n6 });
        continue;
      }
      m = L.match(/^catch\s*(\(.*?\))?\s*\{?$/);
      if (m) {
        if (stack.length > 1) stack.pop();
        var n7 = blockNode('لو حصل خطأ');
        stack.push({ items: n7.body.items, node: n7 });
        continue;
      }
      m = L.match(/^finally\s*\{?$/);
      if (m) {
        if (stack.length > 1) stack.pop();
        var n8 = blockNode('في كل الحالات');
        stack.push({ items: n8.body.items, node: n8 });
        continue;
      }
      m = L.match(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/);
      if (m) {
        var n9 = blockNode('دالة ' + m[1]);
        stack.push({ items: n9.body.items, node: n9 });
        continue;
      }
      m = L.match(/^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/);
      if (m) {
        var n10 = blockNode('دالة ' + m[1]);
        stack.push({ items: n10.body.items, node: n10 });
        continue;
      }
      m = L.match(/^return\b\s*(.*)$/);
      if (m) {
        act('ارجع' + (m[1] && m[1] !== ';' ? ' ' + m[1].replace(/;$/, '') : ''), 'yes');
        ended = true;
        continue;
      }
      m = L.match(/^throw\b\s*(.*)$/);
      if (m) {
        act('اطلع خطأ: ' + String(m[1] || '').replace(/;$/, ''), 'no');
        ended = true;
        continue;
      }
      act(L.replace(/;$/, '').replace(/\s*\{\s*$/, ''));
    }
    return { items: root.items, ended: ended };
  }

  function flowchartTool(root) {
    var st = { dir: 'v', shape: 'round' };

    root.appendChild(el(
      '<div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>الكود</span><button type="button" class="tl-btn-copy" data-sample>مثال</button></div>' +
          '<textarea class="tl-ta" data-src spellcheck="false" dir="ltr" aria-label="الكود"></textarea>' +
          '<div class="tl-row" style="margin-top:9px">' +
            '<button type="button" class="btn" data-go style="flex:1">ارسم المخطط</button>' +
          '</div>' +
          '<p class="tl-err" data-err hidden></p>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>المخطط</span><span class="tl-val" data-tag></span></div>' +
          '<div class="tl-diag" data-diag></div>' +
          '<div class="tl-chips" style="margin-top:10px">' +
            '<button type="button" class="chip on" data-dir="v">طولي</button>' +
            '<button type="button" class="chip" data-dir="h">أفقي</button>' +
            '<button type="button" class="chip on" data-shape="round">شكل مستدير</button>' +
            '<button type="button" class="chip" data-shape="sq">مربع</button>' +
          '</div>' +
        '</div>' +
        '<div class="tl-chips">' +
          '<button type="button" class="chip on" data-exp="png">PNG</button>' +
          '<button type="button" class="chip" data-exp="svg">SVG</button>' +
          '<button type="button" class="chip" data-exp="mmd">Mermaid</button>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var srcEl = $('[data-src]'), diag = $('[data-diag]'), errEl = $('[data-err]');
    var SAMPLE = 'function check(x) {\n  if (x > 0) {\n    print("موجب");\n  } else {\n    throw new Error("سالب");\n  }\n}';
    srcEl.value = SAMPLE;
    var tree = null;

    function nodeEl(cls, html) { return el('<div class="fl-node ' + cls + '">' + html + '</div>'); }
    function arrow() { return el('<div class="fl-arrow"></div>'); }

    function build(items) {
      var col = el('<div class="fl-col"></div>');
      items.forEach(function (n, i) {
        if (i > 0) col.appendChild(arrow());
        if (n.type === 'cond') {
          col.appendChild(nodeEl('cond', '<span class="cap">شرط</span><span class="mono">' + esc(n.label) + '</span>'));
          col.appendChild(arrow());
          var split = el('<div class="fl-split"></div>');
          split.appendChild(branch('نعم', n.then.items, 'yes'));
          split.appendChild(branch('لا', n.else.items, 'no'));
          col.appendChild(split);
        } else if (n.type === 'loop') {
          col.appendChild(nodeEl('loop', '<span class="cap">تكرار</span><span class="mono">' + esc(n.label) + '</span>'));
          if (n.body.items.length) { col.appendChild(arrow()); col.appendChild(build(n.body.items)); }
        } else if (n.type === 'block') {
          col.appendChild(nodeEl('', esc(n.label)));
          if (n.body.items.length) { col.appendChild(arrow()); col.appendChild(build(n.body.items)); }
        } else {
          col.appendChild(nodeEl(n.kind || '', esc(n.label)));
        }
      });
      return col;
    }
    function branch(label, items, cls) {
      var b = el('<div class="fl-col"></div>');
      b.appendChild(el('<div class="fl-tag">' + label + '</div>'));
      b.appendChild(arrow());
      if (items.length) b.appendChild(build(items));
      else b.appendChild(el('<div class="fl-node" style="opacity:.55;font-weight:600">مفيش خطوة</div>'));
      return b;
    }

    function countNodes(items) {
      var c = 0, br = 0;
      items.forEach(function (n) {
        c++;
        if (n.type === 'cond') {
          if (n.then.items.length) br++;
          if (n.else.items.length) br++;
          c += countNodes(n.then.items) + countNodes(n.else.items);
        } else if (n.body) c += countNodes(n.body.items);
      });
      return c;
    }

    function render() {
      errEl.hidden = true;
      tree = parseFlow(srcEl.value);
      if (!tree.items.length) {
        errEl.hidden = false;
        errEl.textContent = 'مفيش خطوات في الكود ده، اكتب if أو for أو أي سطر وهيتحول لعقدة.';
        diag.innerHTML = '';
        $('[data-tag]').textContent = '';
        return;
      }
      diag.className = 'tl-diag' + (st.dir === 'h' ? ' h' : '') + (st.shape === 'sq' ? ' sq' : '');
      diag.innerHTML = '';
      var col = el('<div class="fl-col"></div>');
      col.appendChild(nodeEl('start', 'البداية'));
      col.appendChild(arrow());
      col.appendChild(build(tree.items));
      if (!tree.ended) { col.appendChild(arrow()); col.appendChild(nodeEl('start', 'النهاية')); }
      diag.appendChild(col);
      var n = countNodes(tree.items);
      $('[data-tag]').textContent = n + ' عقدة';
    }

    /* ---- تصدير: بنقرا أبعاد العُقد من الشاشة نفسها عشان الصورة تطلع زي المعاينة ---- */
    function layout() {
      var box = diag.getBoundingClientRect();
      var nodes = [].slice.call(diag.querySelectorAll('.fl-node')).map(function (n) {
        var r = n.getBoundingClientRect();
        var cs = getComputedStyle(n);
        return {
          x: r.left - box.left + diag.scrollLeft, y: r.top - box.top, w: r.width, h: r.height,
          fill: cs.backgroundColor, stroke: cs.borderTopColor, color: cs.color,
          size: parseFloat(cs.fontSize) || 11.5,
          lines: (n.innerText || '').trim().split('\n')
        };
      });
      var arrows = [].slice.call(diag.querySelectorAll('.fl-arrow, .fl-line')).map(function (a) {
        var r = a.getBoundingClientRect();
        var horiz = r.width > r.height;
        return horiz
          ? { x1: r.left - box.left + diag.scrollLeft, y1: r.top - box.top + r.height / 2, x2: r.right - box.left + diag.scrollLeft, y2: r.top - box.top + r.height / 2, h: true }
          : { x1: r.left - box.left + diag.scrollLeft + r.width / 2, y1: r.top - box.top, x2: r.left - box.left + diag.scrollLeft + r.width / 2, y2: r.bottom - box.top, h: false };
      });
      var tags = [].slice.call(diag.querySelectorAll('.fl-tag')).map(function (t) {
        var r = t.getBoundingClientRect();
        var cs = getComputedStyle(t);
        return { x: r.left - box.left + diag.scrollLeft, y: r.top - box.top, w: r.width, h: r.height, color: cs.color, text: (t.innerText || '').trim(), size: parseFloat(cs.fontSize) || 9.5 };
      });
      return { w: Math.max(diag.scrollWidth, box.width), h: Math.max(diag.scrollHeight, box.height), nodes: nodes, arrows: arrows, tags: tags };
    }

    function exportPNG() {
      var L = layout(), pad = 18;
      var m = makeCanvas(L.w + pad * 2, L.h + pad * 2, 2);
      var ctx = m.ctx;
      ctx.fillStyle = '#050d11';
      ctx.fillRect(0, 0, L.w + pad * 2, L.h + pad * 2);
      ctx.lineWidth = 1.2;
      L.arrows.forEach(function (a) {
        ctx.strokeStyle = 'rgba(167,139,250,.75)';
        ctx.beginPath();
        ctx.moveTo(a.x1 + pad, a.y1 + pad);
        ctx.lineTo(a.x2 + pad, a.y2 + pad);
        ctx.stroke();
        ctx.fillStyle = 'rgba(167,139,250,.85)';
        ctx.beginPath();
        if (a.h) {
          ctx.moveTo(a.x2 + pad, a.y2 + pad);
          ctx.lineTo(a.x2 + pad - 6, a.y2 + pad - 3.4);
          ctx.lineTo(a.x2 + pad - 6, a.y2 + pad + 3.4);
        } else {
          ctx.moveTo(a.x2 + pad, a.y2 + pad);
          ctx.lineTo(a.x2 + pad - 3.4, a.y2 + pad - 6);
          ctx.lineTo(a.x2 + pad + 3.4, a.y2 + pad - 6);
        }
        ctx.closePath(); ctx.fill();
      });
      L.nodes.forEach(function (n) {
        ctx.fillStyle = n.fill;
        ctx.strokeStyle = n.stroke;
        roundRect(ctx, n.x + pad, n.y + pad, n.w, n.h, 11);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = n.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var lh = n.size * 1.5;
        var startY = n.y + pad + n.h / 2 - (n.lines.length - 1) * lh / 2;
        n.lines.forEach(function (ln, i) {
          ctx.font = '700 ' + n.size + 'px Cairo, "Segoe UI", sans-serif';
          if (/^[\x00-\x7F\s]+$/.test(ln)) ctx.font = '700 ' + (n.size - 0.5) + 'px "JetBrains Mono", monospace';
          ctx.direction = isAr(ln) ? 'rtl' : 'ltr';
          ctx.fillText(ln, n.x + pad + n.w / 2, startY + i * lh);
        });
      });
      L.tags.forEach(function (t) {
        ctx.fillStyle = t.color;
        ctx.font = '800 ' + t.size + 'px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = isAr(t.text) ? 'rtl' : 'ltr';
        ctx.fillText(t.text, t.x + pad + t.w / 2, t.y + pad + t.h / 2);
      });
      return pngBlob(m.canvas);
    }

    function exportSVG() {
      var L = layout(), pad = 18;
      var out = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + (L.w + pad * 2) + '" height="' + (L.h + pad * 2) + '" viewBox="0 0 ' + (L.w + pad * 2) + ' ' + (L.h + pad * 2) + '">',
        '<rect width="100%" height="100%" fill="#050d11"/>'];
      L.arrows.forEach(function (a) {
        out.push('<line x1="' + (a.x1 + pad) + '" y1="' + (a.y1 + pad) + '" x2="' + (a.x2 + pad) + '" y2="' + (a.y2 + pad) + '" stroke="rgba(167,139,250,.8)" stroke-width="1.2"/>');
      });
      L.nodes.forEach(function (n) {
        out.push('<rect x="' + (n.x + pad) + '" y="' + (n.y + pad) + '" width="' + n.w + '" height="' + n.h + '" rx="11" fill="' + n.fill + '" stroke="' + n.stroke + '"/>');
        var lh = n.size * 1.5;
        var y0 = n.y + pad + n.h / 2 - (n.lines.length - 1) * lh / 2;
        n.lines.forEach(function (ln, i) {
          out.push('<text x="' + (n.x + pad + n.w / 2) + '" y="' + (y0 + i * lh) + '" fill="' + n.color + '" font-family="Cairo, sans-serif" font-size="' + n.size + '" font-weight="700" text-anchor="middle" dominant-baseline="middle">' + esc(ln) + '</text>');
        });
      });
      L.tags.forEach(function (t) {
        out.push('<text x="' + (t.x + pad + t.w / 2) + '" y="' + (t.y + pad + t.h / 2) + '" fill="' + t.color + '" font-family="Cairo, sans-serif" font-size="' + t.size + '" font-weight="800" text-anchor="middle" dominant-baseline="middle">' + esc(t.text) + '</text>');
      });
      out.push('</svg>');
      return out.join('\n');
    }

    function exportMermaid() {
      var lines = ['flowchart TD', '  start([البداية])'];
      var id = 0;
      function walk(items, from) {
        items.forEach(function (n) {
          id++;
          var me = 'n' + id;
          if (n.type === 'cond') {
            lines.push('  ' + me + '{' + n.label.replace(/[{}]/g, '') + '?}');
            lines.push('  ' + from + ' --> ' + me);
            if (n.then.items.length) { var t = walk(n.then.items, me); lines.push('  ' + me + ' -->|نعم| ' + t); }
            if (n.else.items.length) { var e = walk(n.else.items, me); lines.push('  ' + me + ' -->|لا| ' + e); }
            from = me;
          } else if (n.type === 'loop') {
            lines.push('  ' + me + '((' + n.label.replace(/[()]/g, '') + '))');
            lines.push('  ' + from + ' --> ' + me);
            if (n.body.items.length) { var b = walk(n.body.items, me); lines.push('  ' + me + ' --> ' + b); }
            from = me;
          } else if (n.type === 'block') {
            lines.push('  ' + me + '[' + n.label.replace(/[\[\]]/g, '') + ']');
            lines.push('  ' + from + ' --> ' + me);
            if (n.body.items.length) { var bb = walk(n.body.items, me); lines.push('  ' + me + ' --> ' + bb); }
            from = me;
          } else {
            lines.push('  ' + me + '[' + String(n.label).replace(/[\[\]]/g, '') + ']');
            lines.push('  ' + from + ' --> ' + me);
            from = me;
          }
        });
        return from;
      }
      var last = walk(tree.items, 'start');
      lines.push('  end([النهاية])');
      lines.push('  ' + last + ' --> end');
      return lines.join('\n');
    }

    $('[data-go]').addEventListener('click', render);
    $('[data-sample]').addEventListener('click', function () { srcEl.value = SAMPLE; render(); });
    root.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.dir = b.getAttribute('data-dir');
        root.querySelectorAll('[data-dir]').forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
      });
    });
    root.querySelectorAll('[data-shape]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.shape = b.getAttribute('data-shape');
        root.querySelectorAll('[data-shape]').forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
      });
    });
    root.querySelectorAll('[data-exp]').forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll('[data-exp]').forEach(function (x) { x.classList.toggle('on', x === b); });
        var k = b.getAttribute('data-exp');
        if (!tree || !tree.items.length) { toast('ارسم المخطط الأول'); return; }
        if (k === 'svg') { downloadText(exportSVG(), 'flowchart.svg', 'image/svg+xml'); return; }
        if (k === 'mmd') { downloadText(exportMermaid(), 'flowchart.mmd'); return; }
        exportPNG().then(function (blob) {
          if (!blob) { toast('مش قادر أطلع الصورة'); return; }
          downloadBlob(blob, 'flowchart.png');
        });
      });
    });

    render();
  }
  /* ============================================================
     ٧) مولّد مخطط قاعدة البيانات  (id: erd)
     ============================================================ */
  function splitTop(s) {
    var out = [], depth = 0, buf = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(buf); buf = ''; continue; }
      buf += ch;
    }
    if (buf.trim()) out.push(buf);
    return out;
  }
  function parseSQL(src) {
    var tables = [], rels = [];
    var re = /create\s+table\s+(?:if\s+not\s+exists\s+)?[`"\[]?([\w.]+)[`"\]]?\s*\(([\s\S]*?)\)\s*;/gi;
    var m;
    while ((m = re.exec(src))) {
      var name = m[1].replace(/[`"\[\]]/g, '');
      var cols = [];
      splitTop(m[2]).forEach(function (part) {
        var line = part.trim().replace(/\s+/g, ' ');
        if (!line) return;
        if (/^(constraint|primary\s+key\s*\(|foreign\s+key\b|unique\s*\(|check\s*\(|key\s*\(|index\b)/i.test(line)) return;
        var mm = line.match(/^[`"\[]?([\w$]+)[`"\]]?\s+([\w]+(?:\([^)]*\))?)/);
        if (!mm) return;
        var col = { name: mm[1], type: mm[2], pk: /\bprimary\s+key\b/i.test(line), uq: /\bunique\b/i.test(line), fk: null };
        var fk = line.match(/references\s+[`"\[]?([\w.]+)[`"\]]?\s*\(\s*[`"\[]?([\w$]+)[`"\]]?\s*\)/i);
        if (fk) {
          col.fk = { table: fk[1].replace(/[`"\[\]]/g, ''), col: fk[2] };
          rels.push({ from: name, fromCol: col.name, to: col.fk.table, toCol: col.fk.col });
        }
        cols.push(col);
      });
      if (cols.length) tables.push({ name: name, cols: cols });
    }
    return { tables: tables, rels: rels };
  }

  function erdTool(root) {
    var SAMPLE = 'CREATE TABLE users (\n  id INT PRIMARY KEY,\n  name TEXT,\n  email TEXT UNIQUE\n);\n\nCREATE TABLE orders (\n  id INT PRIMARY KEY,\n  user_id INT REFERENCES users(id),\n  total DECIMAL(10,2)\n);';
    var model = { tables: [], rels: [] };

    root.appendChild(el(
      '<div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>SQL أو وصف الجداول</span><button type="button" class="tl-btn-copy" data-sample>مثال</button></div>' +
          '<textarea class="tl-ta" data-src spellcheck="false" dir="ltr" aria-label="جمل CREATE TABLE"></textarea>' +
          '<div class="tl-row" style="margin-top:9px"><button type="button" class="btn" data-go style="flex:1">ارسم المخطط</button></div>' +
          '<p class="tl-err" data-err hidden></p>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>المخطط</span><span class="tl-val" data-tag></span></div>' +
          '<div class="erd-wrap" data-diag></div>' +
          '<p class="tl-ok" data-check hidden></p>' +
        '</div>' +
        '<div class="tl-card" data-relcard hidden>' +
          '<div class="tl-lbl" style="margin-bottom:6px">العلاقات</div>' +
          '<div data-rels></div>' +
        '</div>' +
        '<div class="tl-card" data-sqlcard hidden>' +
          '<div class="tl-h"><span>SQL جاهز</span><button type="button" class="tl-btn-copy" data-copy>نسخ</button></div>' +
          '<pre class="tl-code" data-sql></pre>' +
        '</div>' +
        '<div class="tl-chips">' +
          '<button type="button" class="chip on" data-exp="png">PNG</button>' +
          '<button type="button" class="chip" data-exp="sql">SQL</button>' +
          '<button type="button" class="chip" data-exp="dbml">DBML</button>' +
          '<button type="button" class="chip" data-add style="margin-inline-start:auto">+ جدول</button>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var srcEl = $('[data-src]'), diag = $('[data-diag]'), errEl = $('[data-err]');
    srcEl.value = SAMPLE;

    function sqlOut() {
      return model.tables.map(function (t) {
        var lines = t.cols.map(function (c) {
          var s = '  ' + c.name + ' ' + c.type;
          if (c.pk) s += ' PRIMARY KEY';
          if (c.uq) s += ' UNIQUE';
          if (c.fk) s += ' REFERENCES ' + c.fk.table + '(' + c.fk.col + ')';
          return s;
        });
        return 'CREATE TABLE ' + t.name + ' (\n' + lines.join(',\n') + '\n);';
      }).join('\n\n');
    }
    function dbmlOut() {
      var out = model.tables.map(function (t) {
        return 'Table ' + t.name + ' {\n' + t.cols.map(function (c) {
          var s = '  ' + c.name + ' ' + c.type.toLowerCase();
          if (c.pk) s += ' [pk]';
          else if (c.uq) s += ' [unique]';
          return s;
        }).join('\n') + '\n}';
      }).join('\n\n');
      var refs = model.rels.map(function (r) { return 'Ref: ' + r.from + '.' + r.fromCol + ' > ' + r.to + '.' + r.toCol; });
      return out + (refs.length ? '\n\n' + refs.join('\n') : '');
    }

    function render() {
      errEl.hidden = true;
      model = parseSQL(srcEl.value);
      if (!model.tables.length) {
        errEl.hidden = false;
        errEl.textContent = 'مفيش جدول مفهوم. اكتب CREATE TABLE name (...); وبعده نقطة وفاصلة.';
        diag.innerHTML = '';
        $('[data-tag]').textContent = '';
        $('[data-relcard]').hidden = true;
        $('[data-sqlcard]').hidden = true;
        return;
      }
      diag.innerHTML = model.tables.map(function (t) {
        return '<div class="erd-tbl">' +
          '<div class="erd-h">' + esc(t.name) + '</div>' +
          t.cols.map(function (c) {
            return '<div class="erd-r">' +
              (c.pk ? '<span class="erd-pill erd-pk">PK</span>' : '') +
              (c.fk ? '<span class="erd-pill erd-fk">FK</span>' : '') +
              (c.uq && !c.pk ? '<span class="erd-pill erd-uq">UQ</span>' : '') +
              '<span>' + esc(c.name) + '</span>' +
              '<span class="ty">' + esc(c.type) + '</span>' +
            '</div>';
          }).join('') +
        '</div>';
      }).join('');

      var names = model.tables.map(function (t) { return t.name; });
      var broken = [];
      model.rels.forEach(function (r) {
        var tgt = model.tables.filter(function (t) { return t.name === r.to; })[0];
        if (!tgt) broken.push(r.from + '.' + r.fromCol + ' بيشاور على جدول مش موجود (' + r.to + ')');
        else if (!tgt.cols.some(function (c) { return c.name === r.toCol; })) broken.push(r.from + '.' + r.fromCol + ' بيشاور على عمود مش موجود (' + r.to + '.' + r.toCol + ')');
      });
      var chk = $('[data-check]');
      chk.hidden = false;
      if (broken.length) {
        chk.className = 'tl-err';
        chk.textContent = 'فيه ' + broken.length + ' علاقة مكسورة: ' + broken.join(' · ');
      } else {
        chk.className = 'tl-ok';
        chk.textContent = model.rels.length ? 'كل المفاتيح الأجنبية متطابقة، مفيش علاقات مكسورة.' : 'مفيش علاقات في الجداول دي.';
      }

      $('[data-tag]').textContent = model.tables.length + ' جدول · ' + model.rels.length + ' علاقة';
      var rc = $('[data-relcard]');
      rc.hidden = !model.rels.length;
      $('[data-rels]').innerHTML = model.rels.map(function (r) {
        return '<div class="erd-rel"><span style="color:#8ef0fb">' + esc(r.to + '.' + r.toCol) + '</span>' +
          '<span class="ar">→</span><span style="color:#8ef0fb">' + esc(r.from + '.' + r.fromCol) + '</span>' +
          '<span class="erd-pill erd-fk pill">1 : N</span></div>';
      }).join('');
      $('[data-sqlcard]').hidden = false;
      $('[data-sql]').textContent = sqlOut();
    }

    function exportPNG() {
      var box = diag.getBoundingClientRect();
      var tbls = [].slice.call(diag.querySelectorAll('.erd-tbl')).map(function (n) {
        var r = n.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, name: (n.querySelector('.erd-h') || {}).textContent || '' };
      });
      var pad = 16;
      var W = box.width + pad * 2, H = box.height + pad * 2;
      var m = makeCanvas(W, H, 2), ctx = m.ctx;
      ctx.fillStyle = '#050d11'; ctx.fillRect(0, 0, W, H);
      var byName = {};
      tbls.forEach(function (t) { byName[t.name] = t; });
      ctx.strokeStyle = 'rgba(167,139,250,.85)';
      ctx.lineWidth = 1.6;
      model.rels.forEach(function (r) {
        var a = byName[r.to], b = byName[r.from];
        if (!a || !b) return;
        var aRight = (a.x > b.x);
        var ax = aRight ? a.x + pad : a.x + pad + a.w;
        var bx = aRight ? b.x + pad + b.w : b.x + pad;
        var ay = a.y + pad + a.h / 2, by = b.y + pad + b.h / 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        if (Math.abs(ay - by) < 2) ctx.lineTo(bx, by);
        else {
          var mx = (ax + bx) / 2;
          ctx.lineTo(mx, ay); ctx.lineTo(mx, by); ctx.lineTo(bx, by);
        }
        ctx.stroke();
      });
      tbls.forEach(function (t) {
        ctx.fillStyle = '#0a161c';
        ctx.strokeStyle = 'rgba(0,212,232,.28)';
        roundRect(ctx, t.x + pad, t.y + pad, t.w, t.h, 11);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0d2a32';
        roundRect(ctx, t.x + pad, t.y + pad, t.w, 26, 11);
        ctx.fill();
        ctx.fillStyle = '#8ef0fb';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.name, t.x + pad + 9, t.y + pad + 14);
        var rows = [].slice.call(diag.querySelectorAll('.erd-tbl')).map(function (n) { return n; });
        ctx.fillStyle = '#d9e8ee';
        ctx.font = '400 10.5px "JetBrains Mono", monospace';
        var idx = 0;
        [].slice.call(diag.querySelectorAll('.erd-tbl')).forEach(function (n) {
          if ((n.querySelector('.erd-h') || {}).textContent !== t.name) return;
          [].slice.call(n.querySelectorAll('.erd-r')).forEach(function (r, i) {
            var txt = (r.innerText || '').replace(/\s+/g, ' ').trim();
            ctx.fillText(txt, t.x + pad + 9, t.y + pad + 38 + i * 19);
            idx++;
          });
        });
      });
      return pngBlob(m.canvas);
    }

    $('[data-go]').addEventListener('click', render);
    $('[data-sample]').addEventListener('click', function () { srcEl.value = SAMPLE; render(); });
    $('[data-copy]').addEventListener('click', function () { copyText(sqlOut()); });
    $('[data-add]').addEventListener('click', function () {
      srcEl.value = srcEl.value.trim() + '\n\nCREATE TABLE new_table (\n  id INT PRIMARY KEY\n);';
      render();
      srcEl.focus();
      srcEl.scrollTop = srcEl.scrollHeight;
    });
    root.querySelectorAll('[data-exp]').forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll('[data-exp]').forEach(function (x) { x.classList.toggle('on', x === b); });
        var k = b.getAttribute('data-exp');
        if (!model.tables.length) { toast('ارسم المخطط الأول'); return; }
        if (k === 'sql') { downloadText(sqlOut() + '\n', 'schema.sql', 'application/sql'); return; }
        if (k === 'dbml') { downloadText(dbmlOut() + '\n', 'schema.dbml'); return; }
        exportPNG().then(function (blob) {
          if (!blob) { toast('مش قادر أطلع الصورة'); return; }
          downloadBlob(blob, 'erd.png');
        });
      });
    });

    render();
  }
  /* ============================================================
     ٨) شجرة JSON التفاعلية  (id: jsontree)
     ============================================================ */
  function jsonTreeTool(root) {
    var SAMPLE = '{\n  "name": "Amr Taha",\n  "age": 18,\n  "active": true,\n  "skills": ["JavaScript", "SQL", "Git"],\n  "settings": { "theme": "dark", "lang": "ar", "notify": false, "level": 3 },\n  "address": { "city": "Damanhur", "country": "EG" }\n}';
    var data = null, rows = [], collapsed = {}, q = '', sel = null, valid = true;

    root.appendChild(el(
      '<div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>JSON</span><button type="button" class="tl-btn-copy" data-sample>مثال</button></div>' +
          '<textarea class="tl-ta" data-src spellcheck="false" dir="ltr" aria-label="نص JSON"></textarea>' +
          '<p class="tl-err" data-err hidden></p>' +
        '</div>' +
        '<div class="tl-card" style="padding:9px 11px">' +
          '<div class="tl-row">' +
            '<input type="search" class="tl-hex" data-q dir="ltr" placeholder="ابحث في المفاتيح أو القيم" aria-label="ابحث في الشجرة">' +
            '<span class="chip" data-hits style="flex:0 0 auto">0</span>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span data-tag>الشجرة</span><span class="tl-val" data-meta></span></div>' +
          '<div class="jt-box" data-tree></div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-lbl" style="margin-bottom:8px">المفتاح المحدد</div>' +
          '<div class="jt-crumb" data-crumb><i>اضغط على أي مفتاح في الشجرة</i></div>' +
          '<div class="tl-row" style="margin-top:10px">' +
            '<span class="tl-lbl" data-type>النوع: —</span>' +
            '<button type="button" class="tl-btn-copy" data-copyval style="margin-inline-start:auto">نسخ القيمة</button>' +
            '<button type="button" class="tl-btn-copy" data-copypath>نسخ المسار</button>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-lbl" style="margin-bottom:8px">دليل الأنواع</div>' +
          '<div class="tl-chips" style="font-size:10.5px">' +
            '<span class="chip jt-s">نص</span><span class="chip jt-n">رقم</span>' +
            '<span class="chip jt-b">بوليان</span><span class="chip jt-k">كائن</span>' +
            '<span class="chip jt-m">مصفوفة</span><span class="chip jt-m">فاضي</span>' +
          '</div>' +
        '</div>' +
        '<div class="tl-chips">' +
          '<button type="button" class="chip on" data-open>فتح الكل</button>' +
          '<button type="button" class="chip" data-close>قفل الكل</button>' +
          '<button type="button" class="chip" data-export style="margin-inline-start:auto">تصدير JSON</button>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var srcEl = $('[data-src]'), errEl = $('[data-err]'), treeEl = $('[data-tree]');
    srcEl.value = SAMPLE;

    function kindOf(v) {
      if (v === null) return 'null';
      if (Array.isArray(v)) return 'array';
      return typeof v;
    }
    function flatten(v, path, key, depth, out) {
      var k = kindOf(v);
      var isBox = (k === 'object' || k === 'array');
      out.push({ path: path, key: key, depth: depth, val: v, kind: k, box: isBox });
      if (!isBox) return;
      var keys = Array.isArray(v) ? v.map(function (_, i) { return i; }) : Object.keys(v);
      keys.forEach(function (kk) {
        flatten(v[kk], path ? path + '.' + kk : String(kk), kk, depth + 1, out);
      });
    }
    function ancestorsOf(path) {
      var parts = String(path).split('.'), out = [];
      for (var i = 1; i < parts.length; i++) out.push(parts.slice(0, i).join('.'));
      return out;
    }
    function valText(v) {
      var k = kindOf(v);
      if (k === 'string') return '"' + v + '"';
      if (k === 'null') return 'null';
      if (k === 'object') return '{ ' + Object.keys(v).length + ' }';
      if (k === 'array') return '[ ' + v.length + ' ]';
      return String(v);
    }
    function rowCls(k) {
      return k === 'string' ? 'jt-s' : k === 'number' ? 'jt-n' : k === 'boolean' ? 'jt-b' : 'jt-m';
    }

    function draw() {
      var hits = [];
      var qRaw = String(q || '').trim();
      var ql = qRaw.toLowerCase();
      if (qRaw) {
        /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
        VHNorm.filter(rows, qRaw, function (r) {
          return String(r.key) + ' ' + (r.box ? '' : String(r.val));
        }).items.forEach(function (r) { hits.push(r.path); });
      }
      var visible = function (r) {
        if (!ql) {
          var anc = ancestorsOf(r.path);
          for (var i = 0; i < anc.length; i++) if (collapsed[anc[i]]) return false;
          return true;
        }
        var isHit = hits.indexOf(r.path) !== -1;
        var ancOfHit = hits.some(function (h) { return h.indexOf(r.path + '.') === 0; });
        return isHit || ancOfHit;
      };
      var hitSet = {};
      hits.forEach(function (h) { hitSet[h] = 1; });

      treeEl.innerHTML = rows.filter(visible).map(function (r) {
        var pad = 4 + r.depth * 13;
        var chev = r.box ? (ql ? '▾' : (collapsed[r.path] ? '▸' : '▾')) : '';
        var keyHtml = r.key === '' ? '<span class="jt-m">$</span><span class="jt-k">:</span>' : '<span class="jt-k">' + esc(r.key) + '</span><span class="jt-k">:</span>';
        var valHtml = r.box
          ? '<span class="jt-m">' + (r.kind === 'array' ? '[ ' + r.val.length + ' ]' : '{ ' + Object.keys(r.val).length + ' }') + '</span>'
          : '<span class="' + rowCls(r.kind) + '"> ' + esc(valText(r.val)) + '</span>';
        var text = String(r.key) + ' ' + (r.box ? '' : String(r.val));
        if (ql && hitSet[r.path] && text.toLowerCase().indexOf(ql) !== -1) {
          valHtml = valHtml.replace(new RegExp('(' + ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<span class="jt-hit">$1</span>');
        }
        return '<div class="jt-row' + (sel === r.path ? ' sel' : '') + '" style="padding-inline-start:' + pad + 'px" data-p="' + esc(r.path) + '">' +
          '<span class="jt-chev" data-chev>' + chev + '</span>' + keyHtml + valHtml + '</div>';
      }).join('');

      $('[data-hits]').textContent = ql ? hits.length : rows.length;
      treeEl.querySelectorAll('.jt-row').forEach(function (rowEl) {
        var p = rowEl.getAttribute('data-p');
        rowEl.addEventListener('click', function (e) {
          var isChev = e.target.hasAttribute('data-chev');
          var rec = rows.filter(function (r) { return r.path === p; })[0];
          if (isChev && rec && rec.box) { collapsed[p] = !collapsed[p]; draw(); return; }
          sel = p;
          drawSel();
          draw();
        });
      });
      drawSel();
    }

    function drawSel() {
      var rec = rows.filter(function (r) { return r.path === sel; })[0];
      var crumb = $('[data-crumb]');
      if (!rec) { crumb.innerHTML = '<i>اضغط على أي مفتاح في الشجرة</i>'; $('[data-type]').textContent = 'النوع: —'; return; }
      var parts = String(rec.path).split('.');
      crumb.innerHTML = parts.map(function (p, i) {
        return (i ? '<em>›</em>' : '') + (i === parts.length - 1 ? '<b>' + esc(p) + '</b>' : '<i>' + esc(p) + '</i>');
      }).join('') + (rec.box ? '' : '<span class="jt-s"> ' + esc(valText(rec.val)) + '</span>');
      var t = { string: 'نص', number: 'رقم', boolean: 'بوليان', object: 'كائن', array: 'مصفوفة', null: 'فاضي' }[rec.kind] || rec.kind;
      $('[data-type]').textContent = 'النوع: ' + t;
    }

    function parse() {
      var txt = srcEl.value.trim();
      if (!txt) { errEl.hidden = true; rows = []; treeEl.innerHTML = ''; $('[data-meta]').textContent = ''; return; }
      try {
        data = JSON.parse(txt);
        valid = true;
        errEl.hidden = true;
      } catch (e) {
        valid = false;
        errEl.hidden = false;
        var m = String(e.message || '');
        errEl.textContent = 'JSON مش صالح: ' + m;
        return;
      }
      rows = [];
      flatten(data, '', '', 0, rows);
      collapsed = {};
      var maxDepth = 0;
      rows.forEach(function (r) { maxDepth = Math.max(maxDepth, r.depth); });
      $('[data-meta]').textContent = rows.length + ' مفتاح · ' + (maxDepth + 1) + ' مستويات';
      sel = null;
      draw();
    }

    var tmr = null;
    srcEl.addEventListener('input', function () {
      clearTimeout(tmr);
      tmr = setTimeout(parse, 350);
    });
    $('[data-q]').addEventListener('input', function () { q = this.value; if (valid && rows.length) draw(); });
    $('[data-sample]').addEventListener('click', function () { srcEl.value = SAMPLE; parse(); });
    $('[data-open]').addEventListener('click', function () { collapsed = {}; draw(); });
    $('[data-close]').addEventListener('click', function () {
      collapsed = {};
      rows.forEach(function (r) { if (r.box) collapsed[r.path] = true; });
      draw();
    });
    $('[data-export]').addEventListener('click', function () {
      if (!valid || !rows.length) { toast('مفيش JSON صالح'); return; }
      downloadText(JSON.stringify(data, null, 2) + '\n', 'data.json', 'application/json');
    });
    $('[data-copyval]').addEventListener('click', function () {
      var rec = rows.filter(function (r) { return r.path === sel; })[0];
      if (!rec) { toast('اختار مفتاح الأول'); return; }
      copyText(rec.box ? JSON.stringify(rec.val, null, 2) : String(rec.val));
    });
    $('[data-copypath]').addEventListener('click', function () {
      if (!sel) { toast('اختار مفتاح الأول'); return; }
      copyText(sel);
    });

    parse();
  }
  /* ============================================================
     ٩) كود ← صورة  (id: codeimg)
     ============================================================ */
  var CI_KW = ('const let var function return if else for while do switch case break continue class new import export default async await try catch finally throw typeof instanceof in of this super extends static get set null undefined true false ' +
    'def elif lambda pass raise with as from not and or is None True False print ' +
    'select from where group by order having join left right inner outer on as insert into values update set delete create table primary key foreign references unique not null default index alter drop limit offset distinct union').split(' ');

  function ciTokens(line) {
    var out = [], i = 0, n = line.length;
    while (i < n) {
      var ch = line[i], nx = line[i + 1];
      if (ch === '/' && nx === '/') { out.push({ t: line.slice(i), c: 'com' }); break; }
      if (ch === '#') { out.push({ t: line.slice(i), c: 'com' }); break; }
      if (ch === '"' || ch === "'" || ch === '`') {
        var j = i + 1;
        while (j < n && line[j] !== ch) { if (line[j] === '\\') j++; j++; }
        out.push({ t: line.slice(i, Math.min(n, j + 1)), c: 'str' });
        i = j + 1; continue;
      }
      if (/[0-9]/.test(ch)) {
        var k = i;
        while (k < n && /[0-9a-fx._]/i.test(line[k])) k++;
        out.push({ t: line.slice(i, k), c: 'num' });
        i = k; continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        var m = i;
        while (m < n && /[A-Za-z0-9_$]/.test(line[m])) m++;
        var word = line.slice(i, m);
        var rest = line.slice(m);
        var isKw = CI_KW.indexOf(word) !== -1 || CI_KW.indexOf(word.toLowerCase()) !== -1;
        var isFn = /^\s*\(/.test(rest);
        out.push({ t: word, c: isKw ? 'kw' : (isFn ? 'fn' : 'pun') });
        i = m; continue;
      }
      if (/[\s]/.test(ch)) {
        var s = i;
        while (s < n && /\s/.test(line[s])) s++;
        out.push({ t: line.slice(i, s), c: 'pun' });
        i = s; continue;
      }
      out.push({ t: ch, c: 'pun' });
      i++;
    }
    return out;
  }

  var CI_BG = {
    purple: { label: 'بنفسجي', stops: ['#1b1038', '#241a5c', '#0d2b4a'], dark: true },
    cyan: { label: 'سماوي', stops: ['#062a33', '#0b3d4a', '#08222b'], dark: true },
    navy: { label: 'كحلي', stops: ['#0a1226', '#121d3a', '#0a1226'], dark: true },
    none: { label: 'شفاف', stops: null, dark: true }
  };

  function codeImgTool(root) {
    var st = { bg: 'purple', ln: true, size: 13, frame: 'purple', font: 'mono', name: 'app.js' };
    var SAMPLE = 'const sum = (a, b) =>\n  a + b;\n\nexport default function total(items) {\n  return items.map(x => x.price).reduce(sum, 0);\n}';

    root.appendChild(el(
      '<div>' +
        '<div class="tl-card">' +
          '<div class="tl-h"><span>الكود</span><button type="button" class="tl-btn-copy" data-sample>مثال</button></div>' +
          '<textarea class="tl-ta" data-src spellcheck="false" dir="ltr" aria-label="الكود"></textarea>' +
          '<div class="tl-row" style="margin-top:9px">' +
            '<input type="text" class="tl-hex" data-name dir="ltr" value="app.js" aria-label="اسم الملف">' +
          '</div>' +
        '</div>' +
        '<div class="tl-card" style="padding:0;border:0;background:transparent">' +
          '<div class="ci-win" data-win>' +
            '<div class="ci-bar" data-bar>' +
              '<span class="ci-dot" style="background:#f87171"></span>' +
              '<span class="ci-dot" style="background:#fde68a"></span>' +
              '<span class="ci-dot" style="background:#4ade80"></span>' +
              '<span class="ci-name" data-fname>app.js</span>' +
              '<span class="ci-brand">VoltHub</span>' +
            '</div>' +
            '<div class="ci-code" data-code></div>' +
          '</div>' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-lbl" style="margin-bottom:8px">الخلفية</div>' +
          '<div class="tl-chips" data-bg>' +
            '<button type="button" class="chip on" data-b="purple">بنفسجي</button>' +
            '<button type="button" class="chip" data-b="cyan">سماوي</button>' +
            '<button type="button" class="chip" data-b="navy">كحلي</button>' +
            '<button type="button" class="chip" data-b="none">شفاف</button>' +
          '</div>' +
          '<div class="tl-row" style="margin-top:12px">' +
            '<span class="tl-lbl" style="flex:1">أرقام الأسطر</span>' +
            '<button type="button" class="chip on" data-ln style="padding:5px 12px;font-size:11px">ظاهرة</button>' +
          '</div>' +
          '<div class="tl-row" style="margin-top:12px"><span class="tl-lbl">حجم الخط</span><span class="tl-val" data-szv>13px</span></div>' +
          '<input type="range" class="tl-range" min="11" max="20" step="1" value="13" data-sz aria-label="حجم الخط">' +
        '</div>' +
        '<div class="tl-card">' +
          '<div class="tl-lbl" style="margin-bottom:8px">الإطار</div>' +
          '<div class="tl-chips" data-fr>' +
            '<button type="button" class="chip" data-f="none">بلا إطار</button>' +
            '<button type="button" class="chip on" data-f="purple">إطار بنفسجي</button>' +
            '<button type="button" class="chip" data-f="soft">ظل ناعم</button>' +
          '</div>' +
          '<div class="tl-lbl" style="margin:12px 0 8px">الخط</div>' +
          '<div class="tl-chips" data-fo>' +
            '<button type="button" class="chip on" data-fo-v="mono" style="direction:ltr">JetBrains Mono</button>' +
            '<button type="button" class="chip" data-fo-v="sys" style="direction:ltr">Mono النظام</button>' +
          '</div>' +
          '<p class="tl-note">الصورة بتطلع PNG بدقة مضاعفة، وشفافية الخلفية مدعومة.</p>' +
        '</div>' +
        '<div class="tl-chips">' +
          '<button type="button" class="btn" data-dl style="flex:1">تحميل PNG</button>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var srcEl = $('[data-src]'), codeEl = $('[data-code]'), winEl = $('[data-win]'), barEl = $('[data-bar]');
    srcEl.value = SAMPLE;

    function fontCss() { return st.font === 'mono' ? '"JetBrains Mono", ui-monospace, monospace' : 'ui-monospace, Consolas, monospace'; }

    function paint() {
      st.name = ($('[data-name]').value || 'code.js').trim() || 'code.js';
      $('[data-fname]').textContent = st.name;
      var bg = CI_BG[st.bg];
      if (bg.stops) {
        winEl.style.background = 'linear-gradient(150deg,' + bg.stops[0] + ' 0%,' + bg.stops[1] + ' 45%,' + bg.stops[2] + ' 100%)';
      } else {
        winEl.style.background = 'repeating-conic-gradient(#101820 0% 25%, #0b1219 0% 50%) 50% / 16px 16px';
      }
      winEl.style.border = st.frame === 'purple' ? '1px solid rgba(167,139,250,.35)' : (st.frame === 'soft' ? '1px solid rgba(255,255,255,.12)' : '1px solid transparent');
      winEl.style.boxShadow = st.frame === 'soft' ? '0 18px 40px -18px rgba(0,0,0,.9)' : 'none';
      $('[data-szv]').textContent = st.size + 'px';
      var lines = srcEl.value.split('\n');
      var avail = codeEl.clientWidth - 26;
      var probe = document.createElement('canvas').getContext('2d');
      probe.font = st.size + 'px ' + fontCss();
      var widest = 0;
      lines.forEach(function (l) {
        var w = 0;
        ciTokens(l).forEach(function (sg) { w += probe.measureText(sg.t).width; });
        widest = Math.max(widest, w + (st.ln ? 24 : 0));
      });
      var fs = st.size;
      if (avail > 40 && widest > avail) fs = Math.max(8, Math.round(st.size * avail / widest * 10) / 10);
      codeEl.innerHTML = lines.map(function (ln, i) {
        var segs = ciTokens(ln).map(function (s) {
          return '<span class="ci-' + s.c + '">' + esc(s.t) + '</span>';
        }).join('');
        return '<div class="ci-line" style="font-size:' + fs + 'px;font-family:' + fontCss() + '">' +
          (st.ln ? '<span class="ci-ln">' + (i + 1) + '</span>' : '') +
          '<span>' + (segs || ' ') + '</span></div>';
      }).join('');
    }

    function exportPNG() {
      var lines = srcEl.value.split('\n');
      var fs = st.size, lh = Math.round(fs * 1.75);
      var padX = 15, padY = 13, barH = 31;
      var probe = document.createElement('canvas').getContext('2d');
      probe.font = fs + 'px ' + fontCss();
      var maxW = 0;
      lines.forEach(function (l) {
        var w = 0;
        ciTokens(l).forEach(function (s) { w += probe.measureText(s.t).width; });
        maxW = Math.max(maxW, w + (st.ln ? 24 : 0));
      });
      var W = Math.ceil(maxW + padX * 2 + 6);
      var H = barH + padY * 2 + lines.length * lh;
      var m = makeCanvas(W, H, 2), ctx = m.ctx;
      var bg = CI_BG[st.bg];
      if (bg.stops) {
        var g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, bg.stops[0]); g.addColorStop(0.45, bg.stops[1]); g.addColorStop(1, bg.stops[2]);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.fillRect(0, 0, W, barH);
      [['#f87171', 13], ['#fde68a', 27], ['#4ade80', 41]].forEach(function (d) {
        ctx.fillStyle = d[0];
        ctx.beginPath(); ctx.arc(d[1], barH / 2, 4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = 'rgba(255,255,255,.62)';
      ctx.font = '10px ' + fontCss();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(st.name, 56, barH / 2);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.font = '800 9px Cairo, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('VoltHub', W - 12, barH / 2);

      ctx.textBaseline = 'middle';
      ctx.font = fs + 'px ' + fontCss();
      var y = barH + padY + lh / 2;
      lines.forEach(function (l, i) {
        var x = padX;
        if (st.ln) {
          ctx.fillStyle = 'rgba(255,255,255,.26)';
          ctx.textAlign = 'right';
          ctx.fillText(String(i + 1), padX + 16, y);
          x = padX + 24;
        }
        ciTokens(l).forEach(function (s) {
          ctx.fillStyle = s.c === 'kw' ? '#c4a3ff' : s.c === 'str' ? '#b8f5c8' : s.c === 'num' ? '#fde68a'
            : s.c === 'fn' ? '#8ef0fb' : s.c === 'com' ? 'rgba(255,255,255,.4)' : '#cfd8e3';
          ctx.textAlign = 'left';
          ctx.fillText(s.t, x, y);
          x += ctx.measureText(s.t).width;
        });
        y += lh;
      });
      if (st.frame === 'purple') {
        ctx.strokeStyle = 'rgba(167,139,250,.5)';
        ctx.lineWidth = 2;
        roundRect(ctx, 1, 1, W - 2, H - 2, 14);
        ctx.stroke();
      }
      return pngBlob(m.canvas);
    }

    srcEl.addEventListener('input', paint);
    $('[data-name]').addEventListener('input', paint);
    $('[data-sample]').addEventListener('click', function () { srcEl.value = SAMPLE; paint(); });
    root.querySelectorAll('[data-b]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.bg = b.getAttribute('data-b');
        root.querySelectorAll('[data-b]').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });
    $('[data-ln]').addEventListener('click', function () {
      st.ln = !st.ln;
      this.classList.toggle('on', st.ln);
      this.textContent = st.ln ? 'ظاهرة' : 'مخفية';
      paint();
    });
    $('[data-sz]').addEventListener('input', function () { st.size = +this.value; paint(); });
    root.querySelectorAll('[data-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.frame = b.getAttribute('data-f');
        root.querySelectorAll('[data-f]').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });
    root.querySelectorAll('[data-fo-v]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.font = b.getAttribute('data-fo-v');
        root.querySelectorAll('[data-fo-v]').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });
    $('[data-dl]').addEventListener('click', function () {
      exportPNG().then(function (blob) {
        if (!blob) { toast('مش قادر أطلع الصورة'); return; }
        downloadBlob(blob, fileSafe(st.name.replace(/\.[^.]+$/, '')) + '.png');
      });
    });

    paint();
  }
  /* ============================================================
     ١٠) تسجيل الأدوات في السجل
     ============================================================ */
  reg('gradient', {
    title: 'مولّد التدرج والبالِت',
    icon: '🌈',
    desc: 'تدرج بزاوية حقيقية، وبالِت مقترح منه، وكود CSS جاهز للنسخ'
  }, gradientTool);

  reg('contrast', {
    title: 'فاحص التباين WCAG',
    icon: '🌗',
    desc: 'نسبة التباين وAA وAAA، وأقرب درجة تعدّي المعيار على نفس الخلفية'
  }, contrastTool);

  reg('imgzip', {
    title: 'ضاغط ومحوّل الصور',
    icon: '🗜️',
    desc: 'WebP وJPG وPNG بجودة تختارها، مع تغيير المقاس، كله على جهازك'
  }, imgzipTool);

  reg('flowchart', {
    title: 'كود ← فلو تشارت',
    icon: '🧭',
    desc: 'if وelse وfor وwhile وswitch وtry تتحول مخطط، وتصدير PNG أو SVG أو Mermaid'
  }, flowchartTool);

  reg('erd', {
    title: 'مخطط قاعدة البيانات',
    icon: '🗃️',
    desc: 'CREATE TABLE يتحول مخطط ER بالمفاتيح والعلاقات، مع SQL وDBML جاهزين'
  }, erdTool);

  reg('jsontree', {
    title: 'شجرة JSON',
    icon: '🌳',
    desc: 'شجرة تفاعلية ببحث في المفاتيح والقيم، ومسار كل مفتاح ونسخ قيمته'
  }, jsonTreeTool);

  reg('codeimg', {
    title: 'كود ← صورة',
    icon: '📷',
    desc: 'صورة كود بتلوين وإطار وخلفية تختارها، PNG بدقة مضاعفة'
  }, codeImgTool);

})();
