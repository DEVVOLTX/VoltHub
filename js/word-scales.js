/* ============================================================
   VoltHub — سلالم الكلمات (js/word-scales.js)
   ------------------------------------------------------------
   قسم ١  المساعدات والأيقونات
   قسم ٢  بناء كارت السلم
   قسم ٣  البحث
   قسم ٤  النطق (Web Speech)
   قسم ٥  التشغيل
   البيانات في data/word-scales.js — الملف ده للعرض بس.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- قسم ١: المساعدات والأيقونات ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.6 15.6 20 20"/>',
    speaker: '<path d="M4.5 9.5h3L12 5.5v13L7.5 14.5h-3z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    thermo: '<path d="M10 13.6V5.4a2 2 0 1 1 4 0v8.2a4.4 4.4 0 1 1-4 0z"/><path d="M12 9.6v5.2"/>',
    cloud: '<path d="M7.4 18.2a4.2 4.2 0 0 1-.4-8.4 5.2 5.2 0 0 1 10-1.2 3.8 3.8 0 0 1 .6 7.5"/>',
    rain: '<path d="M7.6 14.4a4 4 0 0 1-.4-8 5 5 0 0 1 9.6-1.1 3.6 3.6 0 0 1 .6 7.1"/><path d="M8.4 17.2l-1 3M12 17.2l-1 3M15.6 17.2l-1 3"/>',
    sprout: '<path d="M12 20v-6.4"/><path d="M12 13.6C12 10.4 9.6 8.6 6 8.6c0 3.2 2.4 5 6 5z"/><path d="M12 13.6c0-3.6 2.6-5.6 6.4-5.6 0 3.6-2.6 5.6-6.4 5.6z"/>',
    person: '<circle cx="12" cy="7.6" r="3.4"/><path d="M5.6 20c.6-3.6 3.2-5.6 6.4-5.6s5.8 2 6.4 5.6"/>',
    expand: '<path d="M9.6 4.4H4.4v5.2M14.4 4.4h5.2v5.2M19.6 14.4v5.2h-5.2M9.6 19.6H4.4v-5.2"/><path d="M4.4 4.4l4.4 4.4M19.6 4.4l-4.4 4.4M19.6 19.6l-4.4-4.4M4.4 19.6l4.4-4.4"/>',
    question: '<circle cx="12" cy="12" r="8.4"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.4"/><path d="M12 17.2h.01"/>',
    flame: '<path d="M12 3.4c3.2 3.4 5.4 5.8 5.4 9a5.4 5.4 0 0 1-10.8 0c0-1.8.8-3.2 2-4.6.4 1.4 1 2 1.8 2.2.6-2.2.8-4.2 1.6-6.6z"/>',
    gauge: '<path d="M4.4 16.6a7.6 7.6 0 1 1 15.2 0"/><path d="M12 16.6l4-5.4"/><circle cx="12" cy="16.6" r="1.4"/>',
    tag: '<path d="M4.6 11.4V5.4a.8.8 0 0 1 .8-.8h6l8.4 8.4a1.2 1.2 0 0 1 0 1.7l-4.9 4.9a1.2 1.2 0 0 1-1.7 0z"/><circle cx="8.2" cy="8.2" r="1.2"/>',
    bolt: '<path d="M13.7 2.4 5.4 13.4h4.9L9.6 21.6 18.6 10.6h-5z" fill="currentColor" stroke="none"/>',
    layers: '<path d="M12 3.4 20 8l-8 4.6L4 8z"/><path d="M4 12.4 12 17l8-4.6"/><path d="M4 16.6 12 21.2l8-4.6"/>',
    book: '<path d="M4.6 5.4A2 2 0 0 1 6.6 3.4H19v15.2H6.6a2 2 0 0 0-2 2z"/><path d="M4.6 18.6A2 2 0 0 1 6.6 16.6H19"/>',
    pen: '<path d="M15.4 4.6l4 4L8.8 19.2l-4.6 1 1-4.6z"/><path d="M13.6 6.4l4 4"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (IC[name] || '') + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function rgba(hex, a) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  var DATA = window.VH_SCALES || { scales: [] };
  var SCALES = DATA.scales || [];

  /* ---------- قسم ٢: بناء كارت السلم ---------- */
  function railColors(sc) {
    return sc.steps.map(function (s) { return s.c; });
  }
  function rails(sc) {
    var cs = railColors(sc);
    return {
      v: 'linear-gradient(180deg,' + cs.join(',') + ')',
      h: 'linear-gradient(270deg,' + cs.join(',') + ')'
    };
  }

  function degHTML(step, i) {
    return '<div class="deg" style="--c:' + esc(step.c) + ';--cbg:' + rgba(step.c, .16) + '">' +
      '<span class="d-num">' + toAr(i + 1) + '</span>' +
      '<span class="d-word"><b>' + esc(step.w) + '</b><i>' + esc(step.ipa || '') + '</i></span>' +
      '<span class="d-ar"><span>' + esc(step.ar) + '</span>' + esc(step.pr) + '</span>' +
      '<button class="say" type="button" data-say="' + esc(step.w) + '" aria-label="اسمع ' + esc(step.w) + '">' +
        icon('speaker') + '</button>' +
      '</div>';
  }

  function scaleHTML(sc) {
    var r = rails(sc);
    return '<article class="scale" data-id="' + esc(sc.id) + '" style="--rail:' + r.h + '">' +
      '<div class="s-head">' +
        '<span class="s-ico">' + icon(sc.icon || 'layers') + '</span>' +
        '<span class="s-tt"><h2>' + esc(sc.title) + '</h2><span class="en">' + esc(sc.en) + '</span></span>' +
        '<span class="s-n">' + toAr(sc.steps.length) + ' درجات</span>' +
      '</div>' +
      '<div class="axis">' +
        '<div class="axis-bar" style="background:' + r.h + '"></div>' +
        '<div class="axis-lbl"><span>' + esc(sc.low) + '</span><span class="hi">' + esc(sc.high) + '</span></div>' +
      '</div>' +
      '<div class="ladder" style="--rail:' + r.v + '">' +
        sc.steps.map(degHTML).join('') +
      '</div>' +
      '</article>';
  }

  function render() {
    var grid = $('#grid');
    if (!grid) return;
    grid.innerHTML = SCALES.map(scaleHTML).join('');
    var words = SCALES.reduce(function (a, s) { return a + s.steps.length; }, 0);
    var w = $('#wordTotal'); if (w) w.textContent = toAr(words);
    var c = $('#scaleTotal'); if (c) c.textContent = toAr(SCALES.length);
    var cnt = $('#count');
    if (cnt) cnt.innerHTML = '<b>' + toAr(SCALES.length) + '</b> سلم · <b>' + toAr(words) + '</b> كلمة';
  }

  /* ---------- قسم ٣: البحث ---------- */
  var HAY = {};
  SCALES.forEach(function (sc) {
    var parts = [sc.title, sc.en, sc.low, sc.high];
    sc.steps.forEach(function (s) { parts.push(s.w, s.ar, s.pr); });
    HAY[sc.id] = parts.join(' ').toLowerCase();
  });

  function filter(q) {
    var qRaw = String(q || '').trim();
    var grid = $('#grid'), empty = $('#empty'), shown = 0;
    /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
    var hitIds = null;
    if (qRaw) {
      hitIds = {};
      VHNorm.filter(Array.prototype.slice.call(grid.children), qRaw, function (card) {
        return HAY[card.getAttribute('data-id')] || '';
      }).items.forEach(function (card) { hitIds[card.getAttribute('data-id')] = 1; });
    }
    Array.prototype.forEach.call(grid.children, function (card) {
      var hit = !qRaw || hitIds[card.getAttribute('data-id')];
      card.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    if (empty) empty.style.display = shown ? 'none' : 'block';
    var cnt = $('#count');
    if (cnt) cnt.innerHTML = qRaw ? 'نتيجة <b>' + toAr(shown) + '</b>' : '<b>' + toAr(SCALES.length) + '</b> سلم';
  }

  /* ---------- قسم ٤: النطق ---------- */
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices() || [];
    var en = vs.filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    voice = en.find(function (v) { return /google us english|samantha|en-us/i.test(v.name + ' ' + v.lang); }) || en[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function say(text, btn) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    if (voice) u.voice = voice;
    if (btn) {
      btn.classList.add('is-on');
      u.onend = u.onerror = function () { btn.classList.remove('is-on'); };
    }
    speechSynthesis.speak(u);
  }

  /* ---------- قسم ٥: التشغيل ---------- */
  function boot() {
    render();

    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-say]');
      if (b) { say(b.getAttribute('data-say'), b); }
    });

    var input = $('#q');
    if (input) input.addEventListener('input', function () { filter(input.value); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
