/* ============================================================
   VoltHub — تعبيرات إنجليزي (js/idioms.js)
   ------------------------------------------------------------
   قسم ١  المساعدات والأيقونات
   قسم ٢  بناء كروت التعبير والزوج المباشر/المهذب
   قسم ٣  بناء الموضوعات والمجموعات
   قسم ٤  التابات والفلترة (بحث + فلتر موضوع)
   قسم ٥  النطق (Web Speech)
   قسم ٦  التشغيل
   البيانات في data/idioms.js — الملف ده للعرض بس.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- قسم ١: المساعدات والأيقونات ---------- */
  var IC = {
    speaker: '<path d="M4.5 9.5h3L12 5.5v13L7.5 14.5h-3z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    chat: '<path d="M4.4 6.4A2 2 0 0 1 6.4 4.4h11.2a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H9.6L5 19.6v-3.8a2 2 0 0 1-.6-1.4z"/><path d="M8.6 9.4h6.8M8.6 12.6h4.4"/>',
    layers: '<path d="M12 3.4 20 8l-8 4.6L4 8z"/><path d="M4 12.4 12 17l8-4.6"/><path d="M4 16.6 12 21.2l8-4.6"/>',
    paw: '<circle cx="7.4" cy="8.4" r="1.9"/><circle cx="12" cy="6.6" r="1.9"/><circle cx="16.6" cy="8.4" r="1.9"/><path d="M12 11.4c3 0 5.4 2.2 5.4 4.6 0 2-1.7 3.2-3.6 3.2-.9 0-1.4-.3-1.8-.3s-.9.3-1.8.3c-1.9 0-3.6-1.2-3.6-3.2 0-2.4 2.4-4.6 5.4-4.6z"/>',
    heart: '<path d="M12 20.2S4.6 15.6 4.6 10.6A4.2 4.2 0 0 1 12 7.9a4.2 4.2 0 0 1 7.4 2.7c0 5-7.4 9.6-7.4 9.6z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"/>',
    brief: '<rect x="3.6" y="7.4" width="16.8" height="12" rx="2.6"/><path d="M9 7.4V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.4"/><path d="M3.6 12.4h16.8"/>',
    leaf: '<path d="M19.4 4.6C9.8 4.6 5 9.4 5 15.4c0 1.8.5 3.2.5 3.2S10 12 19.4 4.6z"/><path d="M5.6 18.8c2.6-3.4 5.4-5.6 8.6-6.8"/>',
    hand: '<path d="M9 11.4V5.6a1.7 1.7 0 0 1 3.4 0v5.2"/><path d="M12.4 10.8V4.9a1.7 1.7 0 0 1 3.4 0v5.9"/><path d="M15.8 11V6.4a1.7 1.7 0 0 1 3.4 0v8.2c0 3.4-2.4 5.8-5.8 5.8h-1.2c-2 0-3.2-.8-4.2-2.2L4.9 14a1.7 1.7 0 0 1 2.6-2.1l1.5 1.5"/>',
    arrow: '<path d="M19.5 12H6"/><path d="M11.5 6.5 6 12l5.5 5.5"/>',
    grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>'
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
    var h = String(hex || '#7c3aed').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  var DATA = window.VH_IDIOMS || { idioms: { themes: [] }, register: { groups: [] } };
  var TABS = {
    idioms: { themes: (DATA.idioms && DATA.idioms.themes) || [] },
    register: { groups: (DATA.register && DATA.register.groups) || [] }
  };
  var CHIP_ICON = 'grid';

  function sayBtn(text, cls) {
    return '<button class="say' + (cls ? ' ' + cls : '') + '" type="button" data-say="' + esc(text) + '"' +
      ' aria-label="اسمع ' + esc(text) + '">' + icon('speaker') + '</button>';
  }

  /* ---------- قسم ٢: كروت التعبير والزوج ---------- */
  function idiomCard(it, color) {
    return '<article class="icard" style="--ibg:' + rgba(color, .13) + '"' +
        ' data-k="' + esc(it.w + ' ' + it.lit + ' ' + it.ar) + '">' +
      '<div class="ic-top"><span class="ic-en">' + esc(it.w) + '</span>' + sayBtn(it.w) + '</div>' +
      '<div class="ic-row"><span class="ic-lbl">حرفيًا</span><span class="ic-lit">' + esc(it.lit) + '</span></div>' +
      '<div class="ic-row"><span class="ic-lbl is-real">المعنى</span><span class="ic-real">' + esc(it.ar) + '</span></div>' +
      '<div class="ic-ex"><span class="ex-en">' + esc(it.ex) + '</span>' +
        '<span class="ex-ar">' + esc(it.exAr) + '</span></div>' +
      (it.use ? '<p class="ic-use"><b>امتى تتقال:</b> ' + esc(it.use) + '</p>' : '') +
    '</article>';
  }

  function pairCard(it, color) {
    return '<article class="rcard" style="--ibg:' + rgba(color, .12) + '"' +
        ' data-k="' + esc(it.b + ' ' + it.bAr + ' ' + it.p + ' ' + it.pAr) + '">' +
      '<div class="rc-row is-blunt"><span class="rc-lbl">مباشر</span>' +
        '<span class="rc-body"><span class="rc-en">' + esc(it.b) + '</span>' +
        '<span class="rc-ar">' + esc(it.bAr) + '</span></span>' + sayBtn(it.b, 'sm') + '</div>' +
      '<div class="rc-row is-polite"><span class="rc-lbl">مهذب</span>' +
        '<span class="rc-body"><span class="rc-en">' + esc(it.p) + '</span>' +
        '<span class="rc-ar">' + esc(it.pAr) + '</span></span>' + sayBtn(it.p, 'sm') + '</div>' +
      (it.note ? '<p class="rc-note"><b>امتى:</b> ' + esc(it.note) + '</p>' : '') +
    '</article>';
  }

  /* ---------- قسم ٣: الموضوعات والمجموعات ---------- */
  function groupCard(g, theme, kind) {
    var color = g.c || theme.c;
    var list = (g.items || []).map(function (it) {
      return kind === 'register' ? pairCard(it, color) : idiomCard(it, color);
    }).join('');
    return '<article class="gcard" data-id="' + esc(g.id) + '" data-kind="' + kind + '"' +
        ' style="--gc:' + esc(color) + ';--gbg:' + rgba(color, .16) + '">' +
      '<div class="g-head">' +
        '<span class="g-ico">' + icon(g.icon || theme.icon) + '</span>' +
        '<span class="g-tt"><h2>' + esc(g.title) + '</h2>' +
          (g.en ? '<span class="en">' + esc(g.en) + '</span>' : '') + '</span>' +
        '<span class="g-n">' + toAr((g.items || []).length) + (kind === 'register' ? ' زوج' : ' تعبير') + '</span>' +
      '</div>' +
      (g.note ? '<p class="g-note">' + esc(g.note) + '</p>' : '') +
      '<div class="g-list ' + (kind === 'register' ? 'is-rcards' : 'is-icards') + '">' + list + '</div>' +
    '</article>';
  }

  function themeHTML(t, kind) {
    var body;
    if (t.groups && t.groups.length) {
      body = t.groups.map(function (g) { return groupCard(g, t, kind); }).join('');
    } else {
      body = '<article class="gcard" data-id="' + esc(t.id) + '" data-kind="' + kind + '"' +
          ' style="--gc:' + esc(t.c) + ';--gbg:' + rgba(t.c, .16) + '">' +
        '<div class="g-list ' + (kind === 'register' ? 'is-rcards' : 'is-icards') + '">' +
          (t.items || []).map(function (it) {
            return kind === 'register' ? pairCard(it, t.c) : idiomCard(it, t.c);
          }).join('') +
        '</div></article>';
    }
    return '<section class="theme" data-tid="' + esc(t.id) + '"' +
        ' style="--tc:' + esc(t.c) + ';--thbg:' + rgba(t.c, .16) + '">' +
      '<div class="theme-head">' +
        '<span class="th-ico">' + icon(t.icon) + '</span>' +
        '<span class="th-tt"><h2>' + esc(t.title) + '</h2>' +
          (t.en ? '<span class="en">' + esc(t.en) + '</span>' : '') + '</span>' +
        (t.note ? '<p class="th-note">' + esc(t.note) + '</p>' : '') +
      '</div>' + body +
    '</section>';
  }

  function itemsOf(t) {
    if (t.items) return t.items.length;
    return (t.groups || []).reduce(function (a, g) { return a + (g.items || []).length; }, 0);
  }
  var TOTALS = {
    idioms: TABS.idioms.themes.reduce(function (a, t) { return a + itemsOf(t); }, 0),
    register: TABS.register.groups.reduce(function (a, g) { return a + (g.items || []).length; }, 0)
  };

  /* ---------- قسم ٤: التابات والفلترة ---------- */
  var state = { tab: 'idioms', q: '', g: 'all' };

  function activeThemes() {
    return state.tab === 'register' ? TABS.register.groups : TABS.idioms.themes;
  }

  function chipTargets() {
    if (state.tab === 'register') {
      return TABS.register.groups.map(function (g) {
        return { id: g.id, title: g.title, icon: g.icon, n: (g.items || []).length };
      });
    }
    var out = [];
    TABS.idioms.themes.forEach(function (t) {
      out.push({ id: t.id, title: t.title, icon: t.icon, n: itemsOf(t) });
      (t.groups || []).forEach(function (g) {
        out.push({ id: g.id, title: g.title, icon: g.icon || t.icon, n: (g.items || []).length });
      });
    });
    return out;
  }

  function chipsHTML() {
    var list = chipTargets();
    var all = '<button class="chip is-on" type="button" data-g="all">' + icon(CHIP_ICON) +
      'الكل</button>';
    return all + list.map(function (t) {
      return '<button class="chip" type="button" data-g="' + esc(t.id) + '">' +
        icon(t.icon) + esc(t.title) + ' <b>' + toAr(t.n) + '</b></button>';
    }).join('');
  }

  function buildPanel(tab) {
    if (tab === 'register') {
      return '<div class="themes">' + TABS.register.groups.map(function (g) {
        return '<section class="theme" data-tid="' + esc(g.id) + '"' +
          ' style="--tc:' + esc(g.c) + ';--thbg:' + rgba(g.c, .16) + '">' +
          groupCard(g, g, 'register') + '</section>';
      }).join('') + '</div>';
    }
    return '<div class="themes">' + TABS.idioms.themes.map(function (t) {
      return themeHTML(t, 'idioms');
    }).join('') + '</div>';
  }

  function updateCount(cards, items, filtered) {
    var cnt = $('#count');
    if (!cnt) return;
    cnt.innerHTML = filtered
      ? 'نتيجة <b>' + toAr(items) + '</b> في <b>' + toAr(cards) + '</b> قسم'
      : '<b>' + toAr(TOTALS.idioms) + '</b> تعبير · <b>' + toAr(TOTALS.register) + '</b> زوج مباشر/مهذب';
  }

  function apply() {
    var grid = $('#grid'), empty = $('#empty');
    if (!grid) return;
    var qRaw = String(state.q || '').trim();
    var shownCards = 0, shownItems = 0;
    var panel = grid.querySelector('.themes') || grid;
    /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
    var hitSet = null;
    if (qRaw) {
      hitSet = new Set(VHNorm.filter(
        Array.prototype.slice.call(panel.querySelectorAll('.icard, .rcard')),
        qRaw,
        function (row) { return row.textContent; }
      ).items);
    }

    Array.prototype.forEach.call(panel.children, function (section) {
      var tid = section.getAttribute('data-tid');
      var themeOn = state.g === 'all' || state.g === tid;
      var hits = 0;
      Array.prototype.forEach.call(section.querySelectorAll('.gcard'), function (card) {
        var cardOn = themeOn || card.getAttribute('data-id') === state.g;
        var inCard = 0;
        Array.prototype.forEach.call(card.querySelectorAll('.icard, .rcard'), function (row) {
          var hit = cardOn && (!qRaw || hitSet.has(row));
          row.style.display = hit ? '' : 'none';
          if (hit) inCard++;
        });
        card.style.display = inCard ? '' : 'none';
        if (inCard) shownCards++;
        hits += inCard;
      });
      var visible = hits > 0;
      section.style.display = visible ? '' : 'none';
      if (visible) shownItems += hits;
    });

    if (empty) empty.style.display = shownCards ? 'none' : 'block';
    updateCount(shownCards, shownItems, !!(qRaw || state.g !== 'all'));
  }

  function render() {
    var grid = $('#grid');
    if (!grid) return;
    grid.innerHTML = buildPanel(state.tab);
    var chips = $('#chips');
    if (chips) chips.innerHTML = chipsHTML();
    var t1 = $('#idiomTotal'); if (t1) t1.textContent = toAr(TOTALS.idioms);
    var t2 = $('#pairTotal'); if (t2) t2.textContent = toAr(TOTALS.register);
    var c1 = $('#tabCountIdioms'); if (c1) c1.textContent = toAr(TOTALS.idioms);
    var c2 = $('#tabCountRegister'); if (c2) c2.textContent = toAr(TOTALS.register);
    apply();
  }

  function switchTab(tab) {
    if (tab !== 'idioms' && tab !== 'register') return;
    state.tab = tab;
    state.g = 'all';
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var panel = $('#grid');
    if (panel) panel.setAttribute('aria-labelledby', 'tab-' + tab);
    var input = $('#q');
    if (input) {
      input.placeholder = tab === 'register'
        ? 'دوّر على صيغة أو معنى… مثلاً: quiet، أو اسكت'
        : 'دوّر على تعبير أو معنى… مثلاً: leg، أو متوتر';
    }
    render();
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
    u.rate = 0.86;
    if (voice) u.voice = voice;
    if (btn) {
      btn.classList.add('is-on');
      u.onend = u.onerror = function () { btn.classList.remove('is-on'); };
    }
    speechSynthesis.speak(u);
  }

  /* ---------- قسم ٦: التشغيل ---------- */
  function boot() {
    var hash = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    var qs = new URLSearchParams(location.search);
    if (hash === 'polite' || qs.get('tab') === 'register') state.tab = 'register';
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      var on = b.getAttribute('data-tab') === state.tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var input = $('#q');
    if (input) input.addEventListener('input', function () { state.q = input.value; apply(); });
    render();

    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-say]');
      if (b) { say(b.getAttribute('data-say'), b); return; }
      var t = e.target.closest('.tab');
      if (t) { switchTab(t.getAttribute('data-tab')); return; }
      var c = e.target.closest('.chip');
      if (c) {
        state.g = c.getAttribute('data-g');
        Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (x) {
          x.classList.toggle('is-on', x === c);
        });
        apply();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
