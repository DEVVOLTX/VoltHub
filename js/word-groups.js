/* ============================================================
   VoltHub — مجموعات كلمات (js/word-groups.js)
   ------------------------------------------------------------
   قسم ١  المساعدات والأيقونات
   قسم ٢  بناء كارت المجموعة
   قسم ٣  الفلترة (بحث + فلتر مجموعة)
   قسم ٤  النطق (Web Speech)
   قسم ٥  التشغيل
   البيانات في data/word-groups.js — الملف ده للعرض بس.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- قسم ١: المساعدات والأيقونات ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.6 15.6 20 20"/>',
    speaker: '<path d="M4.5 9.5h3L12 5.5v13L7.5 14.5h-3z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    cloudRain: '<path d="M7.6 14.4a4 4 0 0 1-.4-8 5 5 0 0 1 9.6-1.1 3.6 3.6 0 0 1 .6 7.1"/><path d="M8.4 17.2l-1 3M12 17.2l-1 3M15.6 17.2l-1 3"/>',
    cloud: '<path d="M7.4 18.2a4.2 4.2 0 0 1-.4-8.4 5.2 5.2 0 0 1 10-1.2 3.8 3.8 0 0 1 .6 7.5"/>',
    shirt: '<path d="M9 4.2 5 6.4l-1.6 4 2.8 1.2V20h11.6v-8.4L20.6 10.4 19 6.4 15 4.2a3 3 0 0 1-6 0z"/>',
    layers: '<path d="M12 3.4 20 8l-8 4.6L4 8z"/><path d="M4 12.4 12 17l8-4.6"/><path d="M4 16.6 12 21.2l8-4.6"/>',
    book: '<path d="M4.6 5.4A2 2 0 0 1 6.6 3.4H19v15.2H6.6a2 2 0 0 0-2 2z"/><path d="M4.6 18.6A2 2 0 0 1 6.6 16.6H19"/>',
    grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>',
    stairs: '<path d="M4 19h4v-4h4v-4h4V7h4"/><path d="M4 19V5"/>',
    arrow: '<path d="M19.5 12H6"/><path d="M11.5 6.5 6 12l5.5 5.5"/>',
    chat: '<path d="M4.4 6.4A2 2 0 0 1 6.4 4.4h11.2a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H9.6L5 19.6v-3.8a2 2 0 0 1-.6-1.4z"/><path d="M8.6 9.4h6.8M8.6 12.6h4.4"/>',
    family: '<circle cx="12" cy="5.6" r="2.4"/><circle cx="5.6" cy="18.4" r="2.4"/><circle cx="18.4" cy="18.4" r="2.4"/><path d="M10.6 7.7 6.9 16.3M13.4 7.7l3.7 8.6M8 18.4h8"/>',
    pen: '<path d="M15.4 4.6l4 4L8.8 19.2l-4.6 1 1-4.6z"/><path d="M13.6 6.4l4 4"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (IC[name] || IC.layers) + '</svg>';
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

  var DATA = window.VH_GROUPS || { groups: [] };
  var GROUPS = DATA.groups || [];
  var TAGS = { phrase: 'عبارة', sentence: 'جملة', word: '' };

  /* ---------- قسم ٢: بناء كارت المجموعة ---------- */
  function itemHTML(it, color) {
    var tag = TAGS[it.t] || '';
    return '<div class="item' + (it.t === 'sentence' ? ' is-sent' : '') + '"' +
        ' style="--ibg:' + rgba(color, .13) + '" data-k="' + esc(it.w) + '">' +
      '<div class="i-txt">' +
        '<span class="i-en">' + esc(it.w) + '</span>' +
        '<span class="i-meta">' +
          '<span class="i-ar">' + esc(it.ar) + '</span>' +
          (it.ipa ? '<span class="i-ipa">' + esc(it.ipa) + '</span>' : '') +
          (tag ? '<span class="i-tag">' + tag + '</span>' : '') +
        '</span>' +
      '</div>' +
      '<button class="say" type="button" data-say="' + esc(it.w) + '" aria-label="اسمع ' + esc(it.w) + '">' +
        icon('speaker') + '</button>' +
    '</div>';
  }

  function sayBtn(text, cls) {
    return '<button class="say' + (cls ? ' ' + cls : '') + '" type="button" data-say="' + esc(text) + '"' +
      ' aria-label="اسمع ' + esc(text) + '">' + icon('speaker') + '</button>';
  }

  function pairHTML(it, color) {
    return '<div class="pair" style="--ibg:' + rgba(color, .12) + '" data-k="' + esc(it.w + ' ' + it.adj) + '">' +
      '<div class="p-side p-base">' +
        '<span class="p-w"><span class="i-en">' + esc(it.w) + '</span>' + sayBtn(it.w, 'sm') + '</span>' +
        '<span class="i-meta"><span class="i-ar">' + esc(it.ar) + '</span>' +
          (it.wIpa ? '<span class="i-ipa">' + esc(it.wIpa) + '</span>' : '') + '</span>' +
      '</div>' +
      '<span class="p-arrow">' + icon('arrow') + '</span>' +
      '<div class="p-side p-adj">' +
        '<span class="p-w"><span class="i-en">' + esc(it.adj) + '</span>' + sayBtn(it.adj, 'sm') + '</span>' +
        '<span class="i-meta"><span class="i-ar">' + esc(it.adjAr) + '</span>' +
          (it.adjIpa ? '<span class="i-ipa">' + esc(it.adjIpa) + '</span>' : '') + '</span>' +
      '</div>' +
      (it.hint ? '<p class="p-hint">' + esc(it.hint) + '</p>' : '') +
    '</div>';
  }

  function familyHTML(it, color) {
    var branches = it.forms.map(function (f) {
      return '<div class="fam-b">' +
        '<span class="f-arrow">' + icon('arrow') + '</span>' +
        '<div class="f-body">' +
          '<span class="p-w"><span class="i-en">' + esc(f.w) + '</span>' +
            '<span class="f-suf">' + esc(f.s) + '</span>' + sayBtn(f.w, 'sm') + '</span>' +
          '<span class="i-meta"><span class="i-ar">' + esc(f.ar) + '</span>' +
            (f.ipa ? '<span class="i-ipa">' + esc(f.ipa) + '</span>' : '') + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="fam" style="--ibg:' + rgba(color, .12) + '"' +
        ' data-k="' + esc(it.w + ' ' + it.ar + ' ' + it.forms.map(function (f) { return f.w + ' ' + f.ar; }).join(' ')) + '">' +
      '<div class="fam-base">' +
        '<span class="f-lbl">الأصل</span>' +
        '<span class="p-w"><span class="i-en">' + esc(it.w) + '</span>' + sayBtn(it.w, 'sm') + '</span>' +
        '<span class="i-meta"><span class="i-ar">' + esc(it.ar) + '</span>' +
          (it.ipa ? '<span class="i-ipa">' + esc(it.ipa) + '</span>' : '') + '</span>' +
      '</div>' +
      '<div class="fam-branches">' + branches + '</div>' +
    '</div>';
  }

  function nativeHTML(it, color) {
    return '<div class="pair p-native" style="--ibg:' + rgba(color, .12) + '"' +
        ' data-k="' + esc(it.w + ' ' + it.ar + ' ' + it.nat + ' ' + (it.use || '')) + '">' +
      '<div class="p-side p-base">' +
        '<span class="p-lbl">عادي</span>' +
        '<span class="p-w"><span class="i-en">' + esc(it.w) + '</span>' + sayBtn(it.w, 'sm') + '</span>' +
        '<span class="i-meta"><span class="i-ar">' + esc(it.ar) + '</span>' +
          (it.ipa ? '<span class="i-ipa">' + esc(it.ipa) + '</span>' : '') + '</span>' +
      '</div>' +
      '<span class="p-arrow">' + icon('arrow') + '</span>' +
      '<div class="p-side p-adj">' +
        '<span class="p-lbl is-hi">محترف</span>' +
        '<span class="p-w"><span class="i-en">' + esc(it.nat) + '</span>' + sayBtn(it.nat, 'sm') + '</span>' +
        '<span class="i-meta">' + (it.natIpa ? '<span class="i-ipa">' + esc(it.natIpa) + '</span>' : '') + '</span>' +
      '</div>' +
      (it.use ? '<p class="p-hint">' + esc(it.use) + '</p>' : '') +
    '</div>';
  }

  function ruleHTML(r) {
    return '<div class="rule">' +
      '<div class="r-tt">' + icon('book') + '<b>' + esc(r.title) + '</b></div>' +
      '<ul>' + r.lines.map(function (l) {
        var lbl = typeof l === 'string' ? l : l.l;
        var ex = (l && l.ex) ? '<span class="r-ex">' + l.ex.map(function (e) {
          return '<bdi>' + esc(e) + '</bdi>';
        }).join('') + '</span>' : '';
        return '<li><span class="r-lbl">' + esc(lbl) + '</span>' + ex + '</li>';
      }).join('') + '</ul>' +
    '</div>';
  }

  function groupHTML(g) {
    return '<article class="gcard" data-id="' + esc(g.id) + '" data-kind="' + esc(g.kind || 'list') + '" ' +
      'style="--gc:' + esc(g.c) + ';--gbg:' + rgba(g.c, .16) + '">' +
      '<div class="g-head">' +
        '<span class="g-ico">' + icon(g.icon) + '</span>' +
        '<span class="g-tt"><h2>' + esc(g.title) + '</h2><span class="en">' + esc(g.en) + '</span></span>' +
        '<span class="g-n">' + toAr(g.items.length) +
          (g.kind === 'pairs' || g.kind === 'native' ? ' زوج' : g.kind === 'family' ? ' عيلة' : ' كلمة') + '</span>' +
      '</div>' +
      (g.note ? '<p class="g-note">' + esc(g.note) + '</p>' : '') +
      (g.rule ? ruleHTML(g.rule) : '') +
      '<div class="g-list' + (g.kind === 'pairs' ? ' is-pairs' : g.kind === 'family' ? ' is-fams' : g.kind === 'native' ? ' is-pairs' : '') + '">' +
        g.items.map(function (it) {
          if (g.kind === 'pairs') return pairHTML(it, g.c);
          if (g.kind === 'family') return familyHTML(it, g.c);
          if (g.kind === 'native') return nativeHTML(it, g.c);
          return itemHTML(it, g.c);
        }).join('') +
      '</div>' +
    '</article>';
  }

  function chipsHTML() {
    var all = '<button class="chip is-on" type="button" data-g="all">' + icon('grid') +
      'كل المجموعات <b>' + toAr(GROUPS.length) + '</b></button>';
    return all + GROUPS.map(function (g) {
      return '<button class="chip" type="button" data-g="' + esc(g.id) + '">' + icon(g.icon) +
        esc(g.title) + ' <b>' + toAr(g.items.length) + '</b></button>';
    }).join('');
  }

  function wordsOf(g, n) {
    if (g.kind === 'pairs' || g.kind === 'native') return n * 2;
    if (g.kind === 'family') return n * 4;
    return n;
  }
  var TOTAL = GROUPS.reduce(function (a, g) { return a + wordsOf(g, g.items.length); }, 0);

  function render() {
    var grid = $('#grid');
    if (!grid) return;
    grid.innerHTML = GROUPS.map(groupHTML).join('');
    var chips = $('#chips');
    if (chips) chips.innerHTML = chipsHTML();
    var t1 = $('#groupTotal'); if (t1) t1.textContent = toAr(GROUPS.length);
    var t2 = $('#itemTotal'); if (t2) t2.textContent = toAr(TOTAL);
    updateCount(GROUPS.length, TOTAL, false);
  }

  function updateCount(groups, items, filtered) {
    var cnt = $('#count');
    if (!cnt) return;
    cnt.innerHTML = filtered
      ? 'نتيجة <b>' + toAr(items) + '</b> في <b>' + toAr(groups) + '</b> مجموعة'
      : '<b>' + toAr(GROUPS.length) + '</b> مجموعات · <b>' + toAr(TOTAL) + '</b> كلمة وتعبير';
  }

  /* ---------- قسم ٣: الفلترة (بحث + فلتر مجموعة) ---------- */
  var state = { q: '', g: 'all' };

  function apply() {
    var grid = $('#grid'), empty = $('#empty');
    if (!grid) return;
    var qRaw = String(state.q || '').trim();
    var shownGroups = 0, shownWords = 0;
    /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
    var hitSet = null;
    if (qRaw) {
      hitSet = new Set(VHNorm.filter(
        Array.prototype.slice.call(grid.querySelectorAll('.item, .pair, .fam')),
        qRaw,
        function (row) { return row.textContent; }
      ).items);
    }

    Array.prototype.forEach.call(grid.children, function (card) {
      var gid = card.getAttribute('data-id');
      var inGroup = state.g === 'all' || state.g === gid;
      var hits = 0;
      Array.prototype.forEach.call(card.querySelectorAll('.item, .pair, .fam'), function (row) {
        var hit = inGroup && (!qRaw || hitSet.has(row));
        row.style.display = hit ? '' : 'none';
        if (hit) hits++;
      });
      var visible = inGroup && hits > 0;
      card.style.display = visible ? '' : 'none';
      if (visible) {
        shownGroups++;
        shownWords += wordsOf({ kind: card.getAttribute('data-kind') }, hits);
      }
    });

    if (empty) empty.style.display = shownGroups ? 'none' : 'block';
    updateCount(shownGroups, shownWords, !!(qRaw || state.g !== 'all'));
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
    u.rate = 0.88;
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
    apply();

    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-say]');
      if (b) { say(b.getAttribute('data-say'), b); return; }
      var c = e.target.closest('.chip');
      if (c) {
        state.g = c.getAttribute('data-g');
        Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (x) {
          x.classList.toggle('is-on', x === c);
        });
        apply();
      }
    });

    var input = $('#q');
    if (input) input.addEventListener('input', function () { state.q = input.value; apply(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
