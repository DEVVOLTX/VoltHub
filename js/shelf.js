/* ============================================================
   VoltHub — رف الكتب (Shelf UI)
   بيحوّل تاب «كتب» في أي مجال لرف كعوب: تختار كعب، الكتاب بيطلع
   وبيتفتح، وفلاتر بالمادة. مفيش صور: الأغلفة تايبوغرافي بالكود.
   بيقرا الكتب من window.VOLTHUB_DATA نفسه (fields + langTabs).
   ملف مستقل: js/shelf.js + css/shelf.css
   ============================================================ */
(function () {
  'use strict';
  if (window.__VHSH) return;
  window.__VHSH = 1;

  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PAL = [
    ['#2b1b57', '#140c2e'],
    ['#0f3a44', '#08222a'],
    ['#3d1a4e', '#1e0d29'],
    ['#1c2a63', '#0e1536'],
    ['#4a1a3c', '#250d1f'],
    ['#123f3a', '#0a2422'],
    ['#2e1a6b', '#170d3a'],
    ['#103448', '#081f2b']
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function isAr(s) { return /[\u0600-\u06FF]/.test(s || ''); }
  function hostOf(u) {
    try {
      var h = new URL(u).hostname.replace(/^www\./, '');
      return h;
    } catch (e) { return ''; }
  }
  function clampTitle(s, n) {
    s = String(s || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    var cut = s.slice(0, n);
    var sp = cut.lastIndexOf(' ');
    if (sp > n * 0.55) cut = cut.slice(0, sp);
    return cut.replace(/[\s:\-–,]+$/, '') + '…';
  }

  /* ---------- بناء فهرس الكتب من الداتا ---------- */
  var IDX = null, SIG = -1;
  function sig() {
    var D = window.VOLTHUB_DATA || {}, n = 0;
    (D.fields || []).forEach(function (f) {
      n += (f.books || []).length + (((D.langTabs || {})[f.id] || {}).books || []).length;
    });
    return n;
  }
  function index() {
    if (IDX) return IDX;
    var D = window.VOLTHUB_DATA || {};
    var fields = [], all = [];
    (D.fields || []).forEach(function (f) {
      var bs = (f.books || []).concat(((D.langTabs || {})[f.id] || {}).books || []);
      if (!bs.length) return;
      var arr = bs.filter(function (b) { return b && b.title; }).map(function (b) {
        return {
          t: b.title || '',
          a: b.author || '',
          n: b.note || '',
          u: b.url || '',
          free: !!b.free,
          ch: (b.chapters || []).length,
          fid: f.id,
          fn: f.name || f.id
        };
      });
      if (!arr.length) return;
      fields.push({ id: f.id, name: f.name || f.id, books: arr });
      all = all.concat(arr);
    });
    IDX = { fields: fields, all: all, byId: fields.reduce(function (m, x) { m[x.id] = x; return m; }, {}) };
    return IDX;
  }

  /* ---------- الكعب ---------- */
  function spineHTML(b, i, k) {
    var p = PAL[k % PAL.length];
    var w = 46 + (k % 5) * 5;
    var h = 186 + (k % 7) * 8;
    var t = clampTitle(b.t, isAr(b.t) ? 30 : 34);
    return '<button class="vhsh-bk" type="button" role="option" aria-selected="false" data-i="' + i + '"' +
      ' style="--w:' + w + 'px;--h:' + h + 'px;--wm:' + Math.round(w * 0.78) + 'px;--hm:' + Math.round(h * 0.87) + 'px;' +
      '--c1:' + p[0] + ';--c2:' + p[1] + '" title="' + esc(b.t) + '">' +
      '<span class="vhsh-sp">' +
        '<span class="vhsh-spark">⚡</span>' +
        '<span class="vhsh-sp-t">' + esc(t) + '</span>' +
        '<span class="vhsh-sp-a">' + esc(clampTitle(b.a, 16)) + '</span>' +
      '</span></button>';
  }

  /* ---------- الكتاب المفتوح ---------- */
  function openHTML(b, k) {
    var p = PAL[k % PAL.length];
    var host = hostOf(b.u);
    var ar = isAr(b.t);
    var tags = '';
    if (b.free) tags += '<span class="vhsh-tag ok">مجاني أونلاين</span>';
    if (b.ch) tags += '<span class="vhsh-tag"><b>' + b.ch + '</b> فصل</span>';
    if (host) tags += '<span class="vhsh-tag">' + esc(host) + '</span>';
    if (!b.u) tags += '<span class="vhsh-tag">الملف عندك</span>';
    var cta = b.u
      ? '<a class="vhsh-btn" href="' + esc(b.u) + '" target="_blank" rel="noopener noreferrer">افتح المرجع ←</a>'
      : '<span class="vhsh-btn ghost">الملف عندك</span>';
    return '' +
      '<div class="vhsh-cv" style="--c1:' + p[0] + ';--c2:' + p[1] + '">' +
        '<div class="vhsh-cv-top"><span class="vhsh-cv-mark">VOLT⚡HUB</span>' +
          '<span class="vhsh-cv-fld">' + esc(b.fn) + '</span></div>' +
        '<div class="vhsh-cv-mid">' +
          '<div class="vhsh-cv-t' + (ar ? ' ar' : '') + '">' + esc(b.t) + '</div>' +
          '<div class="vhsh-cv-line"></div>' +
        '</div>' +
        '<div class="vhsh-cv-bot"><span class="vhsh-cv-a">' + esc(b.a || 'مرجع') + '</span>' +
          '<span class="vhsh-cv-n">BOOK</span></div>' +
      '</div>' +
      '<div class="vhsh-meta">' +
        '<h3>' + esc(b.t) + '</h3>' +
        '<div class="vhsh-by">' + esc(b.a || 'مرجع') + ' · <b>' + esc(b.fn) + '</b></div>' +
        (b.n ? '<p class="vhsh-note">' + esc(b.n) + '</p>' : '') +
        '<div class="vhsh-tags">' + tags + '</div>' +
        '<div class="vhsh-cta">' + cta + '</div>' +
      '</div>';
  }

  /* ---------- الفلاتر ----------
     مفيش ١٣٥ زرار في صف واحد: «الكل» + المجال الحالي + المجالات اللي جنبه
     في ترتيب المنصة (اللي عادةً في نفس العائلة)، وزرار «كل المجالات»
     بيفتح القايمة الكاملة. */
  var CHIP_CAP = 14;
  function renderChips(sec, activeId) {
    var I = index();
    var seen = {};
    var list = [];
    function push(f) {
      if (!f || seen[f.id]) return;
      seen[f.id] = 1;
      list.push(f);
    }
    push({ id: 'all', name: 'الكل' });
    var cur = I.byId[activeId];
    var anchor = I.byId[sec.dataset.fid] || cur;
    if (cur && cur.id !== 'all' && (!anchor || cur.id !== anchor.id)) push(cur);

    if (sec.__expanded) {
      I.fields.forEach(push);
    } else {
      if (anchor) {
        push(anchor);
        var i0 = I.fields.indexOf(anchor);
        for (var d = 1; d < 40 && list.length < CHIP_CAP; d++) {
          push(I.fields[i0 - d]);
          if (list.length < CHIP_CAP) push(I.fields[i0 + d]);
        }
      } else {
        I.fields.slice(0, CHIP_CAP).forEach(push);
      }
    }

    var html = '';
    var tail = sec.__expanded
      ? '<button class="vhsh-chip" type="button" data-c="__less" aria-selected="false">－ أقل</button>'
      : (list.length - 1 < I.fields.length
        ? '<button class="vhsh-chip" type="button" data-c="__more" aria-selected="false">＋ كل المجالات</button>'
        : '');
    list.forEach(function (f, n) {
      html += '<button class="vhsh-chip" type="button" role="tab" data-c="' + esc(f.id) + '" aria-selected="' +
        String(f.id === activeId) + '">' + esc(f.name) +
        (f.id === 'all' ? ' <span style="opacity:.6">· ' + I.all.length + '</span>' : '') + '</button>';
      /* زرار «كل المجالات» جنب «الكل» على طول، عشان يبان من غير سكرول */
      if (n === 0 && tail) html += tail;
    });
    if (!list.length) html += tail;
    sec.querySelector('.vhsh-chips').innerHTML = html;
  }

  /* ---------- بناء الرف ---------- */
  function build(sec, set, activeId) {
    var chips = sec.querySelector('.vhsh-chips');
    var track = sec.querySelector('.vhsh-track');
    var open = sec.querySelector('.vhsh-open');
    var sub = sec.querySelector('.vhsh-sub');
    var I = index();

    renderChips(sec, activeId);

    var books = activeId === 'all' ? I.all : (I.byId[activeId] || { books: [] }).books;
    sec.__books = books;

    var k = hash(activeId);
    var out = '';
    for (var i = 0; i < books.length; i++) out += spineHTML(books[i], i, hash(books[i].t) + k);
    track.innerHTML = out;

    /* في «الكل» نبدأ من أول كتاب في المجال اللي إحنا جواه */
    var start = 0;
    if (activeId === 'all' && sec.dataset.fid) {
      for (var j = 0; j < books.length; j++) { if (books[j].fid === sec.dataset.fid) { start = j; break; } }
    }
    var libN = 0;
    try {
      var D = window.VOLTHUB_DATA || {};
      var lb = ((D.library || {})[activeId] || {}).books || [];
      libN = activeId === 'all' ? 0 : lb.length;
    } catch (e) {}
    sub.innerHTML = '<b>' + books.length + '</b> مرجع' +
      (activeId === 'all' ? ' في ' + I.fields.length + ' مجال' : '') +
      (libN ? ' · و' + libN + ' في المكتبة تحت' : '') +
      ' · اضغط على أي كعب';
    sec.__rail = sec.querySelector('.vhsh-rail');
    sec.__rail.scrollLeft = 0;
    select(sec, start, true);
    open.innerHTML = openHTML(books[start] || { t: '', a: '', fn: '' }, k);
  }

  function select(sec, i, silent) {
    var books = sec.__books || [];
    if (!books.length) return;
    i = Math.max(0, Math.min(books.length - 1, i));
    sec.__i = i;
    var spines = sec.querySelectorAll('.vhsh-bk');
    for (var n = 0; n < spines.length; n++) spines[n].setAttribute('aria-selected', String(n === i));
    var sp = spines[i];
    if (sp) {
      try {
        sp.scrollIntoView({ block: 'nearest', inline: 'center', behavior: (RM || silent) ? 'auto' : 'smooth' });
      } catch (e) { sp.scrollIntoView(false); }
    }
    var open = sec.querySelector('.vhsh-open');
    open.innerHTML = openHTML(books[i], hash(books[i].t) + hash(sec.dataset.chip || 'all'));
    if (!RM) {
      sec.classList.remove('open');
      /* إعادة تشغيل الأنيميشن */
      void sec.offsetWidth;
      sec.classList.add('open');
    }
  }

  function scrollRail(sec, dir) {
    var rail = sec.querySelector('.vhsh-rail');
    if (!rail) return;
    var step = Math.max(180, Math.round(rail.clientWidth * 0.72));
    try { rail.scrollBy({ left: dir * step, behavior: RM ? 'auto' : 'smooth' }); }
    catch (e) { rail.scrollLeft += dir * step; }
  }

  function enhance(block, fieldId) {
    var sec = document.createElement('section');
    sec.className = 'vhsh';
    sec.dataset.fid = fieldId || '';
    sec.innerHTML =
      '<div class="vhsh-top">' +
        '<div class="vhsh-h"><h2>رفّ الكتب</h2><p class="vhsh-sub"></p></div>' +
        '<div class="vhsh-nav">' +
          '<button class="vhsh-arw" type="button" data-nav="prev" aria-label="اللي قبل">‹</button>' +
          '<button class="vhsh-arw" type="button" data-nav="next" aria-label="اللي بعد">›</button>' +
        '</div>' +
      '</div>' +
      '<div class="vhsh-chips" role="tablist" aria-label="فلترة بالمادة"></div>' +
      '<div class="vhsh-rail" tabindex="0" role="listbox" aria-label="كعوب الكتب">' +
        '<div class="vhsh-track"></div>' +
      '</div>' +
      '<div class="vhsh-plank"></div>' +
      '<div class="vhsh-open"></div>';

    block.parentNode.replaceChild(sec, block);

    var I = index();
    var q = shelfParams();
    var want = q.shelf;
    var active = (want && (want === 'all' || I.byId[want])) ? want : ((fieldId && I.byId[fieldId]) ? fieldId : 'all');
    sec.dataset.chip = active;
    build(sec, null, active);
    if (q.book !== null) select(sec, Number(q.book), true);

    sec.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('.vhsh-chip') : null;
      if (chip) {
        var c = chip.dataset.c;
        if (c === '__more') { sec.__expanded = true; renderChips(sec, sec.dataset.chip); return; }
        if (c === '__less') { sec.__expanded = false; renderChips(sec, sec.dataset.chip); return; }
        if (c === sec.dataset.chip) return;
        sec.dataset.chip = c;
        build(sec, null, c);
        return;
      }
      var bk = e.target.closest ? e.target.closest('.vhsh-bk') : null;
      if (bk) { select(sec, Number(bk.dataset.i)); return; }
      var nav = e.target.closest ? e.target.closest('.vhsh-arw') : null;
      if (nav) { scrollRail(sec, nav.dataset.nav === 'next' ? -1 : 1); }
    });

    sec.addEventListener('keydown', function (e) {
      if (!e.target.closest || !e.target.closest('.vhsh-rail')) return;
      var i = typeof sec.__i === 'number' ? sec.__i : 0;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); select(sec, i + 1); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); select(sec, i - 1); }
      else if (e.key === 'Home') { e.preventDefault(); select(sec, 0); }
      else if (e.key === 'End') { e.preventDefault(); select(sec, (sec.__books || []).length - 1); }
      else if (e.key === 'Enter') {
        var b = (sec.__books || [])[i];
        if (b && b.u) { e.preventDefault(); window.open(b.u, '_blank', 'noopener'); }
      }
    });

    /* تركيز أول كعب لو المستخدم دخل الرف بالكيبورد */
    sec.querySelector('.vhsh-rail').addEventListener('focus', function () {
      var sp = sec.querySelector('.vhsh-bk[aria-selected="true"]');
      if (sp) sp.focus({ preventScroll: true });
    });
  }

  /* لينكات مباشرة: #/f/<id>/books/shelf-all أو /shelf-<field> أو /book-<رقم> */
  function shelfParams() {
    var out = { shelf: null, book: null };
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[2] === 'books' && parts[3]) {
      var m = /^shelf-([A-Za-z0-9_-]+)$/.exec(parts[3]);
      if (m) out.shelf = m[1];
      var b = /^book-(\d+)$/.exec(parts[3]);
      if (b) out.book = b[1];
    }
    return out;
  }
  function fieldIdFromHash() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[0] === 'f' && parts[1] && parts[2] === 'books') return parts[1];
    return null;
  }

  function scan() {
    var fid = fieldIdFromHash();
    if (!fid) return;
    var s = sig();
    if (s !== SIG) { SIG = s; IDX = null; }
    var blocks = document.querySelectorAll('.books-block');
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.dataset.vhsh || !b.querySelector('.book-list')) continue;
      if (b.closest && b.closest('.vhsh')) continue;
      b.dataset.vhsh = '1';
      try { enhance(b, fid); } catch (e) { /* لو حصلت مشكلة، القايمة الأصلية تفضل زي ما هي */ }
    }
    /* الداتا بتوصل متأخرة ساعات (assets/cyber-books.json) — بنعيد البناء لو العدد اتغير */
    var secs = document.querySelectorAll('.vhsh');
    for (var j = 0; j < secs.length; j++) {
      var sec = secs[j], I = index();
      var want = sec.dataset.chip === 'all' ? I.all.length : ((I.byId[sec.dataset.chip] || {}).books || []).length;
      if (want && want !== (sec.__books || []).length) {
        try { build(sec, null, sec.dataset.chip); } catch (e) {}
      }
    }
  }

  function start() {
    scan();
    var app = document.getElementById('app') || document.body;
    new MutationObserver(function () { scan(); }).observe(app, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { setTimeout(scan, 30); });
    /* الداتا ممكن توصل متأخرة من باكيدج بعدين */
    window.addEventListener('load', function () { IDX = null; scan(); });
    var tries = 0, t = setInterval(function () {
      scan();
      if (++tries > 8) clearInterval(t);
    }, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
