/* ============================================================
   VoltHub — قاعة الأركيد
   صفحة الألعاب (#/games) + كارت «خد بريك» اللي في الرئيسية.
   كل لعبة صفحة مستقلة جوه games/<name>/index.html
   (أوفلاين، من غير أي iframe لدومين تاني).
   ============================================================ */
(function () {
  'use strict';

  var GAMES = [
    {
      id: 'voltx', name: 'فولتكس ريسينج', en: 'VOLTX Racing', kind: '3D', size: '١.٤ ميجا',
      desc: 'أول لعبة 3D في القاعة: عربية بتسوقها على تراك حقيقي، كاميرا خلف العربية، عداد سرعة، وفرامل. جلسة دقيقتين.',
      href: 'games/voltx-racing/', art: 'vx', featured: true
    },
    {
      id: 'quran', name: 'رحلة الآيات', en: 'Verse Journey', kind: 'قصص', size: '٦٠ كيلو',
      desc: 'لعبة تعليمية: تمشي في عالم وتجمع آيات، وكل آية تفتح قصتها وسؤالها، وفي الآخر امتحان ترتيب أحداث. المرحلة الأولى: سفينة نوح.',
      href: 'games/quran/', art: 'qr'
    },
    {
      id: 'tetris', name: 'بلوك دروب', en: 'Block Drop', kind: 'كلاسيك', size: '١٥٦ كيلو',
      desc: 'الكلاسيك بتاع البلوكات. أسهم الكيبورد، والسرعة بتزيد كل مستوى.',
      href: 'games/tetris/', art: 'tt'
    },
    {
      id: 'snake', name: 'سنايك', en: 'Snake', kind: 'كلاسيك', size: '١٠ كيلو',
      desc: 'الحيّة الكلاسيكية: كُل النقط وطوّل، وخلي بالك من نفسك ومن الحيطة.',
      href: 'games/snake/', art: 'sn'
    },
    {
      id: '2048', name: '٢٠٤٨', en: '2048', kind: 'أرقام', size: '١٠٠ كيلو',
      desc: 'اسحب واجمع الأرقام لحد ٢٠٤٨. أسهل واحدة تتعلمها، وأصعب واحدة تسيبها.',
      href: 'games/2048/', art: 'tf'
    },
    {
      id: 'solitaire', name: 'سوليتير', en: 'Solitaire', kind: 'كوتشينة', size: '٥٦ كيلو',
      desc: 'كلوندايك كامل. تسحب، ترتّب، وتخلّص الطاولة في دقيقتين.',
      href: 'games/solitaire/', art: 'sl'
    },
    {
      id: 'chess', name: 'شطرنج', en: 'Chess', kind: 'ذكاء', size: '٢٣٢ كيلو',
      desc: 'الشطرنج الكامل: حركات قانونية، تراجع عن النقلة، وتلعب ضد الكمبيوتر أو مع صاحبك.',
      href: 'games/chess/', art: 'ch'
    },
    {
      id: 'wordle', name: 'كلمة اليوم', en: 'Word Day', kind: 'ذكاء', size: '١٨٤ كيلو',
      desc: '٦ محاولات تخمّن كلمة إنجليزي من ٥ حروف. الأخضر في مكانه، الأصفر في مكان تاني.',
      href: 'games/wordle/', art: 'wd'
    },
    {
      id: 'laser', name: 'ليزر فورتريس', en: 'Laser Fortress', kind: 'أكشن', size: '٥٣٢ كيلو',
      desc: 'دافع عن القلعة في الفضاء: عدو بيقرب، وإنت بتضرب بالليزر. جلسة ٣ دقايق.',
      href: 'games/laser/', art: 'lz'
    },
    {
      id: 'blockworld', name: 'عالم المكعبات', en: 'Block World', kind: 'أكشن', size: '١.٤ ميجا',
      desc: 'عالم 3D مفتوح تبنيه وتكسر فيه بلوك بلوك: عشب وحجر وخشب وزجاج ونيون. بتمشي وتنط وتطير، والبناء بيتحفظ على جهازك.',
      href: 'games/blockworld/', art: 'bw'
    }
  ];

  var FILTERS = ['الكل', 'قصص', 'كلاسيك', 'أرقام', 'كوتشينة', 'ذكاء', 'أكشن'];

  var ART = {
    qr: '<div class="qr"><div class="qr-glow"></div>' +
        '<i class="qr-st s1"></i><i class="qr-st s2"></i><i class="qr-st s3"></i><i class="qr-st s4"></i>' +
        '<div class="qr-mt"></div><div class="qr-dune"></div>' +
        '<div class="qr-sc"><i></i><i></i><i></i></div></div>',
    vx: '<div class="vx"><div class="vx-sky"></div><div class="vx-road"></div>' +
        '<div class="vx-dash"></div><div class="vx-car"></div>' +
        '<span class="vx-badge">3D · REAL TIME</span></div>',
    tt: '<div class="tt"><div class="tt-b"></div></div>',
    tf: '<div class="tf"><div class="tf-b">' +
        '<i class="on2">2</i><i class="on4">4</i><i class="on8">8</i><i class="on16">16</i>' +
        '<i class="on4">4</i><i class="on8">8</i><i class="on2">2</i><i class="on32">32</i>' +
        '<i class="on8">8</i><i class="on2">2</i><i class="on16">16</i><i></i>' +
        '<i class="on2">2</i><i></i><i></i><i></i>' +
        '</div></div>',
    sl: '<div class="sl"><div class="sl-in">' +
        '<div class="sl-c sl-back sl-b1"></div><div class="sl-c sl-back sl-b2"></div>' +
        '<div class="sl-c sl-face sl-f1">♣<small>A</small></div>' +
        '<div class="sl-c sl-face sl-f2">♥<small>K</small></div>' +
        '</div></div>',
    sn: '<div class="sn"><div class="sn-b">' +
        '<i></i><i></i><i></i><i></i><i></i><i></i>' +
        '<i></i><i></i><i class="c"></i><i></i><i class="f"></i><i></i>' +
        '<i></i><i class="c"></i><i class="c"></i><i class="c"></i><i class="c"></i><i></i>' +
        '<i></i><i class="c"></i><i></i><i></i><i></i><i></i>' +
        '</div></div>',
    ch: '<div class="ch"><div class="ch-b">' +
        '<b class="w n1">♞</b><b class="k n2">♛</b>' +
        '</div></div>',
    wd: '<div class="wd"><div class="wd-r">' +
        '<i class="g">V</i><i class="y">O</i><i class="x">L</i><i class="g">T</i><i class="e">H</i>' +
        '</div></div>',
    lz: '<div class="lz"><div class="lz-sky"></div>' +
        '<div class="lz-beam"></div><div class="lz-beam b2"></div>' +
        '<div class="lz-ship"></div><div class="lz-fort"></div></div>',
    bw: '<div class="bw"><div class="bw-sky"></div><div class="bw-ground"></div>' +
        '<i class="bw-c c1"></i><i class="bw-c c2"></i><i class="bw-c c3"></i><i class="bw-c c4"></i><i class="bw-c c5"></i></div>'
  };

  function cardHTML(g) {
    return '<a class="gm-card' + (g.featured ? ' featured' : '') + '" href="' + g.href + '" data-kind="' + g.kind + '">' +
      '<div class="gm-art">' +
        '<span class="gm-tag">' + g.kind + '</span>' +
        (ART[g.art] || '') +
      '</div>' +
      '<div class="gm-body">' +
        '<div class="gm-title"><b>' + g.name + '</b><i>' + g.en + '</i></div>' +
        '<p>' + g.desc + '</p>' +
        '<div class="gm-meta"><span>' + g.kind + '</span><span class="acc">أوفلاين</span><span>' + g.size + '</span></div>' +
        '<span class="gm-play">العب دلوقتي ←</span>' +
      '</div>' +
    '</a>';
  }

  /* ---------- صفحة الألعاب ---------- */
  function render(app) {
    var chips = FILTERS.map(function (f, i) {
      return '<button type="button" class="' + (i === 0 ? 'on' : '') + '" data-f="' + f + '">' + f + '</button>';
    }).join('');

    app.innerHTML =
      '<div class="arcade">' +
        '<div class="arc-head">' +
          '<span class="arc-eyebrow"><span class="dot"></span> قاعة الأركيد</span>' +
          '<h1>الألعاب</h1>' +
          '<p>' + GAMES.length + ' ألعاب بتشتغل جوه الموقع نفسه. من غير تحميل، ومن غير نت، ومن غير ما تسيب الصفحة.</p>' +
          '<div class="arc-line"></div>' +
        '</div>' +
        '<div class="arc-chips" id="arcChips">' + chips + '</div>' +
        '<div class="arc-grid" id="arcGrid">' + GAMES.map(cardHTML).join('') + '</div>' +
        '<p class="gm-note">⚡ كل الألعاب بتشتغل من غير إنترنت، وأعلى نتيجة بتتحفظ على جهازك.</p>' +
      '</div>';

    var grid = document.getElementById('arcGrid');
    var box = document.getElementById('arcChips');
    if (!grid || !box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var f = b.getAttribute('data-f');
      Array.prototype.forEach.call(box.children, function (c) { c.classList.toggle('on', c === b); });
      Array.prototype.forEach.call(grid.children, function (card) {
        card.style.display = (f === 'الكل' || card.getAttribute('data-kind') === f) ? '' : 'none';
      });
    });
  }

  /* ---------- كارت «خد بريك» في الرئيسية ---------- */
  function breakCardHTML() {
    return '<a class="bk" href="#/games" style="text-decoration:none;color:inherit">' +
      '<div>' +
        '<span class="bk-badge">☕ ٥ دقايق</span>' +
        '<h3>خد بريك؟</h3>' +
        '<p>' + GAMES.length + ' ألعاب صغيرة جوه الموقع. تلعب دقيقتين وترجع تكمّل، من غير ما تسيب الصفحة ولا تحمّل حاجة.</p>' +
        '<span class="bk-cta">افتح قاعة الأركيد ←</span>' +
      '</div>' +
      '<div class="bk-tiles">' +
        '<div class="bk-tile"><div class="bk-mini"><div class="bk-blocks">' +
          '<i class="p"></i><i class="p"></i><i></i><i></i>' +
          '<i></i><i class="p"></i><i></i><i></i>' +
          '<i class="c"></i><i class="c"></i><i class="c"></i><i></i>' +
          '<i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i>' +
        '</div></div><span>تترس</span></div>' +
        '<div class="bk-tile"><div class="bk-mini"><div class="bk-cards">' +
          '<i class="bk1"></i><i class="bk2">♥</i>' +
        '</div></div><span>سوليتير</span></div>' +
        '<div class="bk-tile"><div class="bk-mini"><div class="bk-tiles-mini">' +
          '<i class="t2">2</i><i class="t8">8</i><i class="t16">16</i>' +
        '</div></div><span>٢٠٤٨</span></div>' +
      '</div>' +
    '</a>';
  }

  window.VHL_GAMES = { render: render, breakCardHTML: breakCardHTML, games: GAMES };
})();
