/* ============================================================
   VoltHub — pixelfx.js
   مختبر إفكتات البكسل: مكتبة إفكتات متحركة بمعاينة حقيقية على
   شخصية، تعديل في اللون والحجم والسرعة، وتصدير PNG بخلفية شفافة
   (فريمات في ZIP + سبريت شيت).

   كل حاجة بتشتغل جوه المتصفح: مفيش سيرفر، مفيش مكتبات خارجية،
   ومفيش صور محمّلة — الإفكتات كلها مرسومة بكود VoltHub أصلي.

   التحميل: بعد tools-lab.js وقبل app.js. بيسجّل نفسه في
   window.VOLTHUB_TOOLS من غير ما يلمس tools.js.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  /* ============================================================
     ١) أدوات صغيرة مشتركة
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
  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* مولّد أرقام ثابت — نفس الفريم بيدي نفس النتيجة دايمًا،
     عشان المعاينة والتصدير يطلعوا زي بعض بالظبط */
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* ============================================================
     ٢) ألوان: من لون واحد لعائلة درجات (رامب) بتاعة بكسل
     ============================================================ */
  function hexToRgb(h) {
    h = String(h || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var h = 0, s = 0, l = (mx + mn) / 2;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (mx === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    h = ((h % 1) + 1) % 1; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    if (!s) { var v = Math.round(l * 255); return [v, v, v]; }
    function hue(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    return [
      Math.round(hue(p, q, h + 1 / 3) * 255),
      Math.round(hue(p, q, h) * 255),
      Math.round(hue(p, q, h - 1 / 3) * 255)
    ];
  }
  /* رامب من ٦ درجات: 0 الأفتح (قلب الإفكت) و5 الأغمق (الحرف) */
  function makeRamp(hex) {
    var hsl = rgbToHsl(hexToRgb(hex));
    var out = [];
    var L = [0.87, 0.73, 0.59, 0.45, 0.33, 0.21];
    var S = [0.55, 0.86, 1.00, 0.98, 0.90, 0.80];
    var H = [0.02, 0.01, 0, -0.01, -0.02, -0.03];
    for (var i = 0; i < 6; i++) {
      out.push(hslToRgb(hsl[0] + H[i], clamp(hsl[1] * S[i] + (i === 0 ? 0.15 : 0), 0, 1), L[i]));
    }
    return out;
  }

  /* ============================================================
     ٣) اللوحة: بيكسل بيتكتب في بافر شفاف
     ============================================================ */
  function Painter(W, H, seed) {
    this.W = W; this.H = H;
    this.buf = new Uint8ClampedArray(W * H * 4);
    this.rnd = rng(seed || 1);
    this.unit = 1;
  }
  Painter.prototype.clear = function () {
    this.buf.fill(0);
  };
  Painter.prototype.set = function (x, y, c, a) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
    if (a == null) a = 1;
    if (a <= 0) return;
    var i = (y * this.W + x) * 4;
    var b = this.buf;
    var sa = a > 1 ? 1 : a;
    var da = b[i + 3] / 255;
    var oa = sa + da * (1 - sa);
    if (oa <= 0) return;
    b[i] = (c[0] * sa + b[i] * da * (1 - sa)) / oa;
    b[i + 1] = (c[1] * sa + b[i + 1] * da * (1 - sa)) / oa;
    b[i + 2] = (c[2] * sa + b[i + 2] * da * (1 - sa)) / oa;
    b[i + 3] = oa * 255;
  };
  /* نقطة بكسل بحجم n×n — البكسل في الفن دايمًا مربع */
  Painter.prototype.dot = function (x, y, n, c, a) {
    x = Math.round(x); y = Math.round(y);
    n = Math.max(1, Math.round(n * this.unit));
    var o = Math.floor(n / 2);
    for (var dy = 0; dy < n; dy++) {
      for (var dx = 0; dx < n; dx++) this.set(x + dx - o, y + dy - o, c, a);
    }
  };
  Painter.prototype.disc = function (cx, cy, r, c, a, soft) {
    if (r <= 0) return;
    var R = Math.ceil(r);
    for (var y = -R; y <= R; y++) {
      for (var x = -R; x <= R; x++) {
        var d = Math.sqrt(x * x + y * y);
        if (d > r) continue;
        var al = a == null ? 1 : a;
        if (soft) al *= clamp(1 - (d / r) * (d / r) * 1.15, 0, 1);
        this.set(cx + x, cy + y, c, al);
      }
    }
  };
  Painter.prototype.ring = function (cx, cy, r, th, c, a) {
    th = Math.max(1, th * this.unit);
    if (r <= 0) return;
    var R = Math.ceil(r + th);
    for (var y = -R; y <= R; y++) {
      for (var x = -R; x <= R; x++) {
        var d = Math.sqrt(x * x + y * y);
        if (d > r + th || d < r) continue;
        this.set(cx + x, cy + y, c, a);
      }
    }
  };
  Painter.prototype.line = function (x0, y0, x1, y1, c, a, w) {
    w = w || 1;
    var dx = x1 - x0, dy = y1 - y0;
    var n = Math.max(Math.abs(dx), Math.abs(dy));
    if (!n) { this.dot(x0, y0, w, c, a); return; }
    for (var i = 0; i <= n; i++) {
      this.dot(x0 + dx * i / n, y0 + dy * i / n, w, c, a);
    }
  };
  /* خط متعرّج زي البرق */
  Painter.prototype.bolt = function (x0, y0, x1, y1, c, a, jitter, w) {
    jitter = jitter == null ? 3 : jitter;
    var pts = [[x0, y0]];
    var segs = 6;
    for (var i = 1; i < segs; i++) {
      var k = i / segs;
      var nx = x0 + (x1 - x0) * k + (this.rnd() * 2 - 1) * jitter;
      var ny = y0 + (y1 - y0) * k + (this.rnd() * 2 - 1) * jitter;
      pts.push([nx, ny]);
    }
    pts.push([x1, y1]);
    for (var j = 0; j < pts.length - 1; j++) {
      this.line(pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], c, a, w || 1);
    }
    return pts;
  };
  Painter.prototype.star = function (cx, cy, r, c, a) {
    r = r * this.unit;
    var R = Math.ceil(r);
    for (var y = -R; y <= R; y++) {
      for (var x = -R; x <= R; x++) {
        var d = Math.abs(x) + Math.abs(y) * 1.6;
        if (d > r) continue;
        this.set(cx + x, cy + y, c, a * (1 - d / (r * 1.05)));
      }
    }
  };
  Painter.prototype.plus = function (cx, cy, r, c, a) {
    this.line(cx - r, cy, cx + r, cy, c, a);
    this.line(cx, cy - r, cx, cy + r, c, a);
  };

  /* ============================================================
     ٤) شخصيات المعاينة — بكسل مرسوم بإيدنا، ١٦×١٦
     ============================================================ */
  var SPRITES = {
    knight: {
      name: 'فارس',
      pal: {
        'o': '#20263a', 'm': '#d7e0ef', 'M': '#9aa8c2', 'd': '#5d6b86',
        'g': '#f2c14e', 'r': '#d4515d', 'e': '#0d1220'
      },
      rows: [
        '................',
        '.....oooooo.....',
        '....ommmmmmo....',
        '...omMMMMMMmo...',
        '...oMddddddMo...',
        '...oMeMMMMeMo...',
        '...oMddddddMo...',
        '....omMMMMmo....',
        '...orrmmmmrro...',
        '..orrmMMMMmrro..',
        '..orrmMggMmrro..',
        '...ommMggMmmo...',
        '...oMMMddMMMo...',
        '....oddddddo....',
        '....od....do....',
        '...oo......oo...'
      ]
    },
    mage: {
      name: 'ساحر',
      pal: {
        'o': '#1b1730', 'p': '#7c5cd6', 'P': '#a78bfa', 's': '#f0c9a0',
        'e': '#241a3d', 'g': '#ffd166', 'w': '#e8e4ff'
      },
      rows: [
        '......oooo......',
        '.....oPPPPo.....',
        '....oPPPPPPo....',
        '...oPPPPPPPPo...',
        '..oPPPPPPPPPPo..',
        '....ossssso.....',
        '....oseseeso....',
        '....ossssso.....',
        '...oPPssssPPo...',
        '..oPPPPPPPPPPo..',
        '..oPPPggggPPPo..',
        '..oPPPPPPPPPPo..',
        '..oPPPPPPPPPPo..',
        '..oPPPPPPPPPPo..',
        '..owwwwwwwwwwo..',
        '..oooooooooooo..'
      ]
    },
    slime: {
      name: 'سلايم',
      pal: {
        'o': '#0f3a2c', 'g': '#4ade80', 'G': '#22c55e', 'w': '#ffffff',
        'e': '#0b2a20'
      },
      rows: [
        '................',
        '................',
        '................',
        '.....oooooo.....',
        '...ooggggggoo...',
        '..oggggggggggo..',
        '..oggwggggwggo..',
        '..oggeggggeggo..',
        '..oggggggggggo..',
        '..oGggggggggGo..',
        '..oGGggggggGGo..',
        '..oGGGGGGGGGGo..',
        '..oGGGGGGGGGGo..',
        '...oGGGGGGGGo...',
        '....oooooooo....',
        '................'
      ]
    }
  };

  function drawSprite(p, key, scale) {
    var s = SPRITES[key];
    if (!s) return;
    scale = scale || 1;
    var sw = 16 * scale, sh = 16 * scale;
    var ox = Math.round((p.W - sw) / 2);
    var oy = p.H - sh;
    for (var y = 0; y < 16; y++) {
      var row = s.rows[y] || '';
      for (var x = 0; x < 16; x++) {
        var ch = row.charAt(x);
        var col = s.pal[ch];
        if (!col) continue;
        var c = hexToRgb(col);
        for (var dy = 0; dy < scale; dy++) {
          for (var dx = 0; dx < scale; dx++) {
            p.set(ox + x * scale + dx, oy + y * scale + dy, c, 1);
          }
        }
      }
    }
  }

  /* ============================================================
     ٥) مولّدات الحركة — كل إفكت تركيبة منهم
     ع = عمر الجزيء من 0 لـ1 (بيتكرر)، والرندم ثابت لكل جزيء
     ============================================================ */

  /* شعلة طالعة لفوق: عريضة تحت وترفّع */
  function genFlame(p, t, o, R, A) {
    var n = Math.max(4, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 7919);
      var a = (t + i / n) % 1;
      var spread = o.spread * (1 - a * 0.62);
      var x = o.cx + (r() * 2 - 1) * spread;
      var y = o.cy - a * o.height + Math.sin(a * 9 + i) * (o.wobble || 0.8);
      var sz = a < 0.35 ? o.size : (a < 0.7 ? o.size - 1 : 1);
      var idx = a < 0.18 ? 0 : (a < 0.4 ? 1 : (a < 0.65 ? 2 : 3));
      p.dot(x, y, Math.max(1, sz), R[idx], (1 - a) * 0.95);
    }
    /* قلب الشعلة */
    if (o.core) {
      p.disc(o.cx, o.cy - o.height * 0.12, o.core, R[0], 0.9, true);
      p.disc(o.cx, o.cy - o.height * 0.06, o.core * 0.6, R[1], 0.95, true);
    }
  }

  /* جزيئات طالعة لفوق بهدوء (شرر، فقاقيع، نجوم) */
  function genRise(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 6151);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread + Math.sin(a * 6.5 + i * 1.7) * (o.wobble || 1.2);
      var y = o.cy - a * o.height;
      var fade = Math.sin(Math.PI * clamp(a * 1.05, 0, 1));
      p.dot(x, y, o.size || 1, R[o.idx == null ? 1 : o.idx], fade * (o.alpha || 1));
    }
  }

  /* انفجار من نقطة: جزيئات لبرّه مع جاذبية */
  function genBurst(p, t, o, R, A) {
    var n = Math.max(4, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 3571);
      var ang = r() * Math.PI * 2;
      var sp = (0.45 + r() * 0.85) * o.dist;
      var a = clamp(t * (o.life || 1.15), 0, 1);
      var x = o.cx + Math.cos(ang) * sp * a;
      var y = o.cy + Math.sin(ang) * sp * a + (o.gravity || 0) * a * a * 40;
      var sz = a < 0.3 ? (o.size || 2) : (a < 0.65 ? Math.max(1, (o.size || 2) - 1) : 1);
      var idx = a < 0.15 ? 0 : (a < 0.35 ? 1 : (a < 0.6 ? 2 : (a < 0.8 ? 3 : 4)));
      p.dot(x, y, sz, R[idx], (1 - a) * 1.05);
    }
    /* الوميض الأول */
    if (t < 0.28 && o.flash) {
      var k = 1 - t / 0.28;
      p.disc(o.cx, o.cy, o.flash * k, R[0], 0.85 * k, true);
      p.disc(o.cx, o.cy, o.flash * 0.55 * k, [255, 255, 255], 0.9 * k, true);
    }
  }

  /* دخان: بقع رمادية بتكبر وتطلع */
  function genSmoke(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 4409);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread * (0.4 + a) + Math.sin(a * 4 + i) * 1.5;
      var y = o.cy - a * o.height;
      var rad = (o.size || 2) + a * (o.grow || 4);
      var al = Math.sin(Math.PI * clamp(a * 1.1, 0, 1)) * (o.alpha || 0.55);
      p.disc(x, y, rad, A[3], al * 0.75, true);
      p.disc(x, y, rad * 0.62, A[2], al * 0.62, true);
      p.disc(x, y, rad * 0.3, A[1], al * 0.45, true);
    }
  }

  /* حلقات بتكبر (صدمة، موجة ماء) */
  function genRing(p, t, o, R, A) {
    var rings = o.rings || 1;
    for (var k = 0; k < rings; k++) {
      var a = clamp((t - k * (o.gap || 0.12)) / (1 - k * (o.gap || 0.12)), 0, 1);
      if (a <= 0) continue;
      var rad = (o.from || 1) + a * (o.to || 12);
      var al = (1 - a) * (o.alpha || 0.9);
      var col = R[clamp(Math.round(1 + a * 2), 0, 5)];
      p.ring(o.cx, o.cy, rad, o.th || 1, col, al);
      if (o.glow) p.ring(o.cx, o.cy, rad + 1, 1, R[0], al * 0.35);
    }
  }

  /* برق: خط متعرّج مع تفريعات، بيرفّ (فريم بيروح وفريم ييجي) */
  function genBolt(p, t, o, R, A) {
    var fl = 0.55 + 0.45 * Math.sin(t * 27 + (o.seed % 13));
    if (o.strobe && fl < 0.5) return;
    var a = (o.alpha || 1) * (0.6 + 0.4 * fl);
    var pts = p.bolt(o.x0, o.y0, o.x1, o.y1, R[1], a, o.jitter || 3, o.w || 1);
    p.bolt(o.x0, o.y0, o.x1, o.y1, R[0], a * 0.9, (o.jitter || 3) * 0.7, 1);
    if (o.branch) {
      for (var i = 1; i < pts.length - 1; i++) {
        if (rng(o.seed + i * 131)() < 0.45) {
          var dx = (rng(o.seed + i * 977)() * 2 - 1) * (o.branch);
          var dy = (rng(o.seed + i * 613)() * 2 - 1) * (o.branch);
          p.line(pts[i][0], pts[i][1], pts[i][0] + dx, pts[i][1] + dy, R[2], a * 0.7);
        }
      }
    }
  }

  /* لفّة حلزونية: جزيئات بتلف حوالين المركز */
  function genSwirl(p, t, o, R, A) {
    var n = Math.max(6, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 2371);
      var a = (t + i / n) % 1;
      var ang = a * Math.PI * 2 * (o.turns || 1.5) + r() * 6.28;
      var rad = (o.r0 || 2) + (o.r1 || 12) * (o.inward ? (1 - a) : a);
      var x = o.cx + Math.cos(ang) * rad;
      var y = o.cy + Math.sin(ang) * rad * (o.flat || 1);
      var fade = Math.sin(Math.PI * a) * (o.alpha || 1);
      p.dot(x, y, o.size || 1, R[clamp(Math.round(1 + (1 - a) * 3), 0, 5)], fade);
      if (o.trail) p.dot(x - Math.cos(ang) * 1.2, y - Math.sin(ang) * 1.2, 1, R[3], fade * 0.5);
    }
  }

  /* بريق: نجوم صغيرة بتلمع في أماكن ثابتة */
  function genSparkle(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 8641);
      var px = o.cx + (r() * 2 - 1) * o.spread;
      var py = o.cy + (r() * 2 - 1) * o.spreadY;
      var ph = r() * 6.28;
      var pulse = Math.sin(t * 6.283 * (o.rate || 1) + ph);
      if (pulse <= 0.15) continue;
      var big = pulse > 0.7;
      p.dot(px, py, big ? 2.4 : 1.4, R[0], pulse);
      if (big) p.dot(px, py, 1, [255, 255, 255], pulse);
      if (big) {
        p.set(px - 2, py, R[1], pulse * 0.6);
        p.set(px + 2, py, R[1], pulse * 0.6);
        p.set(px, py - 2, R[1], pulse * 0.6);
        p.set(px, py + 2, R[1], pulse * 0.6);
      }
    }
  }

  /* نقط بتقع (مطر، شرر، دموع) */
  function genDrops(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 5279);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread;
      var y = o.cy + a * o.height;
      p.dot(x, y, o.size || 1, R[1], 1 - a * 0.6);
      if (o.streak) {
        p.set(x, y - 1, R[2], 0.5);
        p.set(x, y - 2, R[3], 0.3);
      }
    }
  }

  /* رشّة من نقطة على الأرض: نقط لفوق وبعدين الجاذبية تسحبها */
  function genSplash(p, t, o, R, A) {
    var n = Math.max(5, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 3187);
      var a = clamp(t * (o.life || 1.1), 0, 1);
      var ang = -Math.PI / 2 + (r() * 2 - 1) * (o.arc || 1.1);
      var sp = (0.5 + r()) * o.dist;
      var x = o.cx + Math.cos(ang) * sp * a;
      var y = o.cy + Math.sin(ang) * sp * a + 70 * a * a;
      p.dot(x, y, o.size || 1, R[a < 0.5 ? 0 : 2], 1 - a * 0.8);
    }
  }

  /* شظايا: قطع بتطير وبتلف */
  function genShards(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 9137);
      var a = clamp(t * (o.life || 1), 0, 1);
      var ang = r() * Math.PI * 2;
      var sp = (0.4 + r() * 0.9) * o.dist;
      var x = o.cx + Math.cos(ang) * sp * a;
      var y = o.cy + Math.sin(ang) * sp * a + (o.gravity || 0.8) * 34 * a * a;
      var sz = o.size || 2;
      var rot = a * 6 + r() * 6;
      for (var k = 0; k < sz; k++) {
        var ox = Math.round(Math.cos(rot + k) * (k - sz / 2) * 0.8);
        var oy = Math.round(Math.sin(rot + k) * (k - sz / 2) * 0.8);
        p.dot(x + ox, y + oy, 1, R[k === 0 ? 0 : 2], 1 - a * 0.5);
      }
    }
  }

  /* شقوق: خطوط متعرّجة بتنمو من نقطة */
  function genCrack(p, t, o, R, A) {
    var n = o.branches || 5;
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 7691);
      var ang = (i / n) * Math.PI * 2 + r() * 0.7;
      var len = (o.len || 16) * clamp(t * 1.4, 0, 1);
      var x = o.cx, y = o.cy;
      var steps = Math.max(2, Math.round(len / 2));
      for (var s = 0; s < steps; s++) {
        var ang2 = ang + (r() * 2 - 1) * 0.45;
        var nx = x + Math.cos(ang2) * 2;
        var ny = y + Math.sin(ang2) * 2;
        p.line(x, y, nx, ny, R[s < 2 ? 0 : 2], 0.9 - s / (steps + 2));
        x = nx; y = ny;
      }
    }
  }

  /* قوس ضربة: بيتلف من زاوية لزاوية، عريض في النص ورفيع في الطرفين */
  function genSlash(p, t, o, R, A) {
    var prog = clamp(t * (o.speed || 1.4), 0, 1);
    var a0 = o.a0 == null ? -1.2 : o.a0;
    var a1 = o.a1 == null ? 1.2 : o.a1;
    var steps = 34;
    for (var s = 0; s <= steps; s++) {
      var k = s / steps;
      if (k > prog) break;
      var ang = a0 + (a1 - a0) * k;
      var rad = o.r || 13;
      var x = o.cx + Math.cos(ang) * rad;
      var y = o.cy + Math.sin(ang) * rad * (o.flat || 1);
      var thick = Math.max(1, Math.round(Math.sin(k * Math.PI) * (o.th || 2) * 2));
      var fade = (1 - (prog - k) * 1.1) * (1 - t * 0.2);
      if (fade <= 0) continue;
      p.dot(x, y, thick, R[1], fade);
      p.dot(x, y, Math.max(1, thick - 1), R[0], fade * 0.95);
      if (thick > 1) {
        p.dot(x + 1, y, Math.max(1, thick - 1), R[2], fade * 0.5);
        p.dot(x - 1, y, Math.max(1, thick - 1), R[2], fade * 0.5);
      }
    }
  }

  /* وهج ناعم حوالين نقطة */
  function genGlow(p, t, o, R, A) {
    var pulse = 0.65 + 0.35 * Math.sin(t * Math.PI * 2 * (o.rate || 1));
    var rad = (o.r || 10) * pulse;
    p.disc(o.cx, o.cy, rad, R[3], 0.15 * pulse, true);
    p.disc(o.cx, o.cy, rad * 0.74, R[2], 0.20 * pulse, true);
    p.disc(o.cx, o.cy, rad * 0.44, R[1], 0.30 * pulse, true);
    p.disc(o.cx, o.cy, rad * 0.22, R[0], 0.45 * pulse, true);
  }

  /* عمود ضوء */
  function genBeam(p, t, o, R, A) {
    var w = (o.w || 3) * (0.85 + 0.15 * Math.sin(t * 22));
    var half = w / 2;
    for (var y = o.y0; y <= o.y1; y++) {
      var k = (y - o.y0) / Math.max(1, o.y1 - o.y0);
      var fade = Math.sin(Math.PI * clamp(k, 0, 1)) * (o.alpha || 1);
      for (var x = -half; x <= half; x += 1) {
        var d = Math.abs(x) / Math.max(0.6, half);
        p.set(o.cx + x, y, d < 0.34 ? R[0] : (d < 0.7 ? R[1] : R[2]), fade * (1 - d * 0.55));
      }
    }
    if (o.ground) p.disc(o.cx, o.y1, (o.w || 3) * 1.6, R[1], 0.35, true);
  }

  /* هالة حوالين الشخصية */
  function genAura(p, t, o, R, A) {
    var n = Math.max(5, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 4931);
      var a = (t + i / n) % 1;
      var ang = r() * Math.PI * 2;
      var rad = (o.r || 9) * (0.75 + r() * 0.4);
      var x = o.cx + Math.cos(ang) * rad;
      var y = o.cy + Math.sin(ang) * rad * 0.7 - a * (o.height || 14);
      var fade = Math.sin(Math.PI * clamp(a, 0, 1));
      p.dot(x, y, a > 0.6 ? 1 : 2, R[a < 0.3 ? 0 : (a < 0.65 ? 1 : 2)], fade);
    }
  }

  /* فقاقيع: دواير جوفا بتطلع */
  function genBubble(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 6421);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread + Math.sin(a * 7 + i) * 1.4;
      var y = o.cy - a * o.height;
      var rad = (o.size || 2) * (0.7 + r() * 0.5);
      p.ring(x, y, rad, 1, R[1], (1 - a) * 0.9);
      p.set(x - rad * 0.5, y - rad * 0.5, R[0], (1 - a) * 0.9);
    }
  }

  /* ورق/بتلات: بتلف وهي نازلة */
  function genLeaves(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 2081);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread + Math.sin(a * 5.5 + i * 2) * (o.wobble || 4);
      var y = o.cy + (o.fall ? a * o.height : -a * o.height);
      var rot = a * 9 + i;
      var u = p.unit || 1;
      var w = Math.sin(rot) > 0 ? u : 2 * u;
      var h = Math.sin(rot) > 0 ? 2 * u : u;
      for (var dy = 0; dy < h; dy += u) {
        for (var dx = 0; dx < w; dx += u) {
          p.dot(x + dx - w / 2 + u / 2, y + dy - h / 2 + u / 2, u, R[dx < u ? 1 : 2], Math.sin(Math.PI * a) * 1.15);
        }
      }
    }
  }

  /* رموز طالعة: + للشفاء، Z للنوم */
  function genGlyph(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 3907);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread + Math.sin(a * 4 + i) * 1.6;
      var y = o.cy - a * o.height;
      var fade = Math.sin(Math.PI * a);
      var sz = a < 0.5 ? 1 : 0;
      if (o.shape === 'z') {
        p.line(x - sz, y - sz, x + sz, y - sz, R[1], fade);
        p.line(x + sz, y - sz, x - sz, y + sz, R[1], fade);
        p.line(x - sz, y + sz, x + sz, y + sz, R[1], fade);
      } else if (o.shape === 'heart') {
        p.dot(x - 1, y, 1, R[1], fade); p.dot(x + 1, y, 1, R[1], fade);
        p.dot(x, y + 1, 1, R[1], fade); p.set(x, y - 1, R[0], fade);
      } else {
        p.plus(x, y, sz + 2, R[1], fade);
        p.set(x, y, R[0], fade);
        p.dot(x, y, 1.6, R[1], fade * 0.9);
      }
    }
  }

  /* درع: قبة فوق الشخصية بخطوط سداسية */
  function genShield(p, t, o, R, A) {
    var pulse = 0.8 + 0.2 * Math.sin(t * Math.PI * 4);
    var rad = (o.r || 11) * pulse;
    for (var ang = 0; ang < Math.PI * 2; ang += 0.09) {
      var x = o.cx + Math.cos(ang) * rad;
      var y = o.cy + Math.sin(ang) * rad * (o.flat || 0.95);
      if (y > o.cy + rad * 0.55) continue;
      var a = 0.55 + 0.35 * Math.sin(ang * 5 + t * 12);
      p.set(x, y, R[1], a);
      p.set(x, y + 1, R[2], a * 0.5);
    }
    p.disc(o.cx, o.cy, rad * 0.85, R[2], 0.10, true);
  }

  /* نجوم بتلف حوالين نقطة (دوار) */
  function genOrbit(p, t, o, R, A) {
    var n = o.count || 3;
    for (var i = 0; i < n; i++) {
      var ang = t * Math.PI * 2 + (i / n) * Math.PI * 2;
      var x = o.cx + Math.cos(ang) * (o.r || 8);
      var y = o.cy + Math.sin(ang) * (o.r || 8) * 0.45;
      var sz = Math.sin(ang) > 0 ? 2 : 1;
      p.star(x, y, sz + 1, R[0], 0.9);
      p.set(x, y, [255, 255, 255], 0.9);
    }
  }

  /* نقط بتنزل من نقطة وتتجمّع (سم، حمض) */
  function genDrip(p, t, o, R, A) {
    var n = Math.max(3, Math.round(o.count));
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 1493);
      var a = (t + i / n) % 1;
      var x = o.cx + (r() * 2 - 1) * o.spread;
      var y = o.cy + a * o.height;
      p.dot(x, y, a > 0.85 ? 2 : 1, R[a < 0.5 ? 1 : 2], 0.95 - a * 0.5);
    }
    if (o.pool) {
      p.disc(o.cx, o.cy + o.height, (o.pool) * (0.6 + 0.4 * Math.sin(t * 6)), R[2], 0.5, true);
    }
  }

  /* خطوط ريح أفقية */
  function genWave(p, t, o, R, A) {
    var n = o.count || 5;
    for (var i = 0; i < n; i++) {
      var r = rng(o.seed + i * 5879);
      var a = (t + i / n) % 1;
      var y = o.cy + (r() * 2 - 1) * o.spread;
      var len = (o.len || 10) * (0.5 + r() * 0.7);
      var x = o.cx - o.dist + a * o.dist * 2;
      var fade = Math.sin(Math.PI * a);
      for (var k = 0; k < len; k++) {
        p.set(x + k, y + Math.sin((k + a * 10) * 0.6) * 1.2, R[k < len * 0.4 ? 1 : 2], fade * (1 - k / len));
      }
    }
  }

  /* ============================================================
     ٦) الشخصية في المعاينة: مكانها ومقاسها
     ============================================================ */
  function charBox(N) {
    var scale = clamp(Math.round(N / 32), 1, 4);
    var w = 16 * scale, h = 16 * scale;
    var x = Math.round((N - w) / 2);
    var y = N - h;
    return { x: x, y: y, w: w, h: h, cx: N / 2, cy: y + h * 0.55, top: y, scale: scale };
  }
  function drawSpriteTint(p, key, scale, color, alpha) {
    var s = SPRITES[key];
    if (!s) return;
    var sw = 16 * scale, sh = 16 * scale;
    var ox = Math.round((p.W - sw) / 2), oy = p.H - sh;
    for (var y = 0; y < 16; y++) {
      var row = s.rows[y] || '';
      for (var x = 0; x < 16; x++) {
        if (!s.pal[row.charAt(x)]) continue;
        for (var dy = 0; dy < scale; dy++) {
          for (var dx = 0; dx < scale; dx++) {
            p.set(ox + x * scale + dx, oy + y * scale + dy, color, alpha);
          }
        }
      }
    }
  }

  /* ============================================================
     ٧) مجموعات المكتبة
     ============================================================ */
  var GROUPS = [
    { id: 'fire', n: 'نار', en: 'Fire' },
    { id: 'water', n: 'ماء', en: 'Water' },
    { id: 'zap', n: 'كهرباء', en: 'Electric' },
    { id: 'magic', n: 'سحر', en: 'Magic' },
    { id: 'boom', n: 'انفجار', en: 'Explosion' },
    { id: 'ice', n: 'جليد وطبيعة', en: 'Ice & Nature' },
    { id: 'dust', n: 'أرض وغبار', en: 'Earth & Dust' },
    { id: 'light', n: 'ضوء وبريق', en: 'Light' },
    { id: 'char', n: 'على الشخصية', en: 'On character' },
    { id: 'weapon', n: 'أسلحة وأثر', en: 'Weapons & trails' }
  ];

  /* ============================================================
     ٨) المكتبة — كل إفكت مرسوم بكود، مفيش صور محمّلة
     c = الكائن اللي فيه p (اللوحة) و t (الفريم) و k (مقاس) و inten
     ============================================================ */
  var EFFECTS = [
    /* ---------- نار ---------- */
    { id: 'campfire', n: 'نار المخيم', en: 'Campfire', g: 'fire', frames: 12, fps: 12, col: '#ff8a1f', col2: '#ffd166',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.base - 2 * c.k, r: 7 * c.k, rate: 1 }, R, A);
        genFlame(c.p, c.t, { cx: c.cx, cy: c.base - 1 * c.k, spread: 5 * c.k, height: 24 * c.k, count: 16 * c.inten, size: 3, core: 2.4 * c.k, seed: c.seed, wobble: 0.9 }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.base - 18 * c.k, spread: 6 * c.k, height: 12 * c.k, count: 6 * c.inten, size: 1, idx: 1, alpha: 0.8, seed: c.seed + 3 }, R, A);
      } },
    { id: 'fireball', n: 'كرة نار', en: 'Fireball', g: 'fire', frames: 10, fps: 14, col: '#ff6a00', col2: '#ffd166',
      draw: function (c, R, A) {
        genBurst(c.p, c.t, { cx: c.cx, cy: c.cy, count: 24 * c.inten, dist: 14 * c.k, size: 3, flash: 5 * c.k, seed: c.seed }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.cy - 2 * c.k, spread: 5 * c.k, height: 10 * c.k, count: 5, size: 1, alpha: 0.7, seed: c.seed + 5 }, R, A);
      } },
    { id: 'embers', n: 'شرر طاير', en: 'Embers', g: 'fire', frames: 12, fps: 10, col: '#ff7a18', col2: '#ffcf6b',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.base, r: 6 * c.k, rate: 0.5 }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.base - 2 * c.k, spread: 9 * c.k, height: 34 * c.k, count: 16 * c.inten, size: 1.3, idx: 0, alpha: 1, wobble: 2, seed: c.seed }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.base - 2 * c.k, spread: 7 * c.k, height: 26 * c.k, count: 5, size: 1, idx: 2, alpha: 0.6, wobble: 1.4, seed: c.seed + 11 }, R, A);
      } },
    { id: 'pillar', n: 'عمود لهب', en: 'Flame pillar', g: 'fire', frames: 10, fps: 14, col: '#ff8a1f', col2: '#ffb703',
      draw: function (c, R, A) {
        genBeam(c.p, c.t, { cx: c.cx, y0: c.base - 30 * c.k, y1: c.base, w: 5 * c.k, alpha: 0.5, ground: true }, R, A);
        genFlame(c.p, c.t, { cx: c.cx, cy: c.base, spread: 3.4 * c.k, height: 34 * c.k, count: 22 * c.inten, size: 2, core: 2 * c.k, seed: c.seed, wobble: 0.6 }, R, A);
      } },
    { id: 'firering', n: 'حلقة نار', en: 'Fire ring', g: 'fire', frames: 10, fps: 12, col: '#ff7a18', col2: '#ffd166',
      draw: function (c, R, A) {
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 2 * c.k, to: 18 * c.k, th: 2, rings: 2, gap: 0.3, alpha: 0.95, glow: true }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 10 * c.k, height: 14 * c.k, count: 8 * c.inten, size: 1, alpha: 0.8, seed: c.seed }, R, A);
      } },
    { id: 'torch', n: 'شعلة صغيرة', en: 'Torch', g: 'fire', frames: 8, fps: 12, col: '#ff9f1c', col2: '#ffe08a',
      draw: function (c, R, A) {
        genFlame(c.p, c.t, { cx: c.cx, cy: c.base - 14 * c.k, spread: 3.4 * c.k, height: 16 * c.k, count: 12 * c.inten, size: 2.6, core: 2 * c.k, seed: c.seed, wobble: 1.1 }, R, A);
        genGlow(c.p, c.t, { cx: c.cx, cy: c.base - 18 * c.k, r: 7 * c.k, rate: 1 }, R, A);
      } },

    /* ---------- ماء ---------- */
    { id: 'splash', n: 'رشّة ماء', en: 'Splash', g: 'water', frames: 10, fps: 14, col: '#3aa0ff', col2: '#a5e6ff',
      draw: function (c, R, A) {
        genSplash(c.p, c.t, { cx: c.cx, cy: c.base - 2 * c.k, count: 16 * c.inten, dist: 16 * c.k, arc: 1.2, size: 1, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.base, from: 2 * c.k, to: 12 * c.k, th: 1, rings: 2, gap: 0.25, alpha: 0.7 }, R, A);
      } },
    { id: 'ripple', n: 'موجة دايرية', en: 'Ripple', g: 'water', frames: 12, fps: 10, col: '#35c6ff', col2: '#d7f6ff',
      draw: function (c, R, A) {
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 1 * c.k, to: 20 * c.k, th: 1, rings: 3, gap: 0.3, alpha: 0.85 }, R, A);
      } },
    { id: 'bubbles', n: 'فقاقيع', en: 'Bubbles', g: 'water', frames: 12, fps: 10, col: '#4fb3ff', col2: '#cdefff',
      draw: function (c, R, A) {
        genBubble(c.p, c.t, { cx: c.cx, cy: c.base, spread: 9 * c.k, height: 30 * c.k, count: 9 * c.inten, size: 2 * c.k, seed: c.seed }, R, A);
      } },
    { id: 'jet', n: 'نافورة', en: 'Water jet', g: 'water', frames: 12, fps: 14, col: '#2f9dff', col2: '#bfeaff',
      draw: function (c, R, A) {
        genRise(c.p, c.t, { cx: c.cx, cy: c.base, spread: 2.4 * c.k, height: 32 * c.k, count: 14 * c.inten, size: 1, idx: 0, alpha: 1, wobble: 0.7, seed: c.seed }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.base, spread: 4.5 * c.k, height: 26 * c.k, count: 8, size: 1, idx: 2, alpha: 0.7, wobble: 1.6, seed: c.seed + 9 }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.base, from: 1, to: 7 * c.k, th: 1, rings: 1, alpha: 0.5 }, R, A);
      } },
    { id: 'whirlpool', n: 'دوّامة', en: 'Whirlpool', g: 'water', frames: 14, fps: 12, col: '#1f8bff', col2: '#9fdcff',
      draw: function (c, R, A) {
        genSwirl(c.p, c.t, { cx: c.cx, cy: c.cy, count: 26 * c.inten, r0: 20 * c.k, r1: 2 * c.k, inward: true, turns: 1.4, flat: 0.85, size: 1, trail: true, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 4 * c.k, to: 18 * c.k, th: 1, rings: 2, gap: 0.4, alpha: 0.5 }, R, A);
      } },
    { id: 'rain', n: 'مطر', en: 'Rain', g: 'water', frames: 10, fps: 16, col: '#5cb8ff', col2: '#dff3ff',
      draw: function (c, R, A) {
        genDrops(c.p, c.t, { cx: c.cx, cy: -2, spread: 24 * c.k, height: c.H + 6, count: 26 * c.inten, size: 1.2, streak: true, seed: c.seed }, R, A);
      } },

    /* ---------- كهرباء ---------- */
    { id: 'spark', n: 'شرارة', en: 'Spark', g: 'zap', frames: 8, fps: 16, col: '#ffe066', col2: '#8ad7ff',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 5 * c.k, rate: 2 }, R, A);
        genBolt(c.p, c.t, { x0: c.cx - 8 * c.k, y0: c.cy - 5 * c.k, x1: c.cx + 8 * c.k, y1: c.cy + 5 * c.k, jitter: 3 * c.k, w: 1, branch: 3 * c.k, strobe: true, seed: c.seed }, R, A);
      } },
    { id: 'strike', n: 'صاعقة', en: 'Lightning strike', g: 'zap', frames: 8, fps: 18, col: '#fff3a3', col2: '#7fb8ff',
      draw: function (c, R, A) {
        genBolt(c.p, c.t, { x0: c.cx + 3 * c.k, y0: 0, x1: c.cx - 2 * c.k, y1: c.base, jitter: 4 * c.k, w: 2, branch: 6 * c.k, seed: c.seed }, R, A);
        genGlow(c.p, c.t, { cx: c.cx, cy: c.base, r: 9 * c.k, rate: 2 }, R, A);
        genBurst(c.p, c.t, { cx: c.cx, cy: c.base, count: 10 * c.inten, dist: 8 * c.k, size: 1, flash: 4 * c.k, seed: c.seed + 2 }, R, A);
      } },
    { id: 'chain', n: 'برق متسلسل', en: 'Chain lightning', g: 'zap', frames: 10, fps: 14, col: '#d9f5ff', col2: '#7c9dff',
      draw: function (c, R, A) {
        for (var i = 0; i < 3; i++) {
          var y = c.cy - 10 * c.k + i * 10 * c.k;
          genBolt(c.p, c.t, { x0: c.cx - 16 * c.k, y0: y, x1: c.cx + 16 * c.k, y1: y + (i % 2 ? 3 : -3) * c.k, jitter: 3 * c.k, w: 1, branch: 4 * c.k, seed: c.seed + i * 31 }, R, A);
        }
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 8 * c.k, rate: 1.5 }, R, A);
      } },
    { id: 'orb', n: 'كرة كهربا', en: 'Electric orb', g: 'zap', frames: 12, fps: 14, col: '#a9e9ff', col2: '#ffe066',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 8 * c.k, rate: 1 }, R, A);
        c.p.disc(c.cx, c.cy, 4 * c.k, R[1], 0.9, true);
        c.p.disc(c.cx, c.cy, 2 * c.k, [255, 255, 255], 0.9, true);
        for (var i = 0; i < 5; i++) {
          var ang = (i / 5) * Math.PI * 2 + c.t * 6.28;
          genBolt(c.p, c.t, {
            x0: c.cx + Math.cos(ang) * 4 * c.k, y0: c.cy + Math.sin(ang) * 4 * c.k,
            x1: c.cx + Math.cos(ang) * 11 * c.k, y1: c.cy + Math.sin(ang) * 11 * c.k,
            jitter: 2 * c.k, w: 1, seed: c.seed + i * 17
          }, R, A);
        }
      } },
    { id: 'tesla', n: 'تفريغ كهربي', en: 'Tesla arc', g: 'zap', frames: 10, fps: 16, col: '#c8f0ff', col2: '#9d7bff',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 4 * c.k, rate: 2 }, R, A);
        for (var i = 0; i < 6; i++) {
          var ang = (i / 6) * Math.PI * 2 + c.t * 2.4;
          genBolt(c.p, c.t, {
            x0: c.cx, y0: c.cy,
            x1: c.cx + Math.cos(ang) * 15 * c.k, y1: c.cy + Math.sin(ang) * 15 * c.k,
            jitter: 3 * c.k, w: 1, branch: 3 * c.k, seed: c.seed + i * 53
          }, R, A);
        }
      } },

    /* ---------- سحر ---------- */
    { id: 'heal', n: 'شفاء', en: 'Heal', g: 'magic', frames: 12, fps: 12, col: '#4ade80', col2: '#d9ffe6',
      draw: function (c, R, A) {
        genGlyph(c.p, c.t, { cx: c.cx, cy: c.base - 4 * c.k, spread: 10 * c.k, height: 26 * c.k, count: 6 * c.inten, shape: 'plus', seed: c.seed }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.base - 2 * c.k, spread: 7 * c.k, height: 26 * c.k, count: 10, size: 1, alpha: 0.8, seed: c.seed + 4 }, R, A);
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 7 * c.k, rate: 0.8 }, R, A);
      } },
    { id: 'runes', n: 'دايرة رموز', en: 'Rune circle', g: 'magic', frames: 14, fps: 12, col: '#b07cff', col2: '#e6d7ff',
      draw: function (c, R, A) {
        var rad = 14 * c.k;
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: rad, to: rad + 1, th: 1, rings: 1, alpha: 0.5 }, R, A);
        for (var i = 0; i < 10; i++) {
          var ang = (i / 10) * Math.PI * 2 + c.t * 6.28;
          var x = c.cx + Math.cos(ang) * rad;
          var y = c.cy + Math.sin(ang) * rad * 0.55;
          c.p.plus(x, y, 1, R[1], 0.95);
          c.p.set(x, y, R[0], 1);
        }
        genSwirl(c.p, c.t, { cx: c.cx, cy: c.cy, count: 14, r0: 4 * c.k, r1: 13 * c.k, turns: 1, flat: 0.55, size: 1, alpha: 0.7, seed: c.seed }, R, A);
      } },
    { id: 'portal', n: 'بوابة', en: 'Portal', g: 'magic', frames: 14, fps: 12, col: '#8b5cf6', col2: '#22d3ee',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 12 * c.k, rate: 0.6 }, R, A);
        genSwirl(c.p, c.t, { cx: c.cx, cy: c.cy, count: 30 * c.inten, r0: 3 * c.k, r1: 15 * c.k, turns: 1.6, flat: 1, size: 1, trail: true, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 14 * c.k, to: 16 * c.k, th: 1, rings: 1, alpha: 0.8 }, R, A);
        genSwirl(c.p, c.t, { cx: c.cx, cy: c.cy, count: 12, r0: 16 * c.k, r1: 5 * c.k, inward: true, turns: 1, flat: 1, size: 1, alpha: 0.6, seed: c.seed + 7 }, A, A);
      } },
    { id: 'missile', n: 'قذيفة سحرية', en: 'Magic missile', g: 'magic', frames: 10, fps: 16, col: '#a78bfa', col2: '#67e8f9',
      draw: function (c, R, A) {
        var prog = c.t;
        var x = c.cx - 14 * c.k + prog * 28 * c.k;
        c.p.disc(x, c.cy, 3 * c.k, R[0], 0.95, true);
        c.p.disc(x, c.cy, 1.6 * c.k, [255, 255, 255], 1);
        for (var i = 1; i <= 8; i++) {
          c.p.dot(x - i * 1.6 * c.k, c.cy + Math.sin(i + prog * 8) * 1.2, i < 4 ? 2 : 1, R[clamp(1 + Math.floor(i / 3), 0, 5)], (1 - i / 9) * 0.9);
        }
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 12 * c.k, spreadY: 8 * c.k, count: 5, rate: 1.4, seed: c.seed }, R, A);
      } },
    { id: 'arcane', n: 'انفجار سحري', en: 'Arcane burst', g: 'magic', frames: 12, fps: 14, col: '#c084fc', col2: '#f0abfc',
      draw: function (c, R, A) {
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 2 * c.k, to: 17 * c.k, th: 2, rings: 2, gap: 0.28, glow: true }, R, A);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 15 * c.k, spreadY: 15 * c.k, count: 9 * c.inten, rate: 1.2, seed: c.seed }, R, A);
        for (var i = 0; i < 6; i++) {
          var ang = (i / 6) * Math.PI * 2 + 0.3;
          var rad = 4 * c.k + c.t * 13 * c.k;
          c.p.star(c.cx + Math.cos(ang) * rad, c.cy + Math.sin(ang) * rad, 2, R[0], (1 - c.t) * 0.9);
        }
      } },
    { id: 'aura', n: 'هالة قوة', en: 'Power aura', g: 'magic', frames: 12, fps: 12, col: '#f59e0b', col2: '#fde68a',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, r: 12 * c.k, rate: 0.7 }, R, A);
        genAura(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, r: 10 * c.k, height: 16 * c.k, count: 14 * c.inten, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.ch.cx, cy: c.base, from: 4 * c.k, to: 12 * c.k, th: 1, rings: 1, alpha: 0.45 }, R, A);
      } },

    /* ---------- انفجار ---------- */
    { id: 'blast', n: 'انفجار', en: 'Blast', g: 'boom', frames: 10, fps: 16, col: '#ff5c00', col2: '#ffd166',
      draw: function (c, R, A) {
        genBurst(c.p, c.t, { cx: c.cx, cy: c.cy, count: 34 * c.inten, dist: 18 * c.k, size: 3, flash: 9 * c.k, gravity: 0.25, seed: c.seed }, R, A);
        genShards(c.p, c.t, { cx: c.cx, cy: c.cy, count: 7 * c.inten, dist: 13 * c.k, size: 3, gravity: 0.9, seed: c.seed + 2 }, A, A);
        genSmoke(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 6 * c.k, height: 10 * c.k, count: 7, size: 2.4 * c.k, grow: 4 * c.k, alpha: 0.85, seed: c.seed + 6 }, A, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 4 * c.k, to: 19 * c.k, th: 1, rings: 1, alpha: 0.6 }, R, A);
      } },
    { id: 'shockwave', n: 'موجة صدمة', en: 'Shockwave', g: 'boom', frames: 10, fps: 14, col: '#ffffff', col2: '#9fd8ff',
      draw: function (c, R, A) {
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 2 * c.k, to: 22 * c.k, th: 2, rings: 2, gap: 0.22, alpha: 0.95, glow: true }, R, A);
      } },
    { id: 'debris', n: 'حجارة متطايرة', en: 'Debris', g: 'boom', frames: 12, fps: 14, col: '#a16207', col2: '#e7c98f',
      draw: function (c, R, A) {
        genShards(c.p, c.t, { cx: c.cx, cy: c.cy, count: 14 * c.inten, dist: 16 * c.k, size: 4, gravity: 1, seed: c.seed }, R, A);
        genSmoke(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 5 * c.k, height: 8 * c.k, count: 6, size: 2.4 * c.k, grow: 3 * c.k, alpha: 0.8, seed: c.seed + 8 }, A, A);
      } },
    { id: 'smokepuff', n: 'سحابة دخان', en: 'Smoke puff', g: 'boom', frames: 14, fps: 10, col: '#94a3b8', col2: '#e2e8f0',
      draw: function (c, R, A) {
        genSmoke(c.p, c.t, { cx: c.cx, cy: c.cy + 6 * c.k, spread: 5 * c.k, height: 22 * c.k, count: 14 * c.inten, size: 3.2 * c.k, grow: 5 * c.k, alpha: 1, seed: c.seed }, R, A);
      } },
    { id: 'flare', n: 'وميض', en: 'Flash flare', g: 'boom', frames: 8, fps: 18, col: '#fffbeb', col2: '#fbbf24',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 13 * c.k, rate: 1 }, R, A);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 12 * c.k, spreadY: 12 * c.k, count: 8, rate: 1.6, seed: c.seed }, R, A);
        genBurst(c.p, c.t, { cx: c.cx, cy: c.cy, count: 12, dist: 12 * c.k, size: 2, flash: 6 * c.k, seed: c.seed + 3 }, R, A);
      } },

    /* ---------- جليد وطبيعة ---------- */
    { id: 'frost', n: 'تجمّد', en: 'Frost', g: 'ice', frames: 12, fps: 12, col: '#7dd3fc', col2: '#e0f2fe',
      draw: function (c, R, A) {
        genCrack(c.p, c.t, { cx: c.cx, cy: c.cy, branches: 6, len: 15 * c.k, seed: c.seed }, R, A);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 12 * c.k, spreadY: 12 * c.k, count: 6, rate: 0.9, seed: c.seed + 2 }, R, A);
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 8 * c.k, rate: 0.6 }, R, A);
      } },
    { id: 'snow', n: 'تلج نازل', en: 'Snow', g: 'ice', frames: 12, fps: 10, col: '#ffffff', col2: '#bae6fd',
      draw: function (c, R, A) {
        genLeaves(c.p, c.t, { cx: c.cx, cy: -4, spread: 22 * c.k, height: c.H + 4, count: 18 * c.inten, fall: true, wobble: 3 * c.k, seed: c.seed }, R, A);
      } },
    { id: 'icicles', n: 'تلاتج ساقطة', en: 'Icicle fall', g: 'ice', frames: 10, fps: 14, col: '#bae6fd', col2: '#ffffff',
      draw: function (c, R, A) {
        genDrops(c.p, c.t, { cx: c.cx, cy: -4, spread: 14 * c.k, height: c.H + 6, count: 12 * c.inten, size: 2, streak: true, seed: c.seed }, R, A);
        genGlow(c.p, c.t, { cx: c.cx, cy: c.base, r: 6 * c.k, rate: 1 }, R, A);
      } },
    { id: 'wind', n: 'هبّة ريح', en: 'Wind gust', g: 'ice', frames: 10, fps: 14, col: '#a5f3fc', col2: '#e0fbff',
      draw: function (c, R, A) {
        genWave(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 14 * c.k, len: 12 * c.k, dist: 18 * c.k, count: 6 * c.inten, seed: c.seed }, R, A);
        genWave(c.p, c.t, { cx: c.cx, cy: c.cy + 6 * c.k, spread: 10 * c.k, len: 8 * c.k, dist: 18 * c.k, count: 4, seed: c.seed + 5 }, R, A);
      } },
    { id: 'leaves', n: 'ورق طاير', en: 'Leaves', g: 'ice', frames: 12, fps: 10, col: '#65a30d', col2: '#bef264',
      draw: function (c, R, A) {
        genLeaves(c.p, c.t, { cx: c.cx, cy: c.cy - 18 * c.k, spread: 16 * c.k, height: 36 * c.k, count: 14 * c.inten, fall: true, wobble: 5 * c.k, seed: c.seed }, R, A);
      } },
    { id: 'vines', n: 'نمو نبات', en: 'Vines grow', g: 'ice', frames: 12, fps: 10, col: '#22c55e', col2: '#bbf7d0',
      draw: function (c, R, A) {
        for (var i = 0; i < 6; i++) {
          var ang = -Math.PI / 2 + (i - 2.5) * 0.52;
          var len = 18 * c.k * clamp(c.t * 1.3 - i * 0.05, 0, 1);
          var x = c.cx, y = c.base;
          for (var s = 0; s < len; s += 1) {
            x += Math.cos(ang) * 1 + Math.sin(s * 0.5 + i) * 0.35;
            y += Math.sin(ang) * 1;
            c.p.dot(x, y, 1, R[2], 0.95);
            if (s % 5 === 0) { c.p.dot(x - 1.2, y, 1.2, R[1], 0.95); c.p.dot(x + 1.2, y, 1.2, R[1], 0.95); }
          }
        }
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.base - 8 * c.k, spread: 10 * c.k, spreadY: 10 * c.k, count: 4, rate: 0.8, seed: c.seed }, R, A);
      } },
    { id: 'petals', n: 'بتلات', en: 'Petals', g: 'ice', frames: 12, fps: 10, col: '#f472b6', col2: '#fbcfe8',
      draw: function (c, R, A) {
        genLeaves(c.p, c.t, { cx: c.cx, cy: -2, spread: 20 * c.k, height: c.H + 4, count: 16 * c.inten, fall: true, wobble: 6 * c.k, seed: c.seed }, R, A);
      } },

    /* ---------- أرض وغبار ---------- */
    { id: 'dustkick', n: 'غبار خطوة', en: 'Dust kick', g: 'dust', frames: 10, fps: 12, col: '#b08968', col2: '#ede0d4',
      draw: function (c, R, A) {
        genSmoke(c.p, c.t, { cx: c.ch.cx, cy: c.base - 1 * c.k, spread: 6 * c.k, height: 8 * c.k, count: 7 * c.inten, size: 2 * c.k, grow: 3 * c.k, alpha: 0.7, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.ch.cx, cy: c.base, from: 2 * c.k, to: 10 * c.k, th: 1, rings: 1, alpha: 0.4 }, R, A);
      } },
    { id: 'rockshatter', n: 'صخر بيتكسر', en: 'Rock shatter', g: 'dust', frames: 12, fps: 14, col: '#8d6e63', col2: '#d7ccc8',
      draw: function (c, R, A) {
        genShards(c.p, c.t, { cx: c.cx, cy: c.base - 6 * c.k, count: 10 * c.inten, dist: 13 * c.k, size: 3, gravity: 1.2, seed: c.seed }, R, A);
        genCrack(c.p, c.t, { cx: c.cx, cy: c.base - 6 * c.k, branches: 4, len: 10 * c.k, seed: c.seed + 4 }, R, A);
        genSmoke(c.p, c.t, { cx: c.cx, cy: c.base, spread: 5 * c.k, height: 6 * c.k, count: 4, size: 2 * c.k, grow: 2 * c.k, alpha: 0.5, seed: c.seed + 9 }, A, A);
      } },
    { id: 'sandswirl', n: 'دوّامة رمل', en: 'Sand swirl', g: 'dust', frames: 12, fps: 12, col: '#d4a373', col2: '#faedcd',
      draw: function (c, R, A) {
        genSwirl(c.p, c.t, { cx: c.cx, cy: c.base - 10 * c.k, count: 22 * c.inten, r0: 3 * c.k, r1: 13 * c.k, turns: 1.8, flat: 0.7, size: 1, seed: c.seed }, R, A);
        genRise(c.p, c.t, { cx: c.cx, cy: c.base, spread: 8 * c.k, height: 20 * c.k, count: 8, size: 1, alpha: 0.6, seed: c.seed + 3 }, R, A);
      } },
    { id: 'quake', n: 'زلزال', en: 'Quake', g: 'dust', frames: 10, fps: 14, col: '#a16207', col2: '#fde68a',
      draw: function (c, R, A) {
        var sh = Math.sin(c.t * 40) * 1.4;
        genCrack(c.p, c.t, { cx: c.cx + sh, cy: c.base - 2 * c.k, branches: 6, len: 20 * c.k, seed: c.seed }, R, A);
        genSmoke(c.p, c.t, { cx: c.cx, cy: c.base, spread: 14 * c.k, height: 5 * c.k, count: 6, size: 2 * c.k, grow: 2 * c.k, alpha: 0.5, seed: c.seed + 6 }, A, A);
      } },
    { id: 'stomp', n: 'دبّة أرض', en: 'Ground stomp', g: 'dust', frames: 10, fps: 14, col: '#c08457', col2: '#f3e3cf',
      draw: function (c, R, A) {
        genRing(c.p, c.t, { cx: c.ch.cx, cy: c.base, from: 3 * c.k, to: 20 * c.k, th: 2, rings: 2, gap: 0.25, alpha: 0.85 }, R, A);
        genSmoke(c.p, c.t, { cx: c.ch.cx, cy: c.base, spread: 8 * c.k, height: 7 * c.k, count: 6, size: 2 * c.k, grow: 3 * c.k, alpha: 0.6, seed: c.seed }, R, A);
      } },

    /* ---------- ضوء وبريق ---------- */
    { id: 'sparkle', n: 'لمعة', en: 'Sparkle', g: 'light', frames: 10, fps: 12, col: '#fef08a', col2: '#ffffff',
      draw: function (c, R, A) {
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 15 * c.k, spreadY: 15 * c.k, count: 9 * c.inten, rate: 1, seed: c.seed }, R, A);
      } },
    { id: 'starburst', n: 'نجمة ساطعة', en: 'Star burst', g: 'light', frames: 10, fps: 12, col: '#fff7ae', col2: '#fde047',
      draw: function (c, R, A) {
        var pulse = 0.7 + 0.3 * Math.sin(c.t * 6.28);
        c.p.star(c.cx, c.cy, 9 * pulse, R[0], 0.9);
        c.p.star(c.cx, c.cy, 5 * pulse, [255, 255, 255], 0.95);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 14 * c.k, spreadY: 14 * c.k, count: 5, rate: 1.3, seed: c.seed }, R, A);
      } },
    { id: 'beam', n: 'عمود نور', en: 'Light beam', g: 'light', frames: 10, fps: 12, col: '#fef9c3', col2: '#fde68a',
      draw: function (c, R, A) {
        genBeam(c.p, c.t, { cx: c.cx, y0: 0, y1: c.base, w: 4 * c.k, alpha: 0.9, ground: true }, R, A);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.base - 10 * c.k, spread: 6 * c.k, spreadY: 16 * c.k, count: 6, rate: 1.1, seed: c.seed }, R, A);
      } },
    { id: 'glow', n: 'وهج', en: 'Glow', g: 'light', frames: 10, fps: 10, col: '#67e8f9', col2: '#cffafe',
      draw: function (c, R, A) {
        genGlow(c.p, c.t, { cx: c.cx, cy: c.cy, r: 15 * c.k, rate: 1 }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 8 * c.k, to: 14 * c.k, th: 1, rings: 1, alpha: 0.35 }, R, A);
      } },
    { id: 'sidelight', n: 'شعاع جانبي', en: 'Side flare', g: 'light', frames: 10, fps: 12, col: '#ffe4a3', col2: '#fffbe6',
      draw: function (c, R, A) {
        var w = 2 * c.k;
        for (var x = 0; x < c.W; x++) {
          var k = Math.abs(x - c.cx) / (c.W / 2);
          var fade = (1 - k) * (0.75 + 0.25 * Math.sin(c.t * 6.28));
          c.p.set(x, c.cy, R[0], fade);
          if (k < 0.75) { c.p.set(x, c.cy - 1, R[1], fade * 0.5); c.p.set(x, c.cy + 1, R[1], fade * 0.5); }
        }
        c.p.disc(c.cx, c.cy, 4 * c.k, [255, 255, 255], 0.95, true);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 16 * c.k, spreadY: 3 * c.k, count: 5, rate: 1.4, seed: c.seed }, R, A);
      } },
    { id: 'twinkle', n: 'لمعات متفرقة', en: 'Twinkles', g: 'light', frames: 12, fps: 10, col: '#f0abfc', col2: '#ffffff',
      draw: function (c, R, A) {
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 20 * c.k, spreadY: 18 * c.k, count: 14 * c.inten, rate: 0.8, seed: c.seed }, R, A);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 16 * c.k, spreadY: 14 * c.k, count: 8, rate: 1.5, seed: c.seed + 12 }, A, A);
      } },

    /* ---------- على الشخصية ---------- */
    { id: 'hitflash', n: 'ضربة على الشخصية', en: 'Hit flash', g: 'char', frames: 6, fps: 16, col: '#ffffff', col2: '#ff5252',
      draw: function (c, R, A) {
        var on = (Math.floor(c.t * 6) % 2) === 0;
        if (on) drawSpriteTint(c.p, c.sprite, c.ch.scale, [255, 255, 255], 0.9);
        genBurst(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, count: 10 * c.inten, dist: 9 * c.k, size: 2, flash: 3 * c.k, seed: c.seed }, R, A);
      } },
    { id: 'levelup', n: 'طلوع مستوى', en: 'Level up', g: 'char', frames: 14, fps: 12, col: '#fbbf24', col2: '#fff7d6',
      draw: function (c, R, A) {
        genAura(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, r: 11 * c.k, height: 20 * c.k, count: 16 * c.inten, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.ch.cx, cy: c.base, from: 3 * c.k, to: 16 * c.k, th: 2, rings: 2, gap: 0.3, alpha: 0.8, glow: true }, R, A);
        genRise(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, spread: 10 * c.k, height: 22 * c.k, count: 8, size: 1, idx: 0, alpha: 0.9, seed: c.seed + 3 }, R, A);
      } },
    { id: 'shieldfx', n: 'درع', en: 'Shield', g: 'char', frames: 12, fps: 12, col: '#38bdf8', col2: '#e0f2fe',
      draw: function (c, R, A) {
        genShield(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, r: 13 * c.k, flat: 1 }, R, A);
      } },
    { id: 'poison', n: 'سم', en: 'Poison', g: 'char', frames: 12, fps: 10, col: '#84cc16', col2: '#d9f99d',
      draw: function (c, R, A) {
        genDrip(c.p, c.t, { cx: c.ch.cx, cy: c.ch.top + 6 * c.k, spread: 5 * c.k, height: 18 * c.k, count: 6 * c.inten, pool: 3 * c.k, seed: c.seed }, R, A);
        genSmoke(c.p, c.t, { cx: c.ch.cx, cy: c.ch.cy, spread: 4 * c.k, height: 8 * c.k, count: 3, size: 2 * c.k, grow: 2 * c.k, alpha: 0.35, seed: c.seed + 7 }, A, A);
      } },
    { id: 'speed', n: 'سرعة', en: 'Speed dash', g: 'char', frames: 10, fps: 16, col: '#a5f3fc', col2: '#ffffff',
      draw: function (c, R, A) {
        for (var i = 3; i >= 1; i--) {
          var off = i * 5 * c.k;
          var p2 = new Painter(c.W, c.H, c.seed + i);
          drawSpriteTint(p2, c.sprite, c.ch.scale, R[1], 1);
          var al = 0.22 / i;
          for (var y = 0; y < c.H; y++) {
            for (var x = 0; x < c.W; x++) {
              if (p2.buf[(y * c.W + x) * 4 + 3] > 4) c.p.set(x + off, y, R[1], al);
            }
          }
        }
        for (var j = 0; j < 8; j++) {
          var yy = c.ch.top + 2 * c.k + j * 3.4 * c.k;
          var len = (5 + (j % 3) * 4) * c.k;
          c.p.line(c.ch.cx + 9 * c.k, yy, c.ch.cx + 9 * c.k + len, yy, R[1], 0.6 - j * 0.05);
        }
      } },
    { id: 'stun', n: 'دوار', en: 'Stun stars', g: 'char', frames: 12, fps: 14, col: '#fde047', col2: '#fef9c3',
      draw: function (c, R, A) {
        genOrbit(c.p, c.t, { cx: c.ch.cx, cy: c.ch.top - 1 * c.k, r: 8 * c.k, count: 3 }, R, A);
      } },

    /* ---------- أسلحة وأثر ---------- */
    { id: 'slash', n: 'ضربة سيف', en: 'Sword slash', g: 'weapon', frames: 8, fps: 18, col: '#e2e8f0', col2: '#a5b4fc',
      draw: function (c, R, A) {
        genSlash(c.p, c.t, { cx: c.cx, cy: c.cy, r: 14 * c.k, a0: -1.1, a1: 1.1, th: 2, speed: 1.5, flat: 1 }, R, A);
      } },
    { id: 'heavy', n: 'ضربة تقيلة', en: 'Heavy slash', g: 'weapon', frames: 10, fps: 16, col: '#fca5a5', col2: '#fee2e2',
      draw: function (c, R, A) {
        genSlash(c.p, c.t, { cx: c.cx, cy: c.cy, r: 16 * c.k, a0: -1.7, a1: 1.5, th: 3, speed: 1.2, flat: 1 }, R, A);
        genBurst(c.p, c.t, { cx: c.cx + 10 * c.k, cy: c.cy + 6 * c.k, count: 8, dist: 7 * c.k, size: 1, flash: 2 * c.k, seed: c.seed }, R, A);
      } },
    { id: 'arrow', n: 'سهم طاير', en: 'Arrow trail', g: 'weapon', frames: 8, fps: 18, col: '#fde68a', col2: '#fef3c7',
      draw: function (c, R, A) {
        var x = c.cx - 18 * c.k + c.t * 36 * c.k;
        c.p.line(x - 6 * c.k, c.cy, x, c.cy, R[0], 0.95, 1);
        c.p.set(x, c.cy, [255, 255, 255], 1);
        for (var i = 1; i <= 10; i++) {
          c.p.set(x - 6 * c.k - i * 1.4 * c.k, c.cy + Math.sin(i * 0.8) * 0.8, R[2], (1 - i / 11) * 0.55);
        }
      } },
    { id: 'impact', n: 'ارتطام', en: 'Impact', g: 'weapon', frames: 8, fps: 18, col: '#ffffff', col2: '#fbbf24',
      draw: function (c, R, A) {
        genBurst(c.p, c.t, { cx: c.cx, cy: c.cy, count: 14 * c.inten, dist: 10 * c.k, size: 2, flash: 4 * c.k, seed: c.seed }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 2 * c.k, to: 12 * c.k, th: 1, rings: 1, alpha: 0.7 }, R, A);
      } },
    { id: 'spin', n: 'دوران سلاح', en: 'Spin slash', g: 'weapon', frames: 10, fps: 16, col: '#c7d2fe', col2: '#eef2ff',
      draw: function (c, R, A) {
        genSlash(c.p, c.t, { cx: c.cx, cy: c.cy, r: 13 * c.k, a0: -Math.PI, a1: Math.PI, th: 2, speed: 1.2, flat: 1 }, R, A);
        genRing(c.p, c.t, { cx: c.cx, cy: c.cy, from: 12 * c.k, to: 15 * c.k, th: 1, rings: 1, alpha: 0.35 }, R, A);
      } },
    { id: 'sweep', n: 'مسحة عريضة', en: 'Wide sweep', g: 'weapon', frames: 10, fps: 14, col: '#fbcfe8', col2: '#ffffff',
      draw: function (c, R, A) {
        genSlash(c.p, c.t, { cx: c.cx, cy: c.cy + 4 * c.k, r: 15 * c.k, a0: -2.6, a1: -0.5, th: 3, speed: 1.3, flat: 0.65 }, R, A);
        genSparkle(c.p, c.t, { cx: c.cx, cy: c.cy, spread: 14 * c.k, spreadY: 8 * c.k, count: 4, rate: 1.2, seed: c.seed }, R, A);
      } }
  ];

  /* ============================================================
     ٩) الرسم: فريم واحد من الإفكت على كانفس
     ============================================================ */
  function renderFrame(eff, cfg, frame, canvas, scale) {
    var N = cfg.size;
    var p = new Painter(N, N, (hashStr(eff.id) ^ (frame * 2654435761)) >>> 0);
    var R = makeRamp(cfg.col), A = makeRamp(cfg.col2);
    var ch = charBox(N);
    var sprite = cfg.sprite || 'none';
    p.unit = N / 48;
    var c = {
      p: p, t: frame / Math.max(1, cfg.frames), k: N / 42, inten: cfg.inten,
      cx: N / 2, cy: sprite !== 'none' ? ch.cy : N / 2, base: N - 2,
      ch: ch, seed: hashStr(eff.id), sprite: sprite, W: N, H: N
    };
    if (sprite !== 'none') drawSprite(p, sprite, ch.scale);
    eff.draw(c, R, A);
    paintTo(canvas, p, scale || 1);
  }

  var _off = null;
  function paintTo(canvas, p, scale) {
    var N = p.W;
    canvas.width = N * scale;
    canvas.height = N * scale;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (!_off) _off = document.createElement('canvas');
    if (_off.width !== N || _off.height !== N) { _off.width = N; _off.height = N; }
    var octx = _off.getContext('2d');
    var img = octx.createImageData(N, N);
    img.data.set(p.buf);
    octx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(_off, 0, 0, N, N, 0, 0, canvas.width, canvas.height);
  }

  /* ============================================================
     ١٠) ZIP بسيط (تخزين من غير ضغط) — من غير أي مكتبة
     ============================================================ */
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder();
    var now = new Date();
    var dtime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
    var ddate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
    var parts = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nb = enc.encode(f.name);
      var crc = crc32(f.data);
      var localOffset = offset;
      var head = new Uint8Array(30 + nb.length);
      var dv = new DataView(head.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, dtime, true);
      dv.setUint16(12, ddate, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, f.data.length, true);
      dv.setUint32(22, f.data.length, true);
      dv.setUint16(26, nb.length, true);
      dv.setUint16(28, 0, true);
      head.set(nb, 30);
      parts.push(head, f.data);
      offset += head.length + f.data.length;

      var cen = new Uint8Array(46 + nb.length);
      var cv = new DataView(cen.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dtime, true);
      cv.setUint16(14, ddate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, f.data.length, true);
      cv.setUint32(24, f.data.length, true);
      cv.setUint16(28, nb.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, localOffset, true);
      cen.set(nb, 46);
      central.push(cen);
    });
    var cdSize = 0;
    central.forEach(function (x) { cdSize += x.length; });
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    var all = parts.concat(central, [eocd]);
    var total = 0;
    all.forEach(function (x) { total += x.length; });
    var out = new Uint8Array(total), pos = 0;
    all.forEach(function (x) { out.set(x, pos); pos += x.length; });
    return new Blob([out], { type: 'application/zip' });
  }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ============================================================
     ١١) التصدير: فريمات PNG في ZIP + سبريت شيت
     ============================================================ */
  function canvasPNG(canvas) {
    return new Promise(function (res) {
      if (canvas.toBlob) canvas.toBlob(function (b) { res(b); }, 'image/png');
      else {
        var d = canvas.toDataURL('image/png').split(',')[1];
        var bin = atob(d), u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        res(new Blob([u8], { type: 'image/png' }));
      }
    });
  }

  function exportFrames(eff, cfg, scale, onProgress, done) {
    var tmp = document.createElement('canvas');
    var files = [];
    var i = 0;
    function next() {
      if (i >= cfg.frames) {
        var meta = {
          effect: eff.id, name: eff.en, frames: cfg.frames, fps: cfg.fps,
          frameWidth: cfg.size * scale, frameHeight: cfg.size * scale,
          pixelSize: cfg.size, scale: scale, colors: [cfg.col, cfg.col2],
          transparent: true, made: 'VoltHub PixelFX'
        };
        files.push({ name: 'frames.json', data: new TextEncoder().encode(JSON.stringify(meta, null, 2)) });
        files.push({
          name: 'README.txt', data: new TextEncoder().encode(
            'VoltHub PixelFX - ' + eff.en + ' (' + eff.n + ')\n' +
            'frames: ' + cfg.frames + ' at ' + cfg.fps + ' fps, ' + (cfg.size * scale) + 'x' + (cfg.size * scale) + ' px each\n' +
            'background: transparent\n' +
            'sheet.png: كل الفريمات في صورة واحدة (صف واحد) · frames.json فيه المقاس والسرعة\n\n' +
            'Effect generated by VoltHub PixelFX - original VoltHub effect.\n' +
            'Design by A. Essam - https://amressam.is-a.dev/\n'
          )
        });
        /* السبريت شيت كمان جوه الـZIP */
        var SN = cfg.size * scale;
        var sheet = document.createElement('canvas');
        sheet.width = SN * cfg.frames;
        sheet.height = SN;
        var sctx = sheet.getContext('2d');
        sctx.imageSmoothingEnabled = false;
        var one = document.createElement('canvas');
        for (var k = 0; k < cfg.frames; k++) {
          renderFrame(eff, cfg, k, one, scale);
          sctx.drawImage(one, 0, 0, one.width, one.height, k * SN, 0, SN, SN);
        }
        canvasPNG(sheet).then(function (b) { return b.arrayBuffer(); }).then(function (ab) {
          files.push({ name: 'sheet.png', data: new Uint8Array(ab) });
          done(zipStore(files));
        });
        return;
      }
      renderFrame(eff, cfg, i, tmp, scale);
      canvasPNG(tmp).then(function (blob) {
        return blob.arrayBuffer();
      }).then(function (ab) {
        files.push({ name: 'frame_' + pad2(i) + '.png', data: new Uint8Array(ab) });
        i++;
        if (onProgress) onProgress(i / cfg.frames);
        setTimeout(next, 0);
      });
    }
    next();
  }

  function exportSheet(eff, cfg, scale, cols, done) {
    var N = cfg.size * scale;
    var total = cfg.frames;
    cols = clamp(cols || total, 1, total);
    var rows = Math.ceil(total / cols);
    var sheet = document.createElement('canvas');
    sheet.width = N * cols;
    sheet.height = N * rows;
    var sctx = sheet.getContext('2d');
    sctx.imageSmoothingEnabled = false;
    var one = document.createElement('canvas');
    for (var i = 0; i < total; i++) {
      renderFrame(eff, cfg, i, one, scale);
      var cx = (i % cols) * N, cy = Math.floor(i / cols) * N;
      sctx.drawImage(one, 0, 0, one.width, one.height, cx, cy, N, N);
    }
    canvasPNG(sheet).then(done);
  }

  /* ============================================================
     ١٢) الواجهة
     ============================================================ */
  var LS_KEY = 'volthub.pixelfx.v1';

  function byId(id) {
    for (var i = 0; i < EFFECTS.length; i++) if (EFFECTS[i].id === id) return EFFECTS[i];
    return null;
  }
  function groupName(id) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) return GROUPS[i].n;
    return '';
  }
  function defaultsFor(eff) {
    return {
      size: 48, fps: eff.fps, inten: 1, frames: eff.frames,
      col: eff.col, col2: eff.col2, sheetCols: 0
    };
  }
  function readLS() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeLS(o) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(o)); } catch (e) {}
  }

  function mount(root) {
    var saved = readLS();
    var startId = null;
    try {
      var qp = new URLSearchParams(location.search);
      if (qp.get('pfx') && byId(qp.get('pfx'))) startId = qp.get('pfx');
    } catch (e) {}

    var st = {
      eff: startId || (saved.eff && byId(saved.eff) ? saved.eff : 'campfire'),
      group: saved.group || 'all',
      q: '',
      playing: true,
      frame: 0,
      char: saved.char !== false,
      bg: saved.bg === 'dark' ? 'dark' : 'checker',
      sprite: saved.sprite || 'knight',
      scale: saved.scale || 2,
      cols: saved.cols || 0,
      cfgMap: saved.cfgMap && typeof saved.cfgMap === 'object' ? saved.cfgMap : {}
    };

    function cfgOf(eff) {
      var base = defaultsFor(eff);
      var mine = st.cfgMap[eff.id] || {};
      var out = {};
      for (var k in base) out[k] = (mine[k] === undefined || mine[k] === null) ? base[k] : mine[k];
      out.frames = clamp(Math.round(out.frames), 4, 32);
      out.fps = clamp(Math.round(out.fps), 4, 30);
      out.size = out.size === 32 || out.size === 64 ? out.size : 48;
      out.inten = clamp(out.inten, 0.4, 2);
      out.sprite = st.char ? st.sprite : 'none';
      return out;
    }
    function setCfg(eff, patch) {
      var cur = cfgOf(eff);
      for (var k in patch) cur[k] = patch[k];
      st.cfgMap[eff.id] = cur;
      save();
    }
    function save() {
      writeLS({
        eff: st.eff, group: st.group, char: st.char, bg: st.bg, sprite: st.sprite,
        scale: st.scale, cols: st.cols, cfgMap: st.cfgMap
      });
    }

    var eff = byId(st.eff);
    var cfg = cfgOf(eff);

    /* ---------- الهيكل ---------- */
    root.appendChild(el(
      '<div class="pfx">' +
        '<div class="pfx-hero">' +
          '<div class="pfx-stage" data-stage>' +
            '<canvas class="pfx-canvas" data-hero width="48" height="48" aria-label="معاينة الإفكت"></canvas>' +
            '<span class="pfx-tag" data-tag></span>' +
          '</div>' +
          '<div class="pfx-info">' +
            '<div class="pfx-title"><b data-nm>—</b><span data-en></span></div>' +
            '<div class="pfx-bar">' +
              '<button type="button" class="pfx-play" data-play aria-label="تشغيل أو وقف">⏸</button>' +
              '<input type="range" class="pfx-scrub" data-scrub min="0" max="11" step="1" value="0" aria-label="اختيار الفريم">' +
              '<span class="pfx-fr" data-fr>1 / 12</span>' +
            '</div>' +
            '<div class="pfx-chips">' +
              '<button type="button" class="pfx-chip on" data-char>شخصية</button>' +
              '<button type="button" class="pfx-chip" data-bg>خلفية داكنة</button>' +
              '<span class="pfx-hint" data-gname></span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="pfx-find">' +
          '<input type="search" class="pfx-search" data-q placeholder="دوّر في المكتبة… نار، ماء، سحر، سلاح" aria-label="بحث في الإفكتات">' +
          '<div class="pfx-groups" data-groups></div>' +
        '</div>' +

        '<div class="pfx-grid" data-grid></div>' +

        '<div class="tl-card">' +
          '<div class="tl-h"><span>إعدادات الإفكت</span><b data-count></b></div>' +
          '<div class="pfx-row2">' +
            '<div class="tl-crow"><input type="color" class="tl-sw" data-col="col" aria-label="اللون الأساسي">' +
              '<span class="tl-lbl">اللون</span>' +
              '<input type="text" class="tl-hex" data-hex="col" dir="ltr" maxlength="7" aria-label="كود اللون الأساسي">' +
            '</div>' +
            '<div class="tl-crow"><input type="color" class="tl-sw" data-col="col2" aria-label="اللون التاني">' +
              '<span class="tl-lbl">التاني</span>' +
              '<input type="text" class="tl-hex" data-hex="col2" dir="ltr" maxlength="7" aria-label="كود اللون التاني">' +
            '</div>' +
          '</div>' +
          '<div class="tl-row" style="margin-top:10px"><span class="tl-lbl">مقاس الشبكة</span>' +
            '<span class="tl-val" data-size>48</span>' +
            '<div class="tl-chips" style="margin-inline-start:auto">' +
              '<button type="button" class="chip" data-sz="32">32</button>' +
              '<button type="button" class="chip on" data-sz="48">48</button>' +
              '<button type="button" class="chip" data-sz="64">64</button>' +
            '</div>' +
          '</div>' +
          '<div class="tl-row" style="margin-top:10px"><span class="tl-lbl">السرعة</span><span class="tl-val" data-fps>12 fps</span></div>' +
          '<input type="range" class="tl-range" data-range="fps" min="4" max="30" step="1" value="12" aria-label="سرعة الإفكت">' +
          '<div class="tl-row"><span class="tl-lbl">عدد الفريمات</span><span class="tl-val" data-frames>12</span></div>' +
          '<input type="range" class="tl-range" data-range="frames" min="4" max="32" step="1" value="12" aria-label="عدد الفريمات">' +
          '<div class="tl-row"><span class="tl-lbl">الشدة</span><span class="tl-val" data-inten>×1</span></div>' +
          '<input type="range" class="tl-range" data-range="inten" min="40" max="200" step="10" value="100" aria-label="شدة الإفكت">' +
          '<div class="tl-row" style="margin-top:10px"><span class="tl-lbl">الشخصية</span>' +
            '<select class="pfx-select" data-sprite aria-label="الشخصية">' +
              '<option value="knight">فارس</option>' +
              '<option value="mage">ساحر</option>' +
              '<option value="slime">سلايم</option>' +
            '</select>' +
            '<button type="button" class="tl-btn-copy" data-reset style="margin-inline-start:auto">رجّع الافتراضي</button>' +
          '</div>' +
        '</div>' +

        '<div class="tl-card">' +
          '<div class="tl-h"><span>التصدير</span><b>PNG بخلفية شفافة</b></div>' +
          '<div class="tl-row"><span class="tl-lbl">الدقة</span>' +
            '<div class="tl-chips" style="margin-inline-start:auto" data-scales>' +
              '<button type="button" class="chip" data-sc="1">×1</button>' +
              '<button type="button" class="chip on" data-sc="2">×2</button>' +
              '<button type="button" class="chip" data-sc="4">×4</button>' +
            '</div>' +
          '</div>' +
          '<div class="tl-row" style="margin-top:9px"><span class="tl-lbl">أعمدة الشيت</span>' +
            '<select class="pfx-select" data-cols style="margin-inline-start:auto">' +
              '<option value="0">صف واحد (كلهم)</option>' +
              '<option value="4">٤ أعمدة</option>' +
              '<option value="8">٨ أعمدة</option>' +
              '<option value="6">٦ أعمدة</option>' +
            '</select>' +
          '</div>' +
          '<div class="pfx-acts">' +
            '<button type="button" class="pfx-btn" data-zip>فريمات PNG (ZIP)</button>' +
            '<button type="button" class="pfx-btn alt" data-sheet>سبريت شيت PNG</button>' +
            '<button type="button" class="pfx-btn alt" data-one>الفريم الحالي PNG</button>' +
          '</div>' +
          '<p class="tl-note">الفريمات بتطلع بنفس مقاس الشبكة × الدقة، والخلفية شفافة جاهزة للمحرك. الـZIP جواه <code>frames.json</code> فيه المقاس والسرعة.</p>' +
          '<p class="tl-note pfx-credit">أداة أصلية من فولتهب — الإفكتات مرسومة بكود. Design by A. Essam · <a href="https://amressam.is-a.dev/" target="_blank" rel="noopener">amressam.is-a.dev</a></p>' +
        '</div>' +
      '</div>'
    ));

    var $ = function (s) { return root.querySelector(s); };
    var hero = $('[data-hero]');
    var stage = $('[data-stage]');
    var gridEl = $('[data-grid]');
    var scrub = $('[data-scrub]');
    var playBtn = $('[data-play]');
    var frLabel = $('[data-fr]');
    var tagEl = $('[data-tag]');

    /* ---------- رسم المعاينة ---------- */
    var heroScale = 4;
    function fitHero() {
      var w = Math.min(stage.clientWidth - 20, 300);
      var N = cfg.size;
      var s = clamp(Math.floor(w / N), 2, 12);
      if (s !== heroScale) { heroScale = s; drawHero(); }
      hero.style.width = (N * s) + 'px';
      hero.style.height = (N * s) + 'px';
    }
    function drawHero() {
      renderFrame(eff, cfg, st.frame, hero, heroScale);
      hero.style.width = (cfg.size * heroScale) + 'px';
      hero.style.height = (cfg.size * heroScale) + 'px';
      frLabel.textContent = (st.frame + 1) + ' / ' + cfg.frames;
      scrub.max = String(cfg.frames - 1);
      scrub.value = String(st.frame);
      tagEl.textContent = cfg.size + 'px · ' + cfg.fps + 'fps';
    }

    /* ---------- كروت المكتبة ---------- */
    var cards = [];
    var cardTimer = 0;
    function buildCards() {
      var qRaw = String(st.q || '').trim();
      var pool = EFFECTS.filter(function (e) { return st.group === 'all' || e.g === st.group; });
      /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
      var list = qRaw ? VHNorm.filter(pool, qRaw, function (e) {
        return e.n + ' ' + e.en + ' ' + e.id + ' ' + groupName(e.g);
      }).items : pool;
      cards = [];
      gridEl.innerHTML = '';
      if (!list.length) {
        gridEl.innerHTML = '<div class="pfx-empty">مفيش إفكت بالاسم ده. جرّب كلمة تانية زي «نار» أو «سحر».</div>';
        return;
      }
      list.forEach(function (e) {
        var b = el('<button type="button" class="pfx-card' + (e.id === st.eff ? ' on' : '') + '" data-id="' + e.id + '" title="' + esc(e.en) + '">' +
          '<canvas width="48" height="48" aria-hidden="true"></canvas><b>' + esc(e.n) + '</b></button>');
        gridEl.appendChild(b);
        var cv = b.querySelector('canvas');
        var c = cfgOf(e);
        cv.width = c.size; cv.height = c.size;
        cards.push({ eff: e, canvas: cv, cfg: c, el: b });
        b.addEventListener('click', function () { pick(e.id); });
      });
      paintCards(0);
      $('[data-count]').textContent = list.length + ' إفكت';
    }
    function paintCards(ts) {
      var now = ts || 0;
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (!c.visible) continue;
        var f = Math.floor((now / 1000) * c.cfg.fps) % c.cfg.frames;
        if (f === c.lastFrame) continue;
        c.lastFrame = f;
        renderFrame(c.eff, c.cfg, f, c.canvas, 1);
      }
    }
    if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (r) {
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].el === r.target) cards[i].visible = r.isIntersecting;
          }
        });
      }, { root: null, rootMargin: '80px' });
      var ioObserve = function () { cards.forEach(function (c) { io.observe(c.el); }); };
      var origBuild = buildCards;
      buildCards = function () { origBuild(); ioObserve(); };
    } else {
      cards.forEach(function (c) { c.visible = true; });
    }

    /* ---------- التابات ---------- */
    function buildGroups() {
      var box = $('[data-groups]');
      var html = '<button type="button" class="pfx-chip' + (st.group === 'all' ? ' on' : '') + '" data-g="all">الكل <i>' + EFFECTS.length + '</i></button>';
      GROUPS.forEach(function (g) {
        var n = EFFECTS.filter(function (e) { return e.g === g.id; }).length;
        html += '<button type="button" class="pfx-chip' + (st.group === g.id ? ' on' : '') + '" data-g="' + g.id + '">' + esc(g.n) + ' <i>' + n + '</i></button>';
      });
      box.innerHTML = html;
      box.querySelectorAll('[data-g]').forEach(function (b) {
        b.addEventListener('click', function () {
          st.group = b.getAttribute('data-g');
          buildGroups(); buildCards(); save();
        });
      });
    }

    /* ---------- اختيار إفكت ---------- */
    function pick(id) {
      var e = byId(id);
      if (!e) return;
      eff = e;
      cfg = cfgOf(eff);
      st.eff = id;
      st.frame = 0;
      save();
      $('[data-nm]').textContent = eff.n;
      $('[data-en]').textContent = eff.en;
      $('[data-gname]').textContent = groupName(eff.g);
      syncInputs();
      drawHero();
      buildCards();
      cards.forEach(function (c) { c.el.classList.toggle('on', c.eff.id === id); });
      cards.forEach(function (c) { c.visible = true; });
      paintCards(performance.now());
    }

    /* ---------- مزامنة الحقول مع الإعدادات ---------- */
    function syncInputs() {
      root.querySelectorAll('[data-col]').forEach(function (inp) {
        inp.value = cfg[inp.getAttribute('data-col')];
      });
      root.querySelectorAll('[data-hex]').forEach(function (inp) {
        inp.value = cfg[inp.getAttribute('data-hex')];
      });
      root.querySelectorAll('[data-sz]').forEach(function (b) {
        b.classList.toggle('on', Number(b.getAttribute('data-sz')) === cfg.size);
      });
      $('[data-size]').textContent = cfg.size;
      $('[data-fps]').textContent = cfg.fps + ' fps';
      $('[data-frames]').textContent = cfg.frames;
      $('[data-inten]').textContent = '×' + (Math.round(cfg.inten * 10) / 10);
      var r1 = $('[data-range="fps"]'); r1.value = String(cfg.fps);
      var r2 = $('[data-range="frames"]'); r2.value = String(cfg.frames);
      var r3 = $('[data-range="inten"]'); r3.value = String(Math.round(cfg.inten * 100));
      $('[data-sprite]').value = st.sprite;
      $('[data-cols]').value = String(st.cols);
      root.querySelectorAll('[data-sc]').forEach(function (b) {
        b.classList.toggle('on', Number(b.getAttribute('data-sc')) === st.scale);
      });
      playBtn.textContent = st.playing ? '⏸' : '▶';
      stage.classList.toggle('dark', st.bg === 'dark');
      $('[data-char]').classList.toggle('on', st.char);
      $('[data-bg]').classList.toggle('on', st.bg === 'dark');
    }

    /* ---------- الأحداث ---------- */
    playBtn.addEventListener('click', function () {
      st.playing = !st.playing;
      playBtn.textContent = st.playing ? '⏸' : '▶';
    });
    scrub.addEventListener('input', function () {
      st.playing = false;
      playBtn.textContent = '▶';
      st.frame = clamp(Number(scrub.value), 0, cfg.frames - 1);
      drawHero();
    });
    $('[data-char]').addEventListener('click', function () {
      st.char = !st.char;
      cfg = cfgOf(eff);
      $('[data-char]').classList.toggle('on', st.char);
      save(); drawHero(); buildCards();
    });
    $('[data-bg]').addEventListener('click', function () {
      st.bg = st.bg === 'dark' ? 'checker' : 'dark';
      stage.classList.toggle('dark', st.bg === 'dark');
      $('[data-bg]').classList.toggle('on', st.bg === 'dark');
      save();
    });
    $('[data-sprite]').addEventListener('change', function () {
      st.sprite = this.value;
      cfg = cfgOf(eff);
      save(); drawHero(); buildCards();
    });
    root.querySelectorAll('[data-sz]').forEach(function (b) {
      b.addEventListener('click', function () {
        setCfg(eff, { size: Number(b.getAttribute('data-sz')) });
        cfg = cfgOf(eff);
        st.frame = Math.min(st.frame, cfg.frames - 1);
        syncInputs(); fitHero(); drawHero(); buildCards();
      });
    });
    root.querySelectorAll('[data-col]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var k = inp.getAttribute('data-col');
        setCfg(eff, k === 'col' ? { col: inp.value } : { col2: inp.value });
        cfg = cfgOf(eff);
        root.querySelector('[data-hex="' + k + '"]').value = inp.value;
        drawHero();
        var card = cards.filter(function (c) { return c.eff.id === eff.id; })[0];
        if (card) { card.cfg = cfg; card.lastFrame = -1; }
      });
    });
    root.querySelectorAll('[data-hex]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var v = inp.value.trim();
        if (!/^#?[0-9a-fA-F]{6}$/.test(v)) { inp.value = cfg[inp.getAttribute('data-hex')]; return; }
        if (v.charAt(0) !== '#') v = '#' + v;
        var k = inp.getAttribute('data-hex');
        setCfg(eff, k === 'col' ? { col: v } : { col2: v });
        cfg = cfgOf(eff);
        root.querySelector('[data-col="' + k + '"]').value = v;
        inp.value = v;
        drawHero();
      });
    });
    function bindRange(name, apply, fmt) {
      var r = root.querySelector('[data-range="' + name + '"]');
      r.addEventListener('input', function () {
        apply(Number(r.value));
        cfg = cfgOf(eff);
        syncInputs();
        st.frame = Math.min(st.frame, cfg.frames - 1);
        drawHero();
      });
    }
    bindRange('fps', function (v) { setCfg(eff, { fps: v }); });
    bindRange('frames', function (v) {
      setCfg(eff, { frames: v });
      cfg = cfgOf(eff);
      st.frame = Math.min(st.frame, cfg.frames - 1);
      buildCards();
    });
    bindRange('inten', function (v) { setCfg(eff, { inten: v / 100 }); });
    $('[data-reset]').addEventListener('click', function () {
      delete st.cfgMap[eff.id];
      save();
      cfg = cfgOf(eff);
      st.frame = 0;
      syncInputs(); fitHero(); drawHero(); buildCards();
      toast('رجّعنا إعدادات «' + eff.n + '» للأصل');
    });
    var qTimer = 0;
    $('[data-q]').addEventListener('input', function () {
      var v = this.value;
      clearTimeout(qTimer);
      qTimer = setTimeout(function () {
        st.q = v;
        buildCards();
      }, 160);
    });
    root.querySelectorAll('[data-sc]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.scale = Number(b.getAttribute('data-sc'));
        root.querySelectorAll('[data-sc]').forEach(function (x) { x.classList.toggle('on', x === b); });
        save();
      });
    });
    $('[data-cols]').addEventListener('change', function () {
      st.cols = Number(this.value) || 0;
      save();
    });

    /* ---------- التصدير ---------- */
    var busy = false;
    $('[data-zip]').addEventListener('click', function () {
      if (busy) return;
      busy = true;
      var btn = this;
      var old = btn.textContent;
      btn.textContent = 'بيجهّز… 0%';
      exportFrames(eff, cfg, st.scale, function (p) {
        btn.textContent = 'بيجهّز… ' + Math.round(p * 100) + '%';
      }, function (blob) {
        downloadBlob(blob, 'volthub-' + eff.id + '-' + (cfg.size * st.scale) + 'px.zip');
        btn.textContent = old;
        busy = false;
        toast('نزلت ' + cfg.frames + ' فريم PNG');
      });
    });
    $('[data-sheet]').addEventListener('click', function () {
      if (busy) return;
      busy = true;
      var btn = this;
      var old = btn.textContent;
      btn.textContent = 'بيرسم…';
      exportSheet(eff, cfg, st.scale, st.cols || cfg.frames, function (blob) {
        downloadBlob(blob, 'volthub-' + eff.id + '-sheet.png');
        btn.textContent = old;
        busy = false;
        toast('السبريت شيت جاهز');
      });
    });
    $('[data-one]').addEventListener('click', function () {
      var tmp = document.createElement('canvas');
      renderFrame(eff, cfg, st.frame, tmp, st.scale);
      canvasPNG(tmp).then(function (b) {
        downloadBlob(b, 'volthub-' + eff.id + '-frame' + pad2(st.frame) + '.png');
      });
    });

    /* ---------- الحلقة ---------- */
    var raf = 0, last = 0, acc = 0, cardAcc = 0;
    function tick(ts) {
      if (!root.isConnected) { cancelAnimationFrame(raf); raf = 0; return; }
      raf = requestAnimationFrame(tick);
      var dt = last ? Math.min(120, ts - last) : 16;
      last = ts;
      if (st.playing) {
        acc += dt;
        var interval = 1000 / cfg.fps;
        if (acc >= interval) {
          acc = acc % interval;
          st.frame = (st.frame + 1) % cfg.frames;
          drawHero();
        }
      }
      cardAcc += dt;
      if (cardAcc > 70) { cardAcc = 0; paintCards(ts); }
    }

    /* ---------- التشغيل ---------- */
    $('[data-nm]').textContent = eff.n;
    $('[data-en]').textContent = eff.en;
    $('[data-gname]').textContent = groupName(eff.g);
    syncInputs();
    buildGroups();
    buildCards();
    fitHero();
    drawHero();
    raf = requestAnimationFrame(tick);

    if (typeof ResizeObserver === 'function') {
      try {
        var ro = new ResizeObserver(function () { fitHero(); });
        ro.observe(stage);
      } catch (e) {}
    } else {
      window.addEventListener('resize', fitHero);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { last = 0; }
    });

    /* كل الكروت تتلوّن صح أول ما تظهر */
    setTimeout(function () { cards.forEach(function (c) { c.visible = true; }); paintCards(performance.now()); }, 60);
  }

  /* ============================================================
     ١٣) التسجيل + إضافة الأداة لمجال ألعاب الفيديو
     ============================================================ */
  T.meta.pixelfx = {
    title: 'مختبر إفكتات البكسل',
    icon: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-4px">' +
      '<g fill="none" stroke="#00d4e8" stroke-width="1.6" stroke-linejoin="round">' +
      '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>' +
      '<rect x="3" y="14" width="7" height="7" rx="1"/></g>' +
      '<path d="M17.5 13.5l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#a78bfa"/></svg>',
    desc: 'مكتبة إفكتات بكسل متحركة على شخصية، بألوان وسرعة تختارها، وتصدير PNG شفاف + سبريت شيت'
  };

  var prevMount = T.mount;
  T.mount = function (id, root) {
    if (id === 'pixelfx') {
      try { mount(root); }
      catch (e) {
        root.innerHTML = '<div class="out">الأداة وقعت وهي بتفتح: ' + esc(e && e.message ? e.message : e) + '</div>';
      }
      return true;
    }
    return prevMount.call(T, id, root);
  };

  /* الانضمام لمجال «ألعاب الفيديو» من غير ما نلمس data.js */
  try {
    var D = window.VOLTHUB_DATA || {};
    var fields = D.fields || [];
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!f || f.id !== 'games') continue;
      if (!f.tools) f.tools = [];
      if (f.tools.indexOf('pixelfx') === -1) f.tools.push('pixelfx');
      break;
    }
  } catch (e) {}

  /* واجهة برمجية صغيرة للمنصة/الاختبار: نفس المكتبة من برّه */
  window.VoltHubPixelFX = {
    effects: EFFECTS, groups: GROUPS, sprites: SPRITES,
    render: renderFrame, mount: mount, zip: zipStore,
    exportFrames: exportFrames, exportSheet: exportSheet, canvasPNG: canvasPNG
  };

})();
