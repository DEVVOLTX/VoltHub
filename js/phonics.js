/* ============================================================
   VoltHub — الفونكس (js/phonics.js)
   ------------------------------------------------------------
   قسم ١  المساعدات والأيقونات
   قسم ٢  الحالة والتخزين (المواضيع اللي خلصت)
   قسم ٣  بناء فهرس المواضيع
   قسم ٤  بناء صفحة الموضوع
   قسم ٥  البحث
   قسم ٦  التوجيه بالهاش (#/t/<id>)
   قسم ٧  النطق (Web Speech)
   قسم ٨  التشغيل
   البيانات كلها في data/phonics.js — الملف ده للعرض بس.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- قسم ١: المساعدات والأيقونات ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.6 15.6 20 20"/>',
    back: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    prev: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    check: '<path d="M5 12.5 9.6 17 19 7.5"/>',
    speaker: '<path d="M4.5 9.5h3L12 5.5v13L7.5 14.5h-3z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    bulb: '<path d="M9.2 16.6h5.6"/><path d="M10 19.4h4"/><path d="M12 3.6a5.4 5.4 0 0 0-3.2 9.8c.5.4.8 1 .8 1.6h4.8c0-.6.3-1.2.8-1.6A5.4 5.4 0 0 0 12 3.6z"/>',
    book: '<path d="M4.6 5.4A2 2 0 0 1 6.6 3.4H19v15.2H6.6a2 2 0 0 0-2 2z"/><path d="M4.6 18.6A2 2 0 0 1 6.6 16.6H19"/>',
    bolt: '<path d="M13.7 2.4 5.4 13.4h4.9L9.6 21.6 18.6 10.6h-5z" fill="currentColor" stroke="none"/>',
    layers: '<path d="M12 3.4 20 8l-8 4.6L4 8z"/><path d="M4 12.4 12 17l8-4.6"/><path d="M4 16.6 12 21.2l8-4.6"/>',
    waves: '<path d="M3 12h2.5l2-5.5 3 11 2.5-7 2 3.5H21"/>'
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
  function $(sel, root) { return (root || document).querySelector(sel); }
  var DATA = window.VH_PHONICS || { topics: [] };
  var TOPICS = DATA.topics || [];
  var BY_ID = {};
  TOPICS.forEach(function (t) { BY_ID[t.id] = t; });

  /* ---------- قسم ٢: الحالة والتخزين ---------- */
  var KEY = 'vh_phonics_done_v1';
  var done = {};
  try {
    (JSON.parse(localStorage.getItem(KEY) || '[]') || []).forEach(function (id) { done[id] = true; });
  } catch (e) { done = {}; }

  function saveDone() {
    var list = Object.keys(done).filter(function (k) { return done[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function doneCount() { return Object.keys(done).filter(function (k) { return done[k]; }).length; }

  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function wordTotal() {
    return TOPICS.reduce(function (a, t) {
      return a + t.sides.reduce(function (b, s) { return b + s.words.length; }, 0);
    }, 0);
  }

  function refreshCount() {
    var c = $('#count');
    if (c) c.innerHTML = 'خلصت <b>' + toAr(doneCount()) + '</b> من <b>' + toAr(TOPICS.length) + '</b>';
  }

  /* ---------- قسم ٣: فهرس المواضيع ---------- */
  function chipsHTML(t) {
    return '<div class="chips">' + t.sides.map(function (s) {
      return '<span class="chip"><span class="en">' + esc(s.label) + '</span>' +
        '<span class="ipa">' + esc(s.pron) + '</span></span>';
    }).join('') + '</div>';
  }

  function topicCard(t) {
    var isDone = !!done[t.id];
    return '<button class="tcard' + (isDone ? ' is-done' : '') + '" type="button" data-id="' + esc(t.id) + '" ' +
      'aria-label="' + esc(t.title) + '">' +
      '<div class="tcard-top"><span class="tnum">' + toAr(t.n) + '</span>' +
      '<span class="tdone">' + icon('check') + '</span></div>' +
      '<h3>' + esc(t.title) + '</h3>' +
      '<p class="sub">' + esc(t.sub) + '</p>' +
      chipsHTML(t) +
      '</button>';
  }

  function syncCards() {
    Array.prototype.forEach.call(document.querySelectorAll('.tcard'), function (c) {
      c.classList.toggle('is-done', !!done[c.getAttribute('data-id')]);
    });
  }

  function renderIndex() {
    var grid = $('#grid');
    if (!grid) return;
    grid.innerHTML = TOPICS.map(topicCard).join('');
    refreshCount();
  }

  /* ---------- قسم ٤: بناء صفحة الموضوع ---------- */
  function wordHTML(w) {
    return '<div class="w">' +
      '<button class="say" type="button" data-say="' + esc(w.w) + '" aria-label="اسمع ' + esc(w.w) + '">' +
        icon('speaker') + '</button>' +
      '<span class="spell"><b>' + esc(w.w) + '</b><i>' + esc(w.ipa || '') + '</i></span>' +
      '<span class="mean"><span>' + esc(w.pr) + '</span>' + esc(w.ar) + '</span>' +
      '</div>';
  }

  function sideHTML(s, i) {
    var cls = i === 0 ? 'side side-a' : i === 1 ? 'side side-b' : 'side side-c';
    return '<div class="' + cls + '">' +
      '<div class="shead"><span class="big">' + esc(s.head) + '</span>' +
        '<button class="say" type="button" data-say="' + esc(s.words[0] ? s.words[0].w : s.head) + '" aria-label="اسمع">' + icon('speaker') + '</button>' +
        '<span class="snd"><span class="ar">' + esc(s.pron) + '</span>' +
        '<span class="ipa">' + esc(s.ipa) + '</span></span>' +
      '</div>' +
      '<p class="snote">' + esc(s.note) + '</p>' +
      '<div class="words">' + s.words.map(wordHTML).join('') + '</div>' +
      '</div>';
  }

  function renderDetail(t) {
    var host = $('#detail');
    if (!host) return;
    var i = TOPICS.indexOf(t);
    var prev = TOPICS[i - 1], next = TOPICS[i + 1];
    var isDone = !!done[t.id];

    host.innerHTML =
      '<div class="dbar">' +
        '<a class="btn" href="#/" id="backBtn">' + icon('back') + ' الفهرس</a>' +
        '<span class="count">موضوع <b>' + toAr(t.n) + '</b> من <b>' + toAr(TOPICS.length) + '</b></span>' +
        '<span class="spacer"></span>' +
        '<button class="btn' + (isDone ? ' done-on' : '') + '" type="button" id="markBtn" data-id="' + esc(t.id) + '">' +
          icon('check') + (isDone ? 'خلصت' : 'علّمه كإنه خلص') + '</button>' +
      '</div>' +
      '<div class="dhead rise">' +
        '<div class="dnum">موضوع ' + toAr(t.n) + '</div>' +
        '<h2>' + esc(t.title) + '</h2>' +
        '<p>' + esc(t.sub) + '</p>' +
      '</div>' +
      '<div class="sides' + (t.sides.length > 2 ? ' three' : '') + '">' +
        t.sides.map(sideHTML).join('') +
      '</div>' +
      '<div class="remember rise">' +
        '<span class="rico">' + icon('bulb') + '</span>' +
        '<span class="rtx"><b>تذكّر</b><p>' + esc(t.remember) + '</p></span>' +
      '</div>' +
      '<div class="dfoot">' +
        '<button class="btn" type="button" data-go="' + (prev ? esc(prev.id) : '') + '"' + (prev ? '' : ' disabled') + '>' +
          icon('prev') + (prev ? 'السابق: ' + esc(prev.title) : 'السابق') + '</button>' +
        '<span class="spacer"></span>' +
        '<button class="btn primary" type="button" data-go="' + (next ? esc(next.id) : '') + '"' + (next ? '' : ' disabled') + '>' +
          (next ? 'التالي: ' + esc(next.title) : 'التالي') + icon('next') + '</button>' +
      '</div>';
  }

  /* ---------- قسم ٥: البحث ---------- */
  function haystack(t) {
    var parts = [t.title, t.sub, t.remember];
    t.sides.forEach(function (s) {
      parts.push(s.label, s.head, s.pron, s.note);
      s.words.forEach(function (w) { parts.push(w.w, w.pr, w.ar); });
    });
    return parts.join(' ').toLowerCase();
  }
  var HAY = {};
  TOPICS.forEach(function (t) { HAY[t.id] = haystack(t); });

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
      var id = card.getAttribute('data-id');
      var hit = !qRaw || hitIds[id];
      card.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    if (empty) empty.style.display = shown ? 'none' : 'block';
    var c = $('#count');
    if (c) c.innerHTML = qRaw ? 'نتيجة <b>' + toAr(shown) + '</b>' : 'خلصت <b>' + toAr(doneCount()) + '</b> من <b>' + toAr(TOPICS.length) + '</b>';
  }

  /* ---------- قسم ٦: التوجيه بالهاش ---------- */
  function route() {
    var h = location.hash || '#/';
    var m = h.match(/^#\/t\/(.+)$/);
    var detail = $('#detail'), index = $('.index-view');
    if (m && BY_ID[decodeURIComponent(m[1])]) {
      renderDetail(BY_ID[decodeURIComponent(m[1])]);
      detail.classList.add('on');
      document.body.classList.add('showing-detail');
      index.style.display = 'none';
      window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
    } else {
      detail.classList.remove('on');
      detail.innerHTML = '';
      document.body.classList.remove('showing-detail');
      index.style.display = '';
      syncCards();
      refreshCount();
    }
  }

  /* ---------- قسم ٧: النطق ---------- */
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices() || [];
    var en = vs.filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    voice = en.find(function (v) { return /google us english|samantha|en-us/i.test(v.name + ' ' + v.lang); }) || en[0] || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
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

  /* ---------- قسم ٨: التشغيل ---------- */
  function boot() {
    renderIndex();
    var wt = document.getElementById('wordTotal');
    if (wt) wt.textContent = toAr(wordTotal());

    document.addEventListener('click', function (e) {
      var card = e.target.closest('.tcard');
      if (card) { location.hash = '#/t/' + encodeURIComponent(card.getAttribute('data-id')); return; }

      var s = e.target.closest('[data-say]');
      if (s) { say(s.getAttribute('data-say'), s); return; }

      var go = e.target.closest('[data-go]');
      if (go && go.getAttribute('data-go')) { location.hash = '#/t/' + encodeURIComponent(go.getAttribute('data-go')); return; }

      var mark = e.target.closest('#markBtn');
      if (mark) {
        var id = mark.getAttribute('data-id');
        done[id] = !done[id];
        saveDone();
        route();
        var again = $('#markBtn');
        if (again) { again.classList.toggle('done-on', !!done[id]); again.innerHTML = icon('check') + (done[id] ? 'خلصت' : 'علّمه كإنه خلص'); }
        return;
      }
    });

    var input = $('#q');
    if (input) input.addEventListener('input', function () { filter(input.value); });

    window.addEventListener('hashchange', route);
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
