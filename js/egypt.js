/* ============================================================
   VoltHub — js/egypt.js
   قسم «استكشف مصر» (#/egypt) جوه مجال التاريخ.
   كل أثر كارت ٣D مرسوم بـ SVG (من غير أي صورة محمية بحقوق)،
   وصفحة تفاصيل فيها المكان على خريطة مصر، اللي بناه وامتى،
   وأسئلة «علل» بإجاباتها النموذجية بأسلوب الامتحان.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_EGYPT || { monuments: [], kinds: [], formulas: [], glossary: [], map: null };
  var C30 = Math.cos(Math.PI / 6);

  /* ---------- أدوات عامة ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shade(hex, f) {
    var r, g, b, h;
    if (typeof hex === 'string' && hex.indexOf('rgb') === 0) {
      var m2 = hex.match(/\d+/g) || [0, 0, 0];
      r = +m2[0]; g = +m2[1]; b = +m2[2];
    } else {
      h = String(hex).replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
    }
    function m(v) { return Math.max(0, Math.min(255, Math.round(v * f))); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }
  function iso(x, y, z) { return [(x - y) * C30, (x + y) * 0.5 - z]; }
  function pts(list) {
    return list.map(function (p) {
      var q = iso(p[0], p[1], p[2]);
      return (Math.round(q[0] * 1000) / 1000) + ',' + (Math.round(q[1] * 1000) / 1000);
    }).join(' ');
  }
  function poly(list, fill, extra) {
    return '<polygon points="' + pts(list) + '" fill="' + fill + '"' + (extra || '') + '/>';
  }

  /* ---------- مجسمات أساسية ---------- */
  function box(x, y, z, w, d, h, c) {
    var t = [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]];
    var fx = [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]];
    var fy = [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]];
    return poly(fy, shade(c, .78)) + poly(fx, shade(c, .92)) + poly(t, shade(c, 1.14));
  }
  function pyramid(x, y, z, w, d, h, c) {
    var b0 = [x, y, z], b1 = [x + w, y, z], b2 = [x + w, y + d, z], b3 = [x, y + d, z];
    var ap = [x + w / 2, y + d / 2, z + h];
    return poly([b2, b3, ap], shade(c, .8)) + poly([b1, b2, ap], shade(c, 1.02));
  }
  function cyl(cx, cy, z, r, h, c, n) {
    n = n || 12;
    var out = '', i, a0, a1, am, vis, p0, p1, p2, p3, f;
    for (i = 0; i < n; i++) {
      a0 = i / n * Math.PI * 2; a1 = (i + 1) / n * Math.PI * 2; am = (a0 + a1) / 2;
      vis = Math.cos(am) + Math.sin(am);
      if (vis <= 0.001) continue;
      p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0), z];
      p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1), z];
      p2 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1), z + h];
      p3 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0), z + h];
      f = .62 + .48 * (vis / 1.42);
      out += poly([p0, p1, p2, p3], shade(c, f));
    }
    var top = [];
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2;
      top.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z + h]);
    }
    out += poly(top, shade(c, 1.2));
    return out;
  }
  function dome(cx, cy, z, r, h, c) {
    var ctr = iso(cx, cy, z), rx = r * 1.224, ry = r * 0.707, top = h;
    var d = 'M' + (ctr[0] - rx) + ',' + ctr[1] + ' A' + rx + ',' + (top * 26 / 26) + ' 0 0 1 ' + (ctr[0] + rx) + ',' + ctr[1] + ' Z';
    var drum = poly(circlePts(cx, cy, z, r), shade(c, .82));
    return drum +
      '<path d="M' + (ctr[0] - rx) + ',' + ctr[1] + ' A' + rx + ',' + top + ' 0 0 1 ' + (ctr[0] + rx) + ',' + ctr[1] + ' Z" fill="' + shade(c, 1.05) + '"/>' +
      '<circle cx="' + ctr[0] + '" cy="' + (ctr[1] - top) + '" r="' + (r * .16) + '" fill="' + shade(c, 1.35) + '"/>';
  }
  function circlePts(cx, cy, z, r, n) {
    n = n || 14; var out = [], i;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); }
    return out;
  }
  function roof(x, y, z, w, d, h, c) {
    var apA = [x + w / 2, y, z + h], apB = [x + w / 2, y + d, z + h];
    var plane = [[x + w, y, z], [x + w, y + d, z], apB, apA];
    var gable = [[x, y + d, z], [x + w, y + d, z], apB];
    return poly(gable, shade(c, .74)) + poly(plane, shade(c, 1.02));
  }
  function plate(w, d, th, c) {
    var t = [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]];
    var fx = [[w, 0, 0], [w, d, 0], [w, d, -th], [w, 0, -th]];
    var fy = [[0, d, 0], [w, d, 0], [w, d, -th], [0, d, -th]];
    return poly(fx, shade(c, .55)) + poly(fy, shade(c, .42)) + poly(t, c);
  }

  function backdrop(kind) {
    if (kind === 'cliff') {
      return '<path d="M0 360 L0 210 L90 150 L210 196 L300 120 L400 190 L480 150 L480 360 Z" fill="rgba(181,140,99,.16)"/>' +
             '<path d="M0 360 L0 268 L120 226 L250 262 L360 210 L480 250 L480 360 Z" fill="rgba(181,140,99,.12)"/>';
    }
    if (kind === 'desert') {
      return '<path d="M0 360 L0 300 Q120 262 240 296 T480 288 L480 360 Z" fill="rgba(232,199,154,.10)"/>';
    }
    if (kind === 'sea') {
      return '<path d="M0 360 L0 292 Q90 274 180 292 T360 288 T480 300 L480 360 Z" fill="rgba(34,211,238,.10)"/>';
    }
    if (kind === 'city') {
      return '<path d="M20 360 V250 h40 V300 h34 V220 h46 V296 h38 V262 h44 V320 h40 V240 h50 V300 h44 V270 h60 V360 Z" fill="rgba(167,139,250,.10)"/>';
    }
    return '';
  }

  function scene(inner, s, cy) {
    s = s || 27; cy = cy == null ? 228 : cy;
    return '<g transform="translate(240,' + cy + ') scale(' + s + ')">' + inner + '</g>';
  }
  function svgWrap(inner, label) {
    return '<svg viewBox="0 0 480 360" role="img" aria-label="' + esc(label) + '" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>';
  }

  /* ---------- ألوان ---------- */
  var SAND = '#e8c79a', SAND_D = '#c99f6c', LIME = '#efe6d2', GRANITE = '#d9a98d';
  var ROCK = '#c79a6d', BRICK = '#c98a6a', WHITE = '#e9e6dc', LEAD = '#8fb4a6', SEA = '#1d5f86';

  /* ---------- رسومات الآثار (كلها SVG بكود) ---------- */
  var ART = {};

  ART.abusimbel = function () {
    var g = plate(9, 6, 0.45, SAND_D);
    g += box(0, 0, 0, 9, 2.4, 5.6, '#b3855a');
    g += box(0.9, 2.4, 0.4, 7.2, 0.4, 4.6, SAND);
    g += box(4.0, 2.6, 0.4, 0.8, 0.5, 1.7, '#4a3324');
    [1.1, 3.0, 4.9, 6.8].forEach(function (x) {
      g += box(x, 2.75, 0.5, 0.95, 0.95, 2.35, SAND);
      g += box(x + 0.12, 2.8, 2.85, 0.72, 0.72, 0.66, SAND);
    });
    g += box(0.9, 2.35, 5.0, 7.2, 0.6, 0.3, shade(SAND, 1.08));
    return scene(g);
  };

  ART.khufu = function () {
    var g = plate(9, 9, 0.5, SAND_D);
    g += pyramid(0.4, 0.5, 0, 1.9, 1.9, 1.6, LIME);
    g += pyramid(1.9, 2.2, 0, 5.4, 5.4, 6.0, LIME);
    g += pyramid(6.7, 0.9, 0, 1.6, 1.6, 1.3, LIME);
    g += box(3.6, 7.6, 0, 2.0, 1.1, 0.4, SAND);
    return scene(g);
  };

  ART.hatshepsut = function () {
    var g = plate(9, 7.6, 0.45, SAND_D);
    g += box(0.5, 1.2, 0, 8.0, 5.2, 0.55, LIME);
    var x;
    for (x = 1.0; x <= 8.0; x += 0.62) g += cyl(x, 6.0, 0.55, 0.2, 1.0, LIME, 8);
    g += box(1.1, 1.25, 0.55, 6.8, 4.2, 0.55, LIME);
    for (x = 1.6; x <= 7.4; x += 0.62) g += cyl(x, 5.1, 1.1, 0.19, 0.95, LIME, 8);
    g += box(1.7, 1.35, 1.1, 5.6, 3.2, 0.55, LIME);
    for (x = 2.1; x <= 7.0; x += 0.62) g += cyl(x, 4.2, 1.65, 0.18, 0.9, LIME, 8);
    g += box(3.7, 1.45, 1.65, 1.5, 3.1, 0.32, shade(LIME, 1.05));
    g += box(4.2, 6.4, 0, 0.9, 1.0, 0.5, SAND);
    return scene(g);
  };

  ART.philae = function () {
    var g = plate(9, 7.2, 0.5, SEA);
    g += poly([[0.9, 0.9, 0.06], [8.1, 0.9, 0.06], [8.1, 6.3, 0.06], [0.9, 6.3, 0.06]], shade(SAND_D, 1.05));
    g += poly([[0.9, 6.3, 0.06], [8.1, 6.3, 0.06], [8.1, 6.3, -0.4], [0.9, 6.3, -0.4]], shade(SAND_D, .6));
    g += box(1.8, 2.0, 0.06, 1.5, 1.7, 2.4, SAND);
    g += box(4.9, 2.0, 0.06, 1.5, 1.7, 2.4, SAND);
    g += box(3.3, 2.2, 0.06, 1.6, 1.6, 1.7, shade(SAND, .8));
    var x;
    for (x = 1.5; x <= 7.2; x += 0.8) g += cyl(x, 4.5, 0.06, 0.16, 1.25, SAND, 8);
    g += box(6.2, 4.2, 1.3, 1.9, 1.9, 0.16, shade(SAND, 1.1));
    [6.5, 7.6].forEach(function (cx) {
      g += cyl(cx, 4.6, 0.06, 0.12, 1.25, SAND, 8);
      g += cyl(cx, 5.7, 0.06, 0.12, 1.25, SAND, 8);
    });
    return scene(g);
  };

  ART.karnak = function () {
    var g = plate(9, 8, 0.45, SAND_D);
    var x, y;
    for (y = 1.4; y <= 3.9; y += 1.25) {
      for (x = 1.4; x <= 6.4; x += 1.0) {
        g += cyl(x, y, 0, 0.2, 1.55, SAND, 8);
        g += cyl(x, y, 1.55, 0.3, 0.16, SAND, 8);
      }
    }
    g += box(1.0, 5.2, 0, 2.7, 1.3, 2.7, SAND);
    g += box(4.7, 5.2, 0, 2.7, 1.3, 2.7, SAND);
    g += box(3.7, 5.4, 0, 1.0, 1.1, 1.7, shade(SAND, .72));
    g += box(3.55, 6.6, 0, 0.36, 0.36, 2.9, GRANITE);
    g += pyramid(3.55, 6.6, 2.9, 0.36, 0.36, 0.55, GRANITE);
    return scene(g);
  };

  ART.muhammadali = function () {
    var g = plate(9, 7.2, 0.5, SAND_D);
    g += box(1.3, 1.3, 0, 6.4, 4.7, 1.7, WHITE);
    g += dome(4.5, 3.65, 1.7, 1.55, 1.95, LEAD);
    g += dome(2.7, 3.65, 1.7, 0.78, 0.85, LEAD);
    g += dome(6.3, 3.65, 1.7, 0.78, 0.85, LEAD);
    g += dome(4.5, 1.75, 1.7, 0.72, 0.8, LEAD);
    g += dome(4.5, 5.55, 1.7, 0.72, 0.8, LEAD);
    g += box(4.1, 5.9, 0, 0.9, 0.4, 1.1, shade(WHITE, .78));
    [1.95, 7.05].forEach(function (cx) {
      g += box(cx - 0.17, 0.9, 0, 0.34, 0.34, 3.3, WHITE);
      g += box(cx - 0.26, 0.82, 2.4, 0.52, 0.5, 0.14, shade(WHITE, 1.1));
      g += box(cx - 0.17, 0.9, 3.3, 0.34, 0.34, 0.5, WHITE);
      g += pyramid(cx - 0.2, 0.87, 3.8, 0.4, 0.4, 0.6, LEAD);
    });
    return scene(g);
  };

  ART.luxor = function () {
    var g = plate(9, 7.4, 0.45, SAND_D);
    var x;
    for (x = 1.6; x <= 6.4; x += 0.95) g += cyl(x, 2.0, 0, 0.2, 1.5, SAND, 8);
    g += box(1.6, 3.6, 0, 2.6, 1.4, 2.4, SAND);
    g += box(4.8, 3.6, 0, 2.6, 1.4, 2.4, SAND);
    g += box(4.1, 3.8, 0, 0.8, 1.2, 1.5, shade(SAND, .7));
    g += box(1.1, 5.2, 0, 0.34, 0.34, 2.7, GRANITE);
    g += pyramid(1.1, 5.2, 2.7, 0.34, 0.34, 0.5, GRANITE);
    g += box(7.4, 5.2, 0, 0.34, 0.34, 2.7, GRANITE);
    g += pyramid(7.4, 5.2, 2.7, 0.34, 0.34, 0.5, GRANITE);
    g += box(3.0, 5.4, 0, 0.8, 1.0, 0.9, SAND);
    g += box(5.2, 5.4, 0, 0.8, 1.0, 0.9, SAND);
    return scene(g);
  };

  ART.valley = function () {
    var g = plate(9, 7.2, 0.5, ROCK);
    g += box(0.4, 0.5, 0, 3.4, 3.0, 2.4, '#b98a63');
    g += box(3.4, 0.4, 0, 2.6, 2.6, 3.0, '#c2926a');
    g += box(5.6, 0.6, 0, 3.0, 2.8, 2.0, '#a97d59');
    g += pyramid(0.4, 0.5, 2.4, 3.4, 3.0, 0.9, '#c99a72');
    g += pyramid(3.4, 0.4, 3.0, 2.6, 2.6, 0.7, '#cfa07a');
    g += box(2.2, 3.6, 0, 0.7, 0.4, 0.85, '#3a2a1e');
    g += box(3.6, 3.9, 0, 0.7, 0.4, 0.85, '#3a2a1e');
    g += box(5.2, 3.4, 0, 0.7, 0.4, 0.85, '#3a2a1e');
    g += poly([[4.0, 6.6, 0.02], [4.9, 6.6, 0.02], [5.6, 3.9, 0.02], [4.6, 3.9, 0.02]], 'rgba(255,255,255,.14)');
    return scene(g);
  };

  ART.edfu = function () {
    var g = plate(9, 7, 0.45, SAND_D);
    var x;
    for (x = 1.5; x <= 6.6; x += 0.9) {
      g += cyl(x, 2.2, 0, 0.2, 1.45, SAND, 8);
      g += cyl(x, 2.2, 1.45, 0.3, 0.14, SAND, 8);
    }
    g += box(1.2, 4.0, 0, 2.9, 1.4, 2.6, SAND);
    g += box(4.9, 4.0, 0, 2.9, 1.4, 2.6, SAND);
    g += box(4.1, 4.2, 0, 0.8, 1.2, 1.6, shade(SAND, .7));
    g += box(3.9, 5.4, 0, 0.3, 0.3, 2.9, '#8a6a48');
    return scene(g);
  };

  ART.dendera = function () {
    var g = plate(9, 6.6, 0.45, SAND_D);
    g += box(1.2, 1.5, 0, 6.6, 3.0, 0.35, SAND);
    g += box(1.4, 1.7, 0.35, 6.2, 1.2, 3.0, SAND);
    var x;
    for (x = 1.9; x <= 7.2; x += 1.05) {
      g += cyl(x, 3.3, 0.35, 0.24, 2.4, SAND, 10);
      g += cyl(x, 3.3, 2.75, 0.34, 0.35, SAND, 10);
    }
    g += box(1.2, 1.6, 3.35, 6.6, 2.4, 0.32, shade(SAND, 1.1));
    g += box(1.3, 1.65, 3.67, 6.4, 2.3, 0.14, shade(SAND, 1.18));
    g += box(4.0, 3.0, 0.35, 0.95, 0.45, 1.3, shade(SAND, .68));
    return scene(g);
  };

  ART.djoser = function () {
    var g = plate(9, 8, 0.5, SAND_D);
    var widths = [5.6, 5.0, 4.4, 3.8, 3.2, 2.6], i;
    for (i = 0; i < widths.length; i++) {
      var w = widths[i], off = (5.6 - w) / 2;
      g += box(1.7 + off, 1.7 + off, i * 0.52, w, w, 0.52, i % 2 ? shade(SAND, 1.04) : SAND);
    }
    g += box(0.6, 6.6, 0, 7.8, 0.35, 0.55, shade(SAND, .9));
    g += box(0.6, 0.6, 0, 0.35, 6.4, 0.55, shade(SAND, .9));
    g += box(7.9, 0.6, 0, 0.35, 6.4, 0.55, shade(SAND, .9));
    return scene(g);
  };

  ART.sphinx = function () {
    var g = plate(9, 7, 0.5, SAND_D);
    g += pyramid(0.5, 0.4, 0, 3.0, 3.0, 2.6, LIME);
    g += box(1.6, 2.9, 0, 4.0, 1.8, 0.95, LIME);
    g += box(1.5, 2.8, 0.95, 4.2, 2.0, 0.3, shade(LIME, 1.06));
    g += box(5.5, 3.0, 0, 1.2, 1.6, 1.25, LIME);
    g += box(5.4, 2.9, 1.25, 1.4, 1.8, 0.5, shade(LIME, 1.1));
    g += box(5.75, 3.25, 1.75, 0.95, 1.1, 0.95, shade(LIME, 1.02));
    g += box(6.5, 3.05, 0, 1.6, 0.55, 0.4, shade(LIME, .95));
    g += box(6.5, 3.85, 0, 1.6, 0.55, 0.4, shade(LIME, .88));
    g += box(1.2, 3.35, 0, 0.5, 0.9, 1.1, shade(LIME, .9));
    return scene(g);
  };

  ART.qaitbay = function () {
    var g = plate(9, 7, 0.5, SEA);
    g += box(1.5, 1.6, 0, 6.0, 3.8, 1.25, WHITE);
    var i;
    for (i = 0; i < 6; i++) g += box(1.6 + i * 0.98, 5.3, 1.25, 0.55, 0.35, 0.32, shade(WHITE, 1.1));
    [[1.9, 2.0], [7.1, 2.0], [1.9, 5.0], [7.1, 5.0]].forEach(function (p) {
      g += cyl(p[0], p[1], 0, 0.55, 2.0, WHITE, 12);
      g += cyl(p[0], p[1], 2.0, 0.62, 0.18, shade(WHITE, 1.12), 12);
    });
    g += box(3.4, 2.8, 1.25, 2.2, 1.4, 1.35, shade(WHITE, 1.02));
    g += dome(4.5, 3.5, 2.6, 0.75, 0.55, LEAD);
    g += box(4.45, 2.9, 2.6, 0.14, 0.14, 1.3, '#8a8a8a');
    return scene(g);
  };

  ART.hanging = function () {
    var g = plate(9, 6.8, 0.5, ROCK);
    g += box(1.9, 3.3, 0, 1.6, 1.5, 2.7, '#a9825f');
    g += box(5.5, 3.3, 0, 1.6, 1.5, 2.7, '#a9825f');
    g += box(3.5, 3.45, 0, 2.0, 1.2, 2.6, '#3b2b20');
    g += box(1.7, 1.9, 2.7, 5.6, 2.9, 1.0, BRICK);
    g += roof(1.7, 1.9, 3.7, 5.6, 2.9, 1.0, '#8a5a3d');
    g += box(6.4, 2.1, 2.7, 0.9, 0.9, 1.2, BRICK);
    g += dome(6.85, 2.55, 3.9, 0.42, 0.5, '#b98a63');
    g += box(4.2, 2.6, 2.7, 0.8, 0.3, 0.85, '#4a3324');
    return scene(g);
  };

  ART.ibntulun = function () {
    var g = plate(9, 9, 0.5, SAND_D);
    g += box(1.2, 1.2, 0, 6.6, 0.45, 1.3, BRICK);
    g += box(1.2, 1.2, 0, 0.45, 6.3, 1.3, BRICK);
    g += box(7.35, 1.2, 0, 0.45, 6.3, 1.3, BRICK);
    g += box(1.2, 7.15, 0, 6.6, 0.45, 1.3, BRICK);
    var x, y;
    for (x = 2.1; x <= 6.6; x += 0.75) {
      g += cyl(x, 1.95, 0, 0.13, 0.95, shade(BRICK, 1.05), 8);
      g += cyl(x, 6.85, 0, 0.13, 0.95, shade(BRICK, 1.05), 8);
    }
    for (y = 2.6; y <= 6.2; y += 0.75) {
      g += cyl(1.95, y, 0, 0.13, 0.95, shade(BRICK, 1.05), 8);
      g += cyl(7.05, y, 0, 0.13, 0.95, shade(BRICK, 1.05), 8);
    }
    g += cyl(4.5, 4.5, 0, 0.75, 0.55, shade(WHITE, .95), 12);
    g += dome(4.5, 4.5, 0.55, 0.78, 0.7, WHITE);
    var i, q, z, cx = 8.05, cy = 0.95;
    g += box(7.6, 0.5, 1.3, 0.9, 0.9, 0.9, shade(BRICK, .95));
    for (i = 0; i < 16; i++) {
      q = i % 4; z = 2.2 + i * 0.21;
      if (q === 0) g += box(cx - 0.16, cy - 0.62, z, 0.32, 0.75, 0.19, BRICK);
      else if (q === 1) g += box(cx + 0.45, cy - 0.16, z, 0.75, 0.32, 0.19, shade(BRICK, 1.06));
      else if (q === 2) g += box(cx - 0.16, cy + 0.45, z, 0.32, 0.75, 0.19, BRICK);
      else g += box(cx - 1.2, cy - 0.16, z, 0.75, 0.32, 0.19, shade(BRICK, 1.06));
    }
    g += box(cx - 0.35, cy - 0.35, 5.6, 0.7, 0.7, 0.35, shade(BRICK, 1.12));
    g += pyramid(cx - 0.4, cy - 0.4, 5.95, 0.8, 0.8, 0.55, shade(BRICK, 1.18));
    return scene(g);
  };

  var BG = {
    abusimbel: 'cliff', khufu: 'desert', hatshepsut: 'cliff', philae: 'sea', karnak: 'desert',
    muhammadali: 'city', luxor: 'desert', valley: 'cliff', edfu: 'desert', dendera: 'desert',
    djoser: 'desert', sphinx: 'desert', qaitbay: 'sea', hanging: 'city', ibntulun: 'city'
  };
  function artSVG(m) {
    var fn = ART[m.art] || ART.khufu;
    return svgWrap(backdrop(BG[m.art] || 'desert') + fn(), m.name);
  }

  /* ---------- أيقونات ---------- */
  var IC = {
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/></svg>',
    ask: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.2 1-1.2 1.9"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m4.5 12.5 5 5 10-11"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h13M12 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg class="eg-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>'
  };
  function ic(name) { return IC[name] || ''; }

  /* ---------- خريطة مصر ---------- */
  function mapSVG(activeId) {
    var M = D.map;
    if (!M) return '';
    var W = 1000, H = 900, LON0 = 24.1, LON1 = 37.3, LAT0 = 21.5, LAT1 = 32.0;
    function P(c) {
      return [ (c[0] - LON0) / (LON1 - LON0) * W, (LAT1 - c[1]) / (LAT1 - LAT0) * H ];
    }
    function line(list, close) {
      return list.map(function (c, i) {
        var p = P(c);
        return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      }).join(' ') + (close ? ' Z' : '');
    }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="خريطة مصر">';
    s += '<defs>' +
      '<linearGradient id="egLand" x1="0" y1="0" x2="0.4" y2="1">' +
        '<stop offset="0" stop-color="#332770"/><stop offset="1" stop-color="#1b1244"/></linearGradient>' +
      '<radialGradient id="egGlow"><stop offset="0" stop-color="#22d3ee" stop-opacity=".6"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>' +
      '<pattern id="egGrid" width="70" height="70" patternUnits="userSpaceOnUse">' +
        '<path d="M70 0H0V70" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="1"/></pattern>' +
      '</defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#egGrid)"/>';
    s += '<path d="' + line(M.outline, true) + '" fill="url(#egLand)" stroke="rgba(167,139,250,.6)" stroke-width="3" stroke-linejoin="round"/>';
    if (M.lake) s += '<path d="' + line(M.lake, true) + '" fill="#1b4a72" stroke="rgba(34,211,238,.45)" stroke-width="2"/>';
    s += '<path d="' + line(M.nile, false) + '" fill="none" stroke="rgba(34,211,238,.22)" stroke-width="16" stroke-linecap="round"/>';
    s += '<path d="' + line(M.nile, false) + '" fill="none" stroke="#22d3ee" stroke-width="6" stroke-linecap="round" opacity=".95"/>';
    (M.delta || []).forEach(function (b) {
      s += '<path d="' + line(b, false) + '" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round" opacity=".75"/>';
    });
    s += '<text x="60" y="70" font-size="30" font-weight="800" fill="#7d75a8">ن</text>' +
         '<path d="M66 82 L66 116 M66 82 l-7 12 M66 82 l7 12" stroke="#7d75a8" stroke-width="3" fill="none" stroke-linecap="round"/>';
    D.monuments.forEach(function (m) {
      var p = P([m.place.lon, m.place.lat]);
      var on = m.id === activeId;
      if (on) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="46" fill="url(#egGlow)"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#22d3ee" stroke="#04121a" stroke-width="3"/>';
        s += '<text x="' + p[0] + '" y="' + (p[1] - 26) + '" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" style="paint-order:stroke;stroke:#0a0720;stroke-width:8;stroke-linejoin:round">' + esc(m.name) + '</text>';
      } else {
        s += '<a href="#/egypt/' + esc(m.id) + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="#a78bfa" opacity=".6"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="18" fill="transparent"><title>' + esc(m.name) + '</title></circle></a>';
      }
    });
    return s + '</svg>';
  }

  /* ---------- كارت أثر ---------- */
  function kindLabel(id) {
    var k = D.kinds.filter(function (x) { return x.id === id; })[0];
    return k ? k.label : '';
  }
  function cardHTML(m) {
    return '<a class="eg-card" href="#/egypt/' + esc(m.id) + '" data-kind="' + esc(m.kind) + '">' +
      '<div class="eg-card-art">' + artSVG(m) +
        '<span class="eg-card-badge">' + esc(kindLabel(m.kind)) + '</span>' +
        (m.unesco && m.unesco.indexOf('تراث عالمي') === 0 ? '<span class="eg-card-unesco">' + ic('star') + 'تراث عالمي</span>' : '') +
      '</div>' +
      '<div class="eg-card-body">' +
        '<h3>' + esc(m.name) + '</h3>' +
        '<p>' + esc(m.tagline) + '</p>' +
        '<div class="eg-card-meta">' +
          '<span class="eg-tag">' + ic('pin') + esc(m.place.city) + '</span>' +
          '<span class="eg-tag">' + ic('clock') + esc(m.when) + '</span>' +
        '</div>' +
        '<span class="eg-go">استكشف' + ic('arrow') + '</span>' +
      '</div></a>';
  }

  /* ---------- صفحة القسم ---------- */
  function formulasHTML() {
    return (D.formulas || []).map(function (f) {
      return '<div class="eg-formula">' +
        '<h3><em>' + esc(f.k) + '</em>' + esc(f.title) + '</h3>' +
        '<ol>' + f.steps.map(function (s, i) {
          return '<li data-n="' + (i + 1) + '">' + esc(s) + '</li>';
        }).join('') + '</ol>' +
        '<div class="eg-ex"><b>مثال:</b> ' + esc(f.example.q) +
          '<span class="eg-ex-a">' + esc(f.example.a) + '</span></div>' +
        '</div>';
    }).join('');
  }

  function sectionHTML() {
    var totalQ = D.monuments.reduce(function (a, m) { return a + m.why.length; }, 0);
    var chips = D.kinds.map(function (k, i) {
      var n = k.id === 'all' ? D.monuments.length : D.monuments.filter(function (m) { return m.kind === k.id; }).length;
      return '<button class="eg-chip" type="button" data-kind="' + esc(k.id) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' +
        esc(k.label) + ' <i>' + n + '</i></button>';
    }).join('');
    var terms = (D.glossary || []).map(function (t) {
      return '<div class="eg-term"><b>' + esc(t.t) + '</b><span>' + esc(t.d) + '</span></div>';
    }).join('');
    return '<div class="wrap eg-page">' +
      '<section class="eg-hero">' +
        '<span class="eg-eyebrow">' + ic('compass') + 'مجال التاريخ · البكالوريا المصرية</span>' +
        '<h1>استكشف <span>مصر</span></h1>' +
        '<p>أشهر آثار مصر كارت كارت: مكانها على الخريطة، اللي بناها وامتى، وحكايتها في سطور. وتحت كل أثر أسئلة <b>«علل»</b> بنفس صيغة الامتحان، ومعاها الإجابة النموذجية — دوس على السؤال تشوفها.</p>' +
        '<div class="eg-stats">' +
          '<span class="eg-stat"><b>' + D.monuments.length + '</b> أثر</span>' +
          '<span class="eg-stat"><b>' + totalQ + '</b> سؤال علل بإجابته</span>' +
          '<span class="eg-stat">' + ic('globe') + ' خريطة مصر بالكامل</span>' +
        '</div>' +
      '</section>' +
      '<div class="eg-formulas">' + formulasHTML() + '</div>' +
      '<div class="eg-filters">' + chips + '</div>' +
      '<div class="eg-grid" id="egGrid">' + D.monuments.map(cardHTML).join('') + '</div>' +
      '<section class="eg-sec">' +
        '<div class="eg-sec-h">' + ic('book') + '<h2>مصطلحات بتتكرر في كل أثر</h2></div>' +
        '<div class="eg-terms">' + terms + '</div>' +
      '</section>' +
      '<p class="eg-note">المحتوى عام لأي طالب ومش مربوط بامتحان سنة معينة، والتواريخ والبنّائين متطابقين مع المصادر الأثرية وملفات اليونسكو. الأرقام تقريبية في التواريخ القديمة، ولو فيه خلاف بين الدارسين بنقول عليه (زي نسبة أبو الهول).</p>' +
      '<p class="eg-credit">Design by A. Essam · <a href="https://amressam.is-a.dev/" target="_blank" rel="noopener noreferrer">amressam.is-a.dev</a></p>' +
    '</div>';
  }

  /* ---------- صفحة الأثر ---------- */
  function whyHTML(m, openAll) {
    return '<div class="eg-why-list">' + m.why.map(function (w, i) {
      return '<div class="eg-why-item' + (openAll ? ' open' : '') + '">' +
        '<button class="eg-why-q" type="button" aria-expanded="' + (openAll ? 'true' : 'false') + '">' +
          '<span class="eg-qbadge">' + (i + 1) + '</span>' +
          '<span>' + esc(w.q) + '</span>' + ic('chev') +
        '</button>' +
        '<div class="eg-why-a"><span class="eg-a-label">' + ic('check') + 'الإجابة النموذجية</span>' +
          '<p>' + esc(w.a) + '</p></div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function detailHTML(m) {
    var openAll = /(\?|&)open=1/.test(location.hash || '');
    var idx = D.monuments.indexOf(m);
    var prev = D.monuments[(idx - 1 + D.monuments.length) % D.monuments.length];
    var next = D.monuments[(idx + 1) % D.monuments.length];
    var facts = m.facts.map(function (f) {
      return '<div class="eg-fact"><span>' + esc(f.k) + '</span><b>' + esc(f.v) + '</b></div>';
    }).join('');
    var terms = (m.terms || []).map(function (t) {
      return '<div class="eg-term"><b>' + esc(t.t) + '</b><span>' + esc(t.d) + '</span></div>';
    }).join('');
    return '<div class="wrap eg-page">' +
      '<a class="eg-back" href="#/egypt">' + ic('arrow') + 'كل الآثار</a>' +
      '<div class="eg-detail-hero">' +
        '<div class="eg-detail-art">' + artSVG(m) +
          '<span class="eg-card-badge">' + esc(kindLabel(m.kind)) + '</span>' +
          (m.unesco && m.unesco.indexOf('تراث عالمي') === 0 ? '<span class="eg-card-unesco">' + ic('star') + 'تراث عالمي</span>' : '') +
        '</div>' +
        '<div class="eg-detail-info">' +
          '<span class="eg-en">' + esc(m.en) + '</span>' +
          '<h1>' + esc(m.name) + '</h1>' +
          '<p>' + esc(m.tagline) + '</p>' +
          '<div class="eg-facts">' + facts + '</div>' +
        '</div>' +
      '</div>' +
      '<section class="eg-sec">' +
        '<div class="eg-sec-h">' + ic('pin') + '<h2>مكانه على الخريطة</h2></div>' +
        '<div class="eg-map-wrap">' +
          '<div class="eg-map">' + mapSVG(m.id) + '</div>' +
          '<div class="eg-map-side">' +
            '<h4>' + esc(m.place.city) + '</h4>' +
            '<p>محافظة ' + esc(m.place.gov) + ' · ' + esc(m.period) + '</p>' +
            '<p>' + esc(m.unesco || '') + '</p>' +
            '<span class="eg-coord">' + m.place.lat.toFixed(4) + '°N, ' + m.place.lon.toFixed(4) + '°E</span>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="eg-sec">' +
        '<div class="eg-sec-h">' + ic('book') + '<h2>حكاية الأثر</h2></div>' +
        '<div class="eg-story">' + m.story.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      '</section>' +
      '<section class="eg-sec">' +
        '<div class="eg-sec-h">' + ic('ask') + '<h2>أسئلة «علل» بإجاباتها</h2>' +
          '<small>' + m.why.length + ' أسئلة · دوس على السؤال</small></div>' +
        whyHTML(m, openAll) +
      '</section>' +
      '<section class="eg-sec">' +
        '<div class="eg-sec-h">' + ic('globe') + '<h2>كلمات لازم تعرفها هنا</h2></div>' +
        '<div class="eg-terms">' + terms + '</div>' +
      '</section>' +
      '<nav class="eg-dnav">' +
        '<a href="#/egypt/' + esc(prev.id) + '"><small>الأثر السابق</small><b>' + esc(prev.name) + '</b></a>' +
        '<a href="#/egypt/' + esc(next.id) + '"><small>الأثر التالي</small><b>' + esc(next.name) + '</b></a>' +
      '</nav>' +
      '<p class="eg-credit">Design by A. Essam · <a href="https://amressam.is-a.dev/" target="_blank" rel="noopener noreferrer">amressam.is-a.dev</a></p>' +
    '</div>';
  }

  /* ---------- التركيب والتفاعل ---------- */
  function wireSection(root) {
    var chips = root.querySelectorAll('.eg-chip');
    var cards = root.querySelectorAll('.eg-card');
    Array.prototype.forEach.call(chips, function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-kind');
        Array.prototype.forEach.call(chips, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        Array.prototype.forEach.call(cards, function (c) {
          c.style.display = (k === 'all' || c.getAttribute('data-kind') === k) ? '' : 'none';
        });
      });
    });
  }

  function wireDetail(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.eg-why-q'), function (b) {
      b.addEventListener('click', function () {
        var item = b.parentNode;
        var open = item.classList.toggle('open');
        b.setAttribute('aria-expanded', String(open));
      });
    });
  }

  function render(host, sub) {
    var id = sub && sub[1] ? decodeURIComponent(sub[1]) : '';
    var m = id ? D.monuments.filter(function (x) { return x.id === id; })[0] : null;
    if (m) {
      host.innerHTML = detailHTML(m);
      wireDetail(host);
      document.title = m.name + ' — استكشف مصر · VoltHub';
    } else {
      host.innerHTML = sectionHTML();
      wireSection(host);
      document.title = 'استكشف مصر — VoltHub';
    }
  }

  window.VHL_EGYPT = { render: render, _map: mapSVG };
})();
