/* ============================================================
   VoltHub — js/physics-cards.js
   بترسم قسم «بطاقات القوانين» جوه مسار الفيزياء (مجال الطالب).
   الداتا في data/physics-cards.js — الأشكال كلها SVG مرسومة هنا بالكود،
   مفيش صورة منقولة من أي حد. الهوك في js/app.js: renderSubjectOpen.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.VOLTHUB_PHYS_CARDS;
  if (!DATA || !DATA.groups) return;

  /* ---------- أدوات صغيرة ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* أرقام عربية-هندية زي باقي الموقع */
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  /* ---------- أدوات الـ SVG ---------- */
  var uid = 0;

  function mk(id, color) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse">' +
      '<path d="M0 0 L10 5 L0 10 Z" fill="' + color + '"/></marker>';
  }
  function fig(build) {
    uid++;
    var id = 'pc' + uid;
    var m = { c: 'url(#' + id + 'c)', p: 'url(#' + id + 'p)', w: 'url(#' + id + 'w)' };
    return '<svg class="pc-fig" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
      '<defs>' + mk(id + 'c', '#00d4e8') + mk(id + 'p', '#a78bfa') + mk(id + 'w', '#cfc9ea') + '</defs>' +
      build(m) + '</svg>';
  }
  function L(x1, y1, x2, y2, c) { return '<line class="' + (c || 'ln') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
  function A(m, x1, y1, x2, y2, c) { c = c || 'c'; return '<line class="arr-' + c + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="' + m[c] + '"/>'; }
  function TX(x, y, s, c, anchor) { return '<text class="t' + (c ? ' ' + c : '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function BX(x, y, w, h, c) { return '<rect class="' + (c || 'obj') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/>'; }
  function DOT(cx, cy, r, c) { return '<circle class="' + (c || 'obj') + '" cx="' + cx + '" cy="' + cy + '" r="' + (r || 4) + '"/>'; }
  function P(d, c) { return '<path class="' + (c || 'ln') + '" d="' + d + '"/>'; }
  function arc(cx, cy, r, a1, a2, c) {
    var pt = function (a) { return [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; };
    var p1 = pt(a1), p2 = pt(a2), large = Math.abs(a2 - a1) > 180 ? 1 : 0, sweep = a2 > a1 ? 1 : 0;
    return P('M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' ' + sweep + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1), c || 'dsh');
  }
  function bracket(x1, y1, x2, y2, c) {
    var t = 4, d = '';
    d += 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2;
    if (y1 === y2) { d += ' M' + x1 + ' ' + (y1 - t) + ' L' + x1 + ' ' + (y1 + t) + ' M' + x2 + ' ' + (y2 - t) + ' L' + x2 + ' ' + (y2 + t); }
    else { d += ' M' + (x1 - t) + ' ' + y1 + ' L' + (x1 + t) + ' ' + y1 + ' M' + (x2 - t) + ' ' + y2 + ' L' + (x2 + t) + ' ' + y2; }
    return P(d, c || 'brk');
  }
  function ground(y, x1, x2) { return L(x1 || 18, y, x2 || 302, y, 'grd'); }
  function wavePath(x0, x1, ymid, amp, lambda) {
    var d = '', first = true;
    for (var x = x0; x <= x1; x += 2) {
      var y = ymid - amp * Math.sin((x - x0) / lambda * Math.PI * 2);
      d += (first ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      first = false;
    }
    return d;
  }

  /* ---------- الأشكال ---------- */
  var FIG = {
    /* محصلة سرعتين متعامدتين */
    vecSum: function () {
      return fig(function (m) {
        return ground(130, 40, 250) +
          A(m, 75, 125, 205, 125, 'p') + TX(140, 142, 'v₁') +
          A(m, 75, 125, 75, 45, 'p') + TX(60, 88, 'v₂') +
          L(205, 125, 205, 45, 'dsh') + L(75, 45, 205, 45, 'dsh') +
          A(m, 75, 125, 205, 45, 'c') + TX(158, 74, 'v', 'tb') +
          P('M89 125 L89 111 L75 111', 'ln') + DOT(75, 125, 3.4);
      });
    },
    /* مركبتا السرعة */
    vecComp: function () {
      return fig(function (m) {
        return A(m, 60, 125, 215, 55, 'c') + TX(196, 48, 'v', 'tb') +
          A(m, 60, 125, 215, 125, 'p') + TX(140, 142, 'vₓ') +
          A(m, 215, 125, 215, 55, 'p') + TX(232, 94, 'v_y') +
          L(215, 125, 215, 55, 'dsh') + L(60, 125, 215, 125, 'dsh') +
          arc(60, 125, 44, 0, -24.3, 'ln') + TX(104, 114, 'θ') +
          P('M60 125 L74 125', 'dsh');
      });
    },
    /* السرعة النسبية بين جسمين */
    relVel: function () {
      return fig(function (m) {
        return ground(128, 30, 290) + ground(80, 30, 290) +
          BX(58, 96, 52, 22) + DOT(70, 122, 5, 'whl') + DOT(98, 122, 5, 'whl') + TX(84, 111, 'A', 'tb') +
          A(m, 112, 107, 190, 107, 'p') + TX(152, 98, 'v_A') +
          BX(158, 50, 52, 22) + DOT(170, 76, 5, 'whl') + DOT(198, 76, 5, 'whl') + TX(184, 65, 'B', 'tb') +
          A(m, 212, 61, 288, 61, 'c') + TX(250, 52, 'v_B') +
          A(m, 84, 148, 250, 148, 'w') + TX(167, 143, 'v_AB');
      });
    },
    /* عبور النهر: مركبة عمودية + تيار */
    boat: function () {
      return fig(function (m) {
        return ground(44, 20, 300) + ground(124, 20, 300) +
          BX(44, 112, 26, 12) +
          A(m, 57, 112, 57, 54, 'p') + TX(76, 86, 'v₁') +
          A(m, 72, 118, 168, 118, 'p') + TX(122, 134, 'v₂') +
          A(m, 57, 112, 176, 50, 'c') + TX(146, 76, 'v', 'tb') +
          arc(57, 112, 38, -88, -38, 'ln') + TX(94, 96, 'φ');
      });
    },
    /* انحراف المركب والإزاحة الكلية */
    boatDrift: function () {
      return fig(function (m) {
        return ground(40, 46, 300) + ground(120, 46, 300) +
          BX(44, 108, 24, 12) +
          A(m, 56, 108, 56, 46, 'p') + TX(43, 80, 'v₁') +
          bracket(56, 132, 200, 132, 'brk') + TX(128, 147, 'd') +
          L(56, 120, 200, 120, 'dsh') +
          A(m, 56, 108, 200, 46, 'c') + TX(150, 74, 's', 'tb') +
          bracket(36, 40, 36, 120, 'brk') + TX(24, 84, 'w');
      });
    },
    /* المدفوع أفقيًا */
    projH: function (v) {
      return fig(function (m) {
        var xc = v === 'x' ? 'brk-c' : 'brk', yc = v === 'y' ? 'brk-c' : 'brk';
        return L(34, 55, 108, 55, 'grd') + L(34, 55, 34, 130, 'ln') + ground(130, 18, 300) +
          DOT(110, 55, 4.4) +
          P('M110 55 Q 212 55 286 128', 'dsh') +
          A(m, 116, 55, 164, 55, 'c') + TX(140, 45, 'v₀') +
          bracket(110, 144, 286, 144, xc) + TX(198, 158, 'x') +
          bracket(300, 55, 300, 128, yc) + TX(310, 92, 'y');
      });
    },
    /* المدفوع بزاوية */
    projAng: function (v) {
      return fig(function (m) {
        var rc = v === 'R' ? 'brk-c' : 'brk';
        var extra = '';
        if (v === 'x') extra = A(m, 200, 130, 252, 130, 'c') + TX(226, 122, 'x');
        if (v === 'y') extra = bracket(196, 62, 196, 130, 'brk-c') + TX(186, 96, 'y');
        return ground(130, 18, 300) +
          A(m, 45, 130, 104, 82, 'c') + TX(58, 72, 'v₀') +
          P('M45 130 Q 160 -26 275 130', 'dsh') +
          arc(45, 130, 40, 0, -40.4, 'ln') + TX(84, 122, 'θ') +
          L(160, 52, 160, 130, 'dsh') +
          bracket(45, 144, 275, 144, rc) + TX(160, 158, 'R') + extra;
      });
    },
    /* الحركة الدائرية */
    circle: function (v) {
      return fig(function (m) {
        var s = '<circle class="dsh" cx="160" cy="82" r="48"/>' + DOT(160, 82, 3.4, 'ln') +
          L(160, 82, 160, 34, 'dsh') + TX(171, 60, 'r') +
          A(m, 160, 34, 228, 34, 'c') + TX(206, 25, 'v', 'tb');
        s += arc(160, 82, 24, 196, 330, 'ln') + TX(160, 108, 'ω');
        if (v === 'omega') s += TX(160, 24, 'دورة كاملة = ٢π راديان');
        return s;
      });
    },
    /* البندول المخروطي */
    conical: function () {
      return fig(function (m) {
        return '<ellipse class="dsh" cx="160" cy="106" rx="62" ry="16"/>' +
          L(160, 28, 222, 100, 'ln') + L(160, 106, 222, 100, 'dsh') +
          A(m, 160, 28, 160, 96, 'dsh') +
          DOT(222, 100, 5.2) + DOT(160, 28, 3.4, 'ln') +
          arc(160, 28, 40, 90, 48.6, 'ln') + TX(190, 66, 'θ') +
          TX(190, 122, 'r') +
          A(m, 228, 104, 262, 112, 'c') + TX(252, 96, 'v', 'tb');
      });
    },
    /* أقل سرعة عند قمة دايرة رأسية */
    vTop: function () {
      return fig(function (m) {
        return '<circle class="dsh" cx="160" cy="86" r="48"/>' + DOT(160, 86, 3.4, 'ln') +
          L(160, 86, 160, 38, 'dsh') + TX(172, 64, 'r') +
          DOT(160, 38, 5) +
          A(m, 168, 44, 240, 44, 'c') + TX(204, 32, 'v_min') +
          A(m, 160, 46, 160, 78, 'p') + TX(140, 66, 'mg');
      });
    },
    /* المدار الدائري */
    orbit: function () {
      return fig(function (m) {
        return '<circle class="dsh" cx="160" cy="86" r="64"/>' +
          DOT(160, 86, 18, 'plt') + TX(160, 90, 'M', 'tb') +
          DOT(224, 86, 5) +
          L(160, 86, 224, 86, 'dsh') + TX(192, 79, 'r') +
          A(m, 224, 86, 224, 34, 'c') + TX(238, 58, 'v', 'tb');
      });
    },
    /* كبلر الثاني */
    kepler: function () {
      return fig(function (m) {
        return '<ellipse class="dsh" cx="170" cy="86" rx="110" ry="50"/>' +
          '<circle class="plt" cx="72" cy="86" r="9"/>' +
          L(72, 86, 280, 86, 'dsh') + TX(190, 78, 'r₂') +
          TX(52, 72, 'r₁') +
          DOT(60, 86, 4.6) + DOT(280, 86, 4.6) +
          A(m, 60, 78, 60, 44, 'c') + TX(44, 58, 'v₁') +
          A(m, 280, 94, 280, 128, 'c') + TX(296, 112, 'v₂');
      });
    },
    /* نابض: خطي أفقي / رأسي */
    spring: function (v) {
      return fig(function (m) {
        if (v === 'vert') {
          var coil = '', i;
          for (i = 0; i < 7; i++) coil += 'L' + (i % 2 ? 178 : 142) + ' ' + (38 + i * 5);
          return L(122, 28, 198, 28, 'grd') +
            P('M160 28 L160 34 ' + coil + ' L160 74', 'ln') +
            BX(136, 74, 48, 26) + TX(160, 91, 'm', 'tb') +
            A(m, 160, 104, 160, 136, 'p') + TX(178, 124, 'mg') +
            A(m, 118, 100, 118, 68, 'c') + TX(106, 86, 'F') +
            L(136, 70, 190, 70, 'dsh') + TX(210, 74, 'x\u2080');
        }
        var d = 'M34 82 L52 82', i;
        for (i = 1; i <= 8; i++) d += 'L' + (52 + i * 10.5) + ' ' + (i % 2 ? 72 : 92);
        return L(34, 52, 34, 112, 'grd') + P(d + ' L156 82', 'ln') +
          BX(156, 68, 44, 26) + TX(178, 85, 'm', 'tb') +
          A(m, 200, 112, 248, 112, 'p') + TX(224, 128, 'x') +
          A(m, 220, 44, 178, 44, 'c') + TX(240, 48, 'F', 'tb');
      });
    },
    /* بندول: مركبة مماسية / زاوية صغيرة / تردد */
    pendulum: function (v) {
      return fig(function (m) {
        var big = (v === 'small' || v === 'freq');
        var bobX = big ? 194 : 222;
        var bobY = big ? 118 : 106;
        var ang = Math.atan2(bobY - 26, bobX - 160) * 180 / Math.PI;
        var s = L(116, 24, 204, 24, 'grd') + DOT(160, 26, 4.4, 'ln') +
          L(160, 26, bobX, bobY, 'ln') + DOT(bobX, bobY, 7) +
          L(160, 26, 160, 144, 'dsh') +
          arc(160, 26, 38, 90, ang, 'ln') + TX(168, 78, 'θ');
        if (v === 'comp') {
          s += A(m, bobX, bobY, bobX, bobY + 38, 'p') + TX(bobX + 18, bobY + 32, 'mg') +
            A(m, bobX, bobY, bobX - 32, bobY + 24, 'c') + TX(bobX - 44, bobY + 36, 'F');
        } else if (v === 'small') {
          s += TX(196, 66, 'L') + A(m, 160, 140, bobX, 140, 'p') + TX(178, 154, 'x');
        } else {
          s += TX(198, 72, 'L') + A(m, 144, 118, 144, 148, 'p') + TX(130, 138, 'g');
        }
        return s;
      });
    },
    /* كتلة على نابض أفقي (تردد) */
    springMass: function () {
      return fig(function (m) {
        var d = 'M40 82 L58 82', i;
        for (i = 1; i <= 8; i++) d += 'L' + (58 + i * 10) + ' ' + (i % 2 ? 72 : 92);
        return L(40, 52, 40, 112, 'grd') + P(d + ' L156 82', 'ln') +
          BX(156, 66, 50, 30) + TX(181, 85, 'm', 'tb') +
          TX(112, 60, 'k') +
          A(m, 206, 81, 254, 81, 'c') + TX(232, 98, 'v', 'tb');
      });
    },
    /* موجة: زمن دوري / طول موجي */
    wave: function (v) {
      return fig(function (m) {
        var lam = 72;
        return ground(126, 30, 296) +
          P(wavePath(40, 288, 84, 30, lam), 'wv') +
          L(58, 84, 58, 126, 'dsh') + L(130, 84, 130, 126, 'dsh') +
          bracket(58, 40, 130, 40, v === 'T' ? 'brk-c' : 'brk') +
          TX(94, 33, v === 'T' ? 'T' : 'λ') +
          A(m, 250, 48, 296, 48, 'c') + TX(272, 41, 'v');
      });
    },
    /* مصدرين والنقطة P */
    sources: function (v) {
      return fig(function (m) {
        var s = '';
        [12, 21, 30].forEach(function (r) {
          s += '<circle class="ring' + (v ? ' ring-' + v : '') + '" cx="110" cy="104" r="' + r + '"/>';
          s += '<circle class="ring' + (v ? ' ring-' + v : '') + '" cx="156" cy="104" r="' + r + '"/>';
        });
        s += DOT(110, 104, 4.4) + DOT(156, 104, 4.4) +
          TX(110, 142, 'S₁') + TX(156, 142, 'S₂') +
          L(110, 104, 268, 44, 'ln') + L(156, 104, 268, 44, 'dsh') +
          DOT(268, 44, 4.6, 'hl') + TX(288, 38, 'P', 'tb') +
          TX(196, 62, 'Δd');
        if (v === 'c') s += TX(240, 24, 'قمة + قمة', 'ok');
        if (v === 'd') s += TX(240, 24, 'قمة + قاع', 'bad');
        return s;
      });
    },
    /* شقّان ويونج */
    slits: function () {
      return fig(function (m) {
        return P('M24 80 L56 80', 'ln') + A(m, 56, 80, 80, 80, 'c') +
          L(84, 30, 84, 64, 'grd') + L(84, 72, 84, 88, 'grd') + L(84, 96, 84, 134, 'grd') +
          DOT(84, 68, 2.8, 'hl') + DOT(84, 92, 2.8, 'hl') +
          L(84, 80, 276, 80, 'dsh') +
          L(84, 68, 274, 58, 'dsh') + L(84, 92, 274, 58, 'dsh') +
          L(274, 28, 274, 136, 'grd') +
          [36, 58, 80, 102, 124].map(function (y, i) { return L(271, y, 277, y, i === 1 || i === 2 ? 'hl' : 'ln'); }).join('') +
          arc(84, 68, 62, 0, -3.6, 'ln') + TX(152, 64, 'θ') +
          bracket(104, 68, 104, 92, 'brk') + TX(118, 84, 'd') +
          bracket(84, 150, 274, 150, 'brk') + TX(180, 159, 'D') +
          bracket(290, 58, 290, 80, 'brk-c') + TX(302, 72, 'x');
      });
    },
    /* كمية التحرك */
    momentum: function () {
      return fig(function (m) {
        return ground(120, 26, 296) +
          BX(120, 90, 62, 26) + DOT(136, 120, 5, 'whl') + DOT(166, 120, 5, 'whl') + TX(151, 107, 'm', 'tb') +
          A(m, 188, 103, 258, 103, 'p') + TX(222, 94, 'v') +
          A(m, 120, 62, 214, 62, 'c') + TX(166, 52, 'p', 'tb');
      });
    },
    /* الدفع */
    impulse: function () {
      return fig(function (m) {
        return ground(126, 26, 296) +
          BX(122, 96, 62, 26) + DOT(138, 126, 5, 'whl') + DOT(168, 126, 5, 'whl') + TX(153, 113, 'm', 'tb') +
          A(m, 90, 108, 118, 108, 'c') + TX(76, 100, 'F', 'tb') +
          bracket(90, 138, 122, 138, 'brk') + TX(106, 152, 'Δt') +
          A(m, 190, 82, 262, 82, 'p') + TX(226, 73, 'Δp');
      });
    },
    /* التغير في كمية التحرك */
    deltaP: function () {
      return fig(function (m) {
        return ground(130, 26, 296) +
          BX(58, 100, 54, 24) + DOT(72, 128, 4.6, 'whl') + DOT(98, 128, 4.6, 'whl') + TX(85, 116, 'm', 'tb') +
          A(m, 116, 111, 158, 111, 'w') + TX(136, 100, 'v_i') +
          BX(184, 100, 54, 24) + DOT(198, 128, 4.6, 'whl') + DOT(224, 128, 4.6, 'whl') + TX(211, 116, 'm', 'tb') +
          A(m, 242, 111, 288, 111, 'c') + TX(264, 100, 'v_f') +
          A(m, 150, 60, 240, 60, 'p') + TX(196, 50, 'Δp', 'tb');
      });
    },
    /* تصادم (حفظ كمية الحركة) */
    collision: function () {
      return fig(function (m) {
        return ground(76, 26, 296) + ground(140, 26, 296) +
          BX(56, 48, 52, 24) + TX(82, 64, 'm₁', 'tb') + A(m, 112, 60, 156, 60, 'p') + TX(134, 50, 'v₁') +
          BX(206, 48, 52, 24) + TX(232, 64, 'm₂', 'tb') + A(m, 262, 60, 292, 60, 'w') + TX(276, 50, 'v₂') +
          BX(56, 112, 52, 24) + TX(82, 128, 'm₁', 'tb') + A(m, 112, 124, 146, 124, 'c') + TX(128, 114, "v₁′") +
          BX(206, 112, 52, 24) + TX(232, 128, 'm₂', 'tb') + A(m, 262, 124, 292, 124, 'c') + TX(276, 114, "v₂′");
      });
    },
    /* انفجار أو ارتداد */
    explosion: function () {
      return fig(function (m) {
        return ground(126, 26, 296) +
          BX(112, 100, 44, 24) + TX(134, 116, 'A', 'tb') +
          BX(168, 100, 44, 24) + TX(190, 116, 'B', 'tb') +
          A(m, 112, 112, 48, 112, 'p') + TX(72, 100, 'p_A') +
          A(m, 212, 112, 276, 112, 'p') + TX(250, 100, 'p_B') +
          TX(160, 146, 'من السكون: p_A + p_B = 0');
      });
    },
    /* التصادم بالالتصاق */
    collisionStick: function () {
      return fig(function (m) {
        return ground(126, 26, 296) +
          BX(56, 48, 50, 24) + TX(81, 64, 'm₁', 'tb') + A(m, 108, 60, 150, 60, 'p') + TX(130, 50, 'v₁') +
          BX(196, 48, 50, 24) + TX(221, 64, 'm₂', 'tb') + A(m, 248, 60, 284, 60, 'w') + TX(268, 50, 'v₂') +
          BX(112, 100, 92, 24) + TX(158, 116, 'm₁ + m₂', 'tb') +
          A(m, 208, 112, 268, 112, 'c') + TX(238, 102, "v′");
      });
    },
    /* دوبلر */
    doppler: function () {
      return fig(function (m) {
        return [14, 26, 38, 50].map(function (r) {
          return '<circle class="ring" cx="112" cy="84" r="' + r + '"/>';
        }).join('') +
          DOT(112, 84, 6.4) + TX(112, 118, 'S', 'tb') +
          A(m, 112, 130, 158, 130, 'p') + TX(134, 145, 'v_s') +
          DOT(272, 84, 7, 'hl') + TX(272, 118, 'O', 'tb') +
          A(m, 272, 130, 226, 130, 'c') + TX(250, 145, 'v_o');
      });
    }
  };

  function figure(card) {
    var f = FIG[card.fig];
    if (!f) return '';
    return '<div class="pc-figwrap">' + f(card.figVariant) + '</div>';
  }

  /* ---------- كارت واحد ---------- */
  function cardHTML(c) {
    var eq = (c.formulas || []).map(function (f) {
      return '<div class="pc-eq-line">' +
        (f.l ? '<span class="pc-eq-l">' + esc(f.l) + '</span>' : '') +
        '<span class="pc-eq-v" dir="ltr">' + f.h + '</span></div>';
    }).join('');
    var syms = (c.syms || []).map(function (s) {
      return '<li><i dir="ltr">' + s[0] + '</i><span>' + esc(s[1]) + '</span><em dir="ltr">' + esc(s[2]) + '</em></li>';
    }).join('');
    return '<article class="pc-card" data-g="' + c.group + '">' +
      '<div class="pc-c-top">' +
      '<span class="pc-n">' + ar(c.n) + '</span>' +
      '<div class="pc-tt"><b>' + esc(c.ar) + '</b><small dir="ltr">' + esc(c.en) + '</small></div>' +
      '</div>' +
      figure(c) +
      '<p class="pc-say">' + esc(c.say) + '</p>' +
      '<div class="pc-eq">' + eq + '</div>' +
      (c.unit ? '<div class="pc-unit"><span>الوحدة</span><b dir="ltr">' + esc(c.unit) + '</b></div>' : '') +
      (c.cond ? '<p class="pc-cond">' + esc(c.cond) + '</p>' : '') +
      (syms ? '<ul class="pc-syms">' + syms + '</ul>' : '') +
      '<div class="pc-foot"><span class="pc-lesson">الدرس ' + esc(c.lesson) + '</span>' +
      (c.derived ? '<span class="pc-tag">صيغة مشتقة</span>' : '') + '</div>' +
      '</article>';
  }

  /* ---------- القسم كله ---------- */
  var total = 0, figKeys = {};
  DATA.groups.forEach(function (g) {
    total += g.cards.length;
    g.cards.forEach(function (c) { figKeys[c.fig] = 1; });
  });
  var nFigs = Object.keys(figKeys).length;

  function shellHTML() {
    var chips = '<button class="pc-chip on" type="button" data-g="all">كل البطاقات <b>' + ar(total) + '</b></button>';
    var grid = '';
    DATA.groups.forEach(function (g) {
      chips += '<button class="pc-chip" type="button" data-g="' + g.id + '">' + esc(g.name) + ' <b>' + ar(g.cards.length) + '</b></button>';
      grid += '<div class="pc-group" data-g="' + g.id + '">' +
        '<div class="pc-group-head"><h4>' + esc(g.name) + ' <span dir="ltr">' + esc(g.sym) + '</span></h4>' +
        '<span class="pc-group-unit">الوحدة: <b dir="ltr">' + esc(g.unit) + '</b></span></div>' +
        (g.note ? '<p class="pc-group-note">' + esc(g.note) + '</p>' : '') +
        '<div class="pc-grid">' +
        g.cards.map(function (c) { c.group = g.id; return cardHTML(c); }).join('') +
        '</div></div>';
    });
    return '<section class="pc" id="physCards" aria-labelledby="pcTitle">' +
      '<div class="pc-head">' +
      '<span class="pc-eyebrow"><span class="pc-dot"></span> مسار الفيزياء · بطاقات القوانين</span>' +
      '<button class="pc-toggle" type="button" aria-expanded="true">اطوي البطاقات</button>' +
      '<h3 id="pcTitle">' + ar(total) + ' قانون في ' + ar(DATA.groups.length) + ' مجموعات — بالشكل والوحدة ورموز القياس</h3>' +
      '<p class="pc-sub">' + esc(DATA.intro || '') + '</p>' +
      '<div class="pc-stats"><span><b>' + ar(total) + '</b> بطاقة</span><span><b>' + ar(DATA.groups.length) + '</b> مجموعات</span><span><b>' + ar(nFigs) + '</b> شكل</span></div>' +
      '</div>' +
      '<div class="pc-chips">' + chips + '</div>' +
      '<div class="pc-body">' + grid + '</div>' +
      '<p class="pc-note">القوانين والوحدات مكتوبة على أساس كتاب الوزارة، والكتاب هو المرجع النهائي في الرموز والاتفاق. الأشكال رسم توضيحي مبسّط مش رسم هندسي دقيق.</p>' +
      '</section>';
  }

  /* ---------- الفلترة ---------- */
  function applyFilter(section, g) {
    section.querySelectorAll('.pc-chip').forEach(function (b) { b.classList.toggle('on', b.dataset.g === g); });
    section.querySelectorAll('.pc-group').forEach(function (el) { el.hidden = (g !== 'all' && el.dataset.g !== g); });
  }

  if (!window.__pcWired) {
    window.__pcWired = true;
    document.addEventListener('click', function (e) {
      var tg = e.target && e.target.closest ? e.target.closest('.pc-toggle') : null;
      if (tg) {
        var box = tg.closest('.pc');
        if (!box) return;
        var closed = box.classList.toggle('is-closed');
        tg.setAttribute('aria-expanded', closed ? 'false' : 'true');
        tg.textContent = closed ? 'افتح البطاقات (' + ar(total) + ')' : 'اطوي البطاقات';
        return;
      }
      var chip = e.target && e.target.closest ? e.target.closest('.pc-chip') : null;
      if (!chip) return;
      var sec = chip.closest('.pc');
      if (!sec) return;
      applyFilter(sec, chip.dataset.g);
    });
  }

  /* ---------- الهوك اللي app.js بينده ---------- */
  window.VOLTHUB_PHYS = {
    version: '2026-12-23',
    count: total,
    /* بيتنده من renderSubjectOpen — بيرجّع HTML أو سلسلة فاضية */
    slotHTML: function (f, idx) {
      if (!f || f.id !== 'student' || typeof idx !== 'number') return '';
      var ph = (f.phases || [])[idx];
      if (!ph || String(ph.title || '').indexOf('الفيزياء') !== 0) return '';
      return shellHTML();
    }
  };
})();
