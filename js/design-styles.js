/* ============================================================
   VoltHub — ٢١ ستايل تصميم (js/design-styles.js)
   ------------------------------------------------------------
   بيرسم الكروت من data/design-styles.js، وكل مثال حيّ جواه
   HTML/CSS مكتوب هنا — مفيش صور ولا بوسترات من حد.
   البحث بيفلتر بالاسم الإنجليزي والعربي والكلمات المفتاحية،
   والفلاتر بتقسّم بالعائلة (بساطة / زخرفة / ديجيتال …).
   ============================================================ */
(function () {
  'use strict';

  /* ---------- الأمثلة الحيّة ---------- */
  var PX = '<svg class="px-scene" viewBox="0 0 32 22" shape-rendering="crispEdges" aria-hidden="true">' +
    '<rect x="0" y="0" width="32" height="22" fill="#1a1c2c"/>' +
    '<rect x="0" y="8" width="32" height="6" fill="#333c57"/>' +
    '<rect x="23" y="3" width="3" height="3" fill="#ffcd75"/>' +
    '<rect x="4" y="4" width="1" height="1" fill="#f4f4f4"/><rect x="9" y="2" width="1" height="1" fill="#f4f4f4"/>' +
    '<rect x="15" y="5" width="1" height="1" fill="#f4f4f4"/><rect x="29" y="6" width="1" height="1" fill="#f4f4f4"/>' +
    '<rect x="7" y="9" width="2" height="5" fill="#566c86"/><rect x="9" y="7" width="3" height="7" fill="#566c86"/>' +
    '<rect x="12" y="5" width="3" height="9" fill="#566c86"/><rect x="15" y="8" width="3" height="6" fill="#566c86"/>' +
    '<rect x="18" y="10" width="2" height="4" fill="#566c86"/>' +
    '<rect x="0" y="13" width="32" height="9" fill="#38b764"/>' +
    '<rect x="0" y="17" width="32" height="5" fill="#257179"/>' +
    '<rect x="25" y="10" width="1" height="3" fill="#a05b2c"/><rect x="24" y="8" width="3" height="2" fill="#38b764"/>' +
    '<rect x="20" y="11" width="2" height="2" fill="#ffcd75"/><rect x="20" y="13" width="2" height="2" fill="#ef7d57"/>' +
    '<rect x="12" y="18" width="2" height="2" fill="#38b764"/><rect x="6" y="19" width="2" height="2" fill="#257179"/>' +
    '</svg>';

  var DEMOS = {
    min: '<i class="mi-dot"></i><i class="mi-line"></i><span class="mi-tx">VOLT<br>STUDIO</span><span class="mi-sm">02 — 2026</span>',
    max: '<i class="mx-b1"></i><i class="mx-b2"></i><i class="mx-st"></i><i class="mx-dots"></i><span class="mx-t">MORE</span><span class="mx-t2">IS MORE</span>',
    fut: '<i class="fu-grid"></i><i class="fu-orb"></i><i class="fu-bar"></i><span class="fu-t">2179</span><span class="fu-sm">SYSTEM ONLINE</span>',
    vec: '<i class="ve-sun"></i><i class="ve-h1"></i><i class="ve-h2"></i><i class="ve-bird"></i><span class="ve-t">FLAT</span>',
    col: '<i class="co-p1"></i><i class="co-p2"></i><i class="co-tape"></i><span class="co-t">CUT<br>&amp;PASTE</span><i class="co-halftone"></i>',
    ret: '<i class="re-waves"></i><i class="re-grain"></i><span class="re-t">GROOVY</span><span class="re-sm">EST. 1974</span>',
    cyb: '<i class="cy-grid"></i><i class="cy-scan"></i><span class="cy-t">NEON</span><span class="cy-sm">NIGHT CITY 04:12</span>',
    pop: '<i class="po-burst"></i><i class="po-dots"></i><span class="po-t">WOW!</span><span class="po-sm">SALE 50%</span>',
    gla: '<i class="gl-b1"></i><i class="gl-b2"></i><div class="gl-card"><b>Glass</b><span>BLUR · 18PX</span></div>',
    cla: '<i class="cl-1"></i><i class="cl-2"></i><i class="cl-3"></i><span class="cl-t">soft &amp; puffy</span>',
    px: PX + '<span class="px-t">8-BIT</span>',
    edi: '<span class="ed-kick">THE ISSUE</span><span class="ed-h">Quiet<br>Type</span><i class="ed-rule"></i><i class="ed-c1"></i><i class="ed-c2"></i><span class="ed-cap">No. 04</span>',
    y2k: '<i class="y2-bub b1"></i><i class="y2-bub b2"></i><i class="y2-star"></i><span class="y2-t">2000</span><span class="y2-sm">FUTURE IS NOW</span>',
    swi: '<i class="sw-grid"></i><i class="sw-red"></i><span class="sw-t">Grid</span><span class="sw-sm">Helvetica · 1957</span>',
    boh: '<i class="bo-arch"></i><i class="bo-sun"></i><i class="bo-leaf"></i><span class="bo-t">slow<br>living</span>',
    vic: '<i class="vi-frame"></i><i class="vi-orn">✦ ✦ ✦</i><span class="vi-t">The<br>Atelier</span><span class="vi-sm">MDCCCLXXXIV</span>',
    gra: '<i class="gr-spray"></i><i class="gr-drip d1"></i><i class="gr-drip d2"></i><span class="gr-t">VOLT</span><span class="gr-tag">#hub</span>',
    aur: '<i class="au-stars"></i><i class="au-a"></i><i class="au-b"></i><i class="au-c"></i><span class="au-t">aurora</span>',
    han: '<i class="ha-lines"></i><span class="ha-t">note to self</span><i class="ha-swoosh"></i><span class="ha-hl">remember</span>',
    sur: '<i class="su-eye"><i class="su-iris"></i></i><i class="su-moon"></i><span class="su-t">dream</span>',
    goat: '<i class="go-bolt"></i><span class="go-t">GOAT?</span><span class="go-sm">الأداة مش المصمم</span><span class="go-x">— VoltHub</span>'
  };

  window.DS_DEMOS = DEMOS;
  var STYLES = window.DS_STYLES || [];
  var FAMS = window.DS_FAMILIES || [];
  var famLabel = {};
  FAMS.forEach(function (f) { famLabel[f.id] = f.label; });

  var grid = document.getElementById('grid');
  var chipsBox = document.getElementById('chips');
  var qInput = document.getElementById('q');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var totalEl = document.getElementById('dsTotal');
  if (!grid) return;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function cardHTML(s) {
    var pal = (s.pal || []).map(function (c) {
      return '<i style="background:' + esc(c) + '" title="' + esc(c) + '"></i>';
    }).join('');
    var kws = (s.kws || []).map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('');
    return '' +
      '<article class="card" data-fam="' + esc(s.fam) + '" data-i="' + s.n + '">' +
        '<div class="demoWrap">' +
          '<span class="num">' + pad(s.n) + '</span>' +
          '<span class="famTag">' + esc(famLabel[s.fam] || '') + '</span>' +
          '<div class="d d-' + esc(s.demo) + '" aria-hidden="true">' + (DEMOS[s.demo] || '') + '</div>' +
        '</div>' +
        '<div class="body">' +
          '<div class="names"><span class="en-n">' + esc(s.en) + '</span><span class="ar-n">' + esc(s.ar) + '</span></div>' +
          '<p class="look">' + esc(s.look) + '</p>' +
          '<p class="when"><b>امتى تستخدمه:</b> ' + esc(s.when) + '</p>' +
          '<div class="meta"><div class="pal">' + pal + '</div><div class="kws">' + kws + '</div></div>' +
          '<details><summary>منين جاي + خد بالك</summary>' +
            '<p class="era">' + esc(s.era) + '</p>' +
            '<p class="warn"><b>خد بالك:</b> ' + esc(s.warn) + '</p>' +
          '</details>' +
        '</div>' +
      '</article>';
  }

  grid.innerHTML = STYLES.map(cardHTML).join('');
  if (totalEl) totalEl.textContent = ar(STYLES.length);

  /* ---------- الفلاتر ---------- */
  var counts = {};
  STYLES.forEach(function (s) { counts[s.fam] = (counts[s.fam] || 0) + 1; });

  var activeFam = 'all';
  chipsBox.innerHTML = FAMS.map(function (f) {
    var c = f.id === 'all' ? STYLES.length : (counts[f.id] || 0);
    if (!c) return '';
    return '<button class="chip' + (f.id === 'all' ? ' is-on' : '') + '" type="button" data-fam="' + f.id + '">' +
      esc(f.label) + ' <b>' + ar(c) + '</b></button>';
  }).join('');

  function apply() {
    var q = (qInput.value || '').trim().toLowerCase();
    var shown = 0;
    var cards = grid.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      var el = cards[i];
      var s = STYLES[+el.getAttribute('data-i') - 1];
      var okFam = activeFam === 'all' || s.fam === activeFam;
      var hay = [s.en, s.ar, s.look, s.when, s.era, (s.kws || []).join(' '), famLabel[s.fam] || ''].join(' ').toLowerCase();
      var okQ = !q || hay.indexOf(q) > -1;
      var show = okFam && okQ;
      el.style.display = show ? '' : 'none';
      el.classList.toggle('is-hit', !!q && show);
      if (show) shown++;
    }
    countEl.textContent = ar(shown) + ' من ' + ar(STYLES.length);
    emptyEl.classList.toggle('is-on', shown === 0);
  }

  chipsBox.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    activeFam = b.getAttribute('data-fam');
    var all = chipsBox.querySelectorAll('.chip');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-on', all[i] === b);
    apply();
  });

  var t = null;
  qInput.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(apply, 120);
  });

  apply();
})();
