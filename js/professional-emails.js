/* ============================================================
   VoltHub — إيميلات مهنية (js/professional-emails.js)
   ------------------------------------------------------------
   قسم ١  المساعدات والأيقونات
   قسم ٢  كارت الجملة (غلط ← صح) وكارت القسم
   قسم ٣  الإيميل الكامل وزرار النسخ
   قسم ٤  الفلترة (بحث + فلتر قسم)
   قسم ٥  النطق (Web Speech)
   قسم ٦  التشغيل

   البيانات في data/professional-emails.js — الملف ده للعرض بس.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- قسم ١: المساعدات والأيقونات ---------- */
  var IC = {
    speaker: '<path d="M4.5 9.5h3L12 5.5v13L7.5 14.5h-3z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    chat: '<path d="M4.4 6.4A2 2 0 0 1 6.4 4.4h11.2a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H9.6L5 19.6v-3.8a2 2 0 0 1-.6-1.4z"/><path d="M8.6 9.4h6.8M8.6 12.6h4.4"/>',
    hand: '<path d="M9 11.4V5.6a1.7 1.7 0 0 1 3.4 0v5.2"/><path d="M12.4 10.8V4.9a1.7 1.7 0 0 1 3.4 0v5.9"/><path d="M15.8 11V6.4a1.7 1.7 0 0 1 3.4 0v8.2c0 3.4-2.4 5.8-5.8 5.8h-1.2c-2 0-3.2-.8-4.2-2.2L4.9 14a1.7 1.7 0 0 1 2.6-2.1l1.5 1.5"/>',
    arrow: '<path d="M19.5 12H6"/><path d="M11.5 6.5 6 12l5.5 5.5"/>',
    heart: '<path d="M12 20.2S4.6 15.6 4.6 10.6A4.2 4.2 0 0 1 12 7.9a4.2 4.2 0 0 1 7.4 2.7c0 5-7.4 9.6-7.4 9.6z"/>',
    brief: '<rect x="3.6" y="7.4" width="16.8" height="12" rx="2.6"/><path d="M9 7.4V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.4"/><path d="M3.6 12.4h16.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"/>',
    grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>',
    copy: '<rect x="8.4" y="8.4" width="11.2" height="11.2" rx="2.4"/><path d="M15.6 8.4V6.2a2 2 0 0 0-2-2H6.2a2 2 0 0 0-2 2v7.4a2 2 0 0 0 2 2h2.2"/>',
    check: '<path d="M5 12.6 9.4 17 19 7.4"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (IC[name] || IC.grid) + '</svg>';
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
    var h = String(hex || '#7c3aed').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  var DATA = window.VH_EMAILS || { sections: [], letter: null };
  var SECTIONS = DATA.sections || [];
  var TOTAL = SECTIONS.reduce(function (a, s) { return a + (s.items || []).length; }, 0);

  function sayBtn(text) {
    return '<button class="say" type="button" data-say="' + esc(text) + '"' +
      ' aria-label="اسمع ' + esc(text) + '">' + icon('speaker') + '</button>';
  }

  /* ---------- قسم ٢: كارت الجملة وكارت القسم ---------- */
  function emailCard(it, color) {
    return '<article class="ecard" style="--ibg:' + rgba(color, .13) + '"' +
        ' data-k="' + esc(it.w + ' ' + it.r + ' ' + it.ar) + '">' +
      '<div class="e-row is-bad"><span class="e-ic" aria-hidden="true">✕</span>' +
        '<span class="e-tx">' + esc(it.w) + '</span></div>' +
      '<div class="e-row is-good"><span class="e-ic" aria-hidden="true">✓</span>' +
        '<span class="e-tx">' + esc(it.r) + '</span>' + sayBtn(it.r) + '</div>' +
      '<p class="e-ar">' + esc(it.ar) + '</p>' +
    '</article>';
  }

  function sectionHTML(s) {
    var list = (s.items || []).map(function (it) { return emailCard(it, s.c); }).join('');
    return '<article class="gcard" data-id="' + esc(s.id) + '" data-title="' + esc(s.title) + '"' +
        ' style="--gc:' + esc(s.c) + ';--gbg:' + rgba(s.c, .16) + '">' +
      '<div class="g-head">' +
        '<span class="g-ico">' + icon(s.icon) + '</span>' +
        '<span class="g-tt"><h2>' + esc(s.title) + '</h2>' +
          (s.en ? '<span class="en">' + esc(s.en) + '</span>' : '') + '</span>' +
        '<span class="g-n">' + toAr((s.items || []).length) + ' جملة</span>' +
      '</div>' +
      (s.note ? '<p class="g-note">' + esc(s.note) + '</p>' : '') +
      '<div class="g-list">' + list + '</div>' +
    '</article>';
  }

  /* ---------- قسم ٣: الإيميل الكامل ---------- */
  function lineHTML(l) {
    var t = String(l.t || '');
    var hl = String(l.hl || '');
    if (!hl || t.indexOf(hl) === -1) return '<p class="l-line">' + esc(t) + '</p>';
    var i = t.indexOf(hl);
    return '<p class="l-line hl">' + esc(t.slice(0, i)) + '<em>' + esc(hl) + '</em>' +
      esc(t.slice(i + hl.length)) + '</p>';
  }

  function letterText() {
    var L = DATA.letter;
    if (!L) return '';
    return 'Subject: ' + L.subject + '\n\n' + L.lines.map(function (l) { return l.t; }).join('\n\n');
  }

  function letterHTML() {
    var L = DATA.letter;
    if (!L) return '';
    return '<section class="letter" aria-labelledby="letterTitle">' +
      '<div class="l-head">' +
        '<span class="l-kicker">Put it together</span>' +
        '<h2 id="letterTitle">إيميل كامل من الجمل</h2>' +
        '<p>طلب تمديد موعد تقرير، متبني من الجمل اللي فوق سطر بسطر — انسخه وبدّل الأسماء والتواريخ.</p>' +
      '</div>' +
      '<div class="l-subject"><span>SUBJECT</span><b>' + esc(L.subject) + '</b></div>' +
      '<div class="l-body" id="letterBody">' + L.lines.map(lineHTML).join('') + '</div>' +
      '<div class="l-actions">' +
        '<button class="copy" type="button" id="copyLetter">' + icon('copy') + 'انسخ الإيميل</button>' +
        '<span class="l-hint">بينسخ الموضوع والنص كامل — جاهز للصق في أي إيميل.</span>' +
      '</div>' +
    '</section>';
  }

  /* ---------- قسم ٤: الفلترة ---------- */
  var state = { q: '', s: 'all' };

  function chipsHTML() {
    var all = '<button class="chip is-on" type="button" data-s="all">' + icon('grid') + 'الكل</button>';
    return all + SECTIONS.map(function (s) {
      return '<button class="chip" type="button" data-s="' + esc(s.id) + '">' +
        icon(s.icon) + esc(s.title) + ' <b>' + toAr((s.items || []).length) + '</b></button>';
    }).join('');
  }

  function updateCount(cards, items, filtered) {
    var cnt = $('#count');
    if (!cnt) return;
    cnt.innerHTML = filtered
      ? 'نتيجة <b>' + toAr(items) + '</b> في <b>' + toAr(cards) + '</b> قسم'
      : '<b>' + toAr(TOTAL) + '</b> جملة في <b>' + toAr(SECTIONS.length) + '</b> أقسام';
  }

  function apply() {
    var grid = $('#grid'), empty = $('#empty');
    if (!grid) return;
    var qRaw = String(state.q || '').trim();
    var shownCards = 0, shownItems = 0;
    var hitSet = null;
    /* نص البحث = الجملة + معناها + عنوان القسم، عشان «اعتذار» تلاقي قسم
       «الاعتذار والمشاكل» حتى لو الكلمة نفسها مش مكتوبة في جملة. */
    function hay(row) {
      var card = row.closest('.gcard');
      return row.textContent + ' ' + (card ? (card.getAttribute('data-title') || '') : '');
    }
    if (qRaw && window.VHNorm) {
      hitSet = new Set(VHNorm.filter(
        Array.prototype.slice.call(grid.querySelectorAll('.ecard')),
        qRaw,
        hay
      ).items);
    } else if (qRaw) {
      hitSet = new Set(Array.prototype.filter.call(grid.querySelectorAll('.ecard'), function (row) {
        return hay(row).toLowerCase().indexOf(qRaw.toLowerCase()) !== -1;
      }));
    }

    Array.prototype.forEach.call(grid.querySelectorAll('.gcard'), function (card) {
      var cardOn = state.s === 'all' || card.getAttribute('data-id') === state.s;
      var inCard = 0;
      Array.prototype.forEach.call(card.querySelectorAll('.ecard'), function (row) {
        var hit = cardOn && (!qRaw || hitSet.has(row));
        row.style.display = hit ? '' : 'none';
        if (hit) inCard++;
      });
      card.style.display = inCard ? '' : 'none';
      if (inCard) shownCards++;
      shownItems += inCard;
    });

    if (empty) empty.style.display = shownCards ? 'none' : 'block';
    updateCount(shownCards, shownItems, !!(qRaw || state.s !== 'all'));
  }

  function render() {
    var grid = $('#grid');
    if (!grid) return;
    grid.innerHTML = SECTIONS.map(sectionHTML).join('');
    var chips = $('#chips');
    if (chips) chips.innerHTML = chipsHTML();
    var t = $('#emailTotal'); if (t) t.textContent = toAr(TOTAL);
    var host = $('#letterHost');
    if (host) host.innerHTML = letterHTML();
    apply();
  }

  /* ---------- قسم ٥: النطق ---------- */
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

  /* ---------- قسم ٦: التشغيل ---------- */
  function copyLetter(btn) {
    var text = letterText();
    function done() {
      var old = btn.innerHTML;
      btn.classList.add('is-done');
      btn.innerHTML = icon('check') + 'اتنسخ';
      setTimeout(function () { btn.classList.remove('is-done'); btn.innerHTML = old; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    /* احتياطي للمتصفحات القديمة أو لو الصفحة مش https */
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function boot() {
    var input = $('#q');
    if (input) input.addEventListener('input', function () { state.q = input.value; apply(); });
    render();

    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-say]');
      if (b) { say(b.getAttribute('data-say'), b); return; }
      var c = e.target.closest('.chip');
      if (c) {
        state.s = c.getAttribute('data-s');
        Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (x) {
          x.classList.toggle('is-on', x === c);
        });
        apply();
        return;
      }
      var cp = e.target.closest('#copyLetter');
      if (cp) copyLetter(cp);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
