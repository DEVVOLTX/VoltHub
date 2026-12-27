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
      href: '/games/voltx-racing/', art: 'vx', featured: true
    },
    {
      id: 'city', name: 'مدينتي', en: 'My City', kind: 'بناء', size: '١.٣ ميجا',
      desc: 'مدينة 3D تبنى فيها بنفسك: بيوت وعمارات ومحلات ومدارس، رصيد محدود وسكان بيدفعوا كل ساعة، ونهار وليل بيغيّروا شكل المدينة. الكاميرا حرة، والبناء بيتحفظ على جهازك.',
      href: '/games/city/', art: 'ct', featured: true
    },
    {
      id: 'quran', name: 'رحلة الآيات', en: 'Verse Journey', kind: 'قصص', size: '٦٠ كيلو',
      desc: 'لعبة تعليمية: تمشي في عالم وتجمع آيات، وكل آية تفتح قصتها وسؤالها، وفي الآخر امتحان ترتيب أحداث. المرحلة الأولى: سفينة نوح.',
      href: '/games/quran/', art: 'qr'
    },
    {
      id: 'logic', name: 'مختبر المنطق', en: 'Logic Lab', kind: 'ذكاء', size: '٣٦ كيلو',
      desc: 'بوابات AND و OR و NOT و NAND و NOR و XOR و XNOR: توصّل 0 و 1 وتشوف المخرج، والجدول بيتكتب قدامك. وفي الآخر جامع نصفي وكامل بـ1+1=10.',
      href: '/games/logic/', art: 'lg'
    },
    {
      id: 'sudoku', name: 'سودوكو', en: 'Sudoku', kind: 'ذكاء', size: '١٨ كيلو',
      desc: '٩×٩ بتلات مستويات. ملاحظات صغيرة للمرشحين، عدّاد غلطات، مؤقت، واللعبة بتتحفظ لو خرجت ورجعت.',
      href: '/games/sudoku/', art: 'sd'
    },
    {
      id: 'tetris', name: 'بلوك دروب', en: 'Block Drop', kind: 'كلاسيك', size: '١٥٦ كيلو',
      desc: 'الكلاسيك بتاع البلوكات. أسهم الكيبورد، والسرعة بتزيد كل مستوى.',
      href: '/games/tetris/', art: 'tt'
    },
    {
      id: 'snake', name: 'سنايك', en: 'Snake', kind: 'كلاسيك', size: '١٠ كيلو',
      desc: 'الحيّة الكلاسيكية: كُل النقط وطوّل، وخلي بالك من نفسك ومن الحيطة.',
      href: '/games/snake/', art: 'sn'
    },
    {
      id: '2048', name: '٢٠٤٨', en: '2048', kind: 'أرقام', size: '١٠٠ كيلو',
      desc: 'اسحب واجمع الأرقام لحد ٢٠٤٨. أسهل واحدة تتعلمها، وأصعب واحدة تسيبها.',
      href: '/games/2048/', art: 'tf'
    },
    {
      id: 'solitaire', name: 'سوليتير', en: 'Solitaire', kind: 'كوتشينة', size: '٥٦ كيلو',
      desc: 'كلوندايك كامل. تسحب، ترتّب، وتخلّص الطاولة في دقيقتين.',
      href: '/games/solitaire/', art: 'sl'
    },
    {
      id: 'chess', name: 'شطرنج', en: 'Chess', kind: 'ذكاء', size: '٢٣٢ كيلو',
      desc: 'الشطرنج الكامل: حركات قانونية، تراجع عن النقلة، وتلعب ضد الكمبيوتر أو مع صاحبك.',
      href: '/games/chess/', art: 'ch'
    },
    {
      id: 'wordle', name: 'كلمة اليوم', en: 'Word Day', kind: 'ذكاء', size: '١٨٤ كيلو',
      desc: '٦ محاولات تخمّن كلمة إنجليزي من ٥ حروف. الأخضر في مكانه، الأصفر في مكان تاني.',
      href: '/games/wordle/', art: 'wd'
    },
    {
      id: 'laser', name: 'ليزر فورتريس', en: 'Laser Fortress', kind: 'أكشن', size: '٥٣٢ كيلو',
      desc: 'دافع عن القلعة في الفضاء: عدو بيقرب، وإنت بتضرب بالليزر. جلسة ٣ دقايق.',
      href: '/games/laser/', art: 'lz'
    },
    {
      id: 'blockworld', name: 'عالم المكعبات', en: 'Block World', kind: 'أكشن', size: '١.٤ ميجا',
      desc: 'عالم 3D مفتوح تبنيه وتكسر فيه بلوك بلوك: عشب وحجر وخشب وزجاج ونيون. بتمشي وتنط وتطير، والبناء بيتحفظ على جهازك.',
      href: '/games/blockworld/', art: 'bw'
    },
    {
      id: 'cat-trap', name: 'مطاردة القطة', en: 'Cat Trap', kind: 'بازل', size: '٩٥٠ كيلو',
      desc: 'قطة بتتحرك كل ما تدوس. سدّ عليها الطرق بدواير قبل ما تلاقي مخرج — بازل تفكير سريع في أقل من دقيقة.',
      href: '/games/cat-trap/', art: 'emCat'
    },
    {
      id: 'bubbles', name: 'فقاعات', en: 'Bubbles', kind: 'أرкад', size: '٨٤ كيلو',
      desc: 'صوّب وأطلق فقاعة بلون الفقاعات اللي جنبها، وفجّر ٣ أو أكتر قبل ما اللوح ينزل عليك.',
      href: '/games/bubbles/', art: 'emBub'
    },
    {
      id: 'match3', name: 'ثلاثة في صف', en: 'Match 3', kind: 'بازل', size: '٥٦ كيلو',
      desc: 'بدّل مربعين متجاورين واعمل صف ٣ ألوان. كل ما تعمل سلسلة أطول، السكور يزيد أسرع.',
      href: '/games/match3/', art: 'emM3'
    },
    {
      id: 'blocks', name: 'بلوك إت', en: 'Block It', kind: 'بازل', size: '٣٦ كيلو',
      desc: 'قطع بتنزل واحدة واحدة: لفّها وحطها في المكان اللي يكمّل صف أو عمود قبل ما اللوح يتملى.',
      href: '/games/blocks/', art: 'emBlk'
    },
    {
      id: 'mines', name: 'ألغام الإيموجي', en: 'Emoji Minesweeper', kind: 'ذكاء', size: '٦٨ كيلو',
      desc: 'كانسة ألغام بالإيموجي: الأرقام بتقول القنابل اللي حوالين المربع. كشف صح، وعلّم على القنابل.',
      href: '/games/mines/', art: 'emMine'
    },
    {
      id: 'hextris', name: 'هيكستريس', en: 'Hextris', kind: 'أرкад', size: '١.٧ ميجا',
      desc: 'قطع بتقع على سداسي بيلف. لفّه يمين وشمال عشان تجمّع ٣ ألوان وتفضّي قبل ما يتملى.',
      href: '/games/hextris/', art: 'emHex'
    },
    {
      id: 'tower', name: 'أبراج الدفاع', en: 'Tower Defense', kind: 'استراتيجية', size: '٧٦ كيلو',
      desc: 'حط أبراج على الخريطة وأوقف الموجات. كل برج ليه سعر ومدى، والموجة الجاية أصعب.',
      href: '/games/tower/', art: 'emTwr'
    },
    {
      id: 'racer', name: 'سباق الطريق', en: 'Pseudo-3D Racer', kind: 'سباق', size: '١.٢ ميجا',
      desc: 'طريق لانهائي بمنظور ثلاثي الأبعاد: خد الغرز، تفادى العربيات، وعدّي أطول مسافة.',
      href: '/games/racer/', art: 'emRac'
    },
    {
      id: 'chef', name: 'شيف', en: 'Chef', kind: 'طبخ', size: '٥٦ كيلو',
      desc: 'مطبخ في لعب: استقبل الطلبات، جهّز الأطباق، وارميها في السلة — كل ما تسرّع، السكور يعلى.',
      href: '/games/chef/', art: 'emChef'
    },
    {
      id: 'radius', name: 'ريديس ريد', en: 'Radius Raid', kind: 'تصويب', size: '١٦٠ كيلو',
      desc: 'مركبة في نص الشاشة بتضرب موجات من كل ناحية. اجمع النقط، طوّر نفسك، ومتسيبش حد يلمسك.',
      href: '/games/radius/', art: 'emRad'
    },
    {
      id: 'spartan', name: 'سبارتن', en: 'The Last Spartan', kind: 'أكشن', size: '٥٦ كيلو',
      desc: 'أرينا أرкад: عدو بيحيط بيك، اضرب وصدّ وانط، و«Spartan Charge» تكتسح بيه. جولة قصيرة وسكور.',
      href: '/games/spartan/', art: 'emSp'
    },
    {
      id: 'code-quiz', name: 'كمّل الكود', en: 'Code Quiz', kind: 'ذكاء', size: '١٣ كيلو',
      desc: 'سطر كود ناقص و٣ اختيارات، وعندك ٧ ثواني. صح = سكور ووقت، غلط = قلب. ١٠ أسئلة من مواضيع المنصة.',
      href: '/games/code-quiz/', art: 'emCq'
    },
    {
      id: 'charge-run', name: 'سباق الشحنة', en: 'Charge Run', kind: 'أرкад', size: '١٢ كيلو',
      desc: 'إنت شحنة كهرباء جوه كابل: انط واتزحلق، اجمع الڤولت، وابعد عن الشورت. السرعة بتزيد كل ما تطول.',
      href: '/games/charge-run/', art: 'emCr'
    }
  ];

  var FILTERS = ['الكل', 'بازل', 'أرкад', 'أكشن', 'ذكاء', 'كلاسيك', 'أرقام', 'كوتشينة', 'استراتيجية', 'بناء', 'سباق', 'طبخ', 'تصويب', 'مغامرة', 'قصص'];

  var ART = {
    ct: '<div class="cta"><svg viewBox="0 0 520 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ctsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2140"/><stop offset="1" stop-color="#0b0818"/></linearGradient><radialGradient id="ctglow" cx="50%" cy="14%" r="62%"><stop offset="0" stop-color="#f0c88c" stop-opacity=".4"/><stop offset="1" stop-color="#f0c88c" stop-opacity="0"/></radialGradient></defs><rect width="520" height="190" fill="url(#ctsky)"/><rect width="520" height="190" fill="url(#ctglow)"/><polygon points="70,104 260,186 450,104 260,22" fill="#b3aa9b" opacity=".5"/><polygon points="70,104 260,186 450,104 260,22" fill="none" stroke="rgba(255,255,255,.16)"/><g stroke="rgba(255,255,255,.09)"><line x1="118" y1="80" x2="308" y2="162"/><line x1="166" y1="56" x2="356" y2="138"/><line x1="214" y1="32" x2="404" y2="114"/><line x1="118" y1="128" x2="308" y2="46"/><line x1="166" y1="152" x2="356" y2="70"/><line x1="214" y1="176" x2="404" y2="94"/></g><polygon points="125,80 150,92.5 150,138.5 125,126" fill="#d3c9b7"/><polygon points="150,92.5 175,80 175,126 150,138.5" fill="#e8e0d2"/><polygon points="150,67.5 175,80 150,92.5 125,80" fill="#f4eee3"/><polygon points="193,116 212,125.5 212,155.5 193,146" fill="#c9bfad"/><polygon points="212,125.5 231,116 231,146 212,155.5" fill="#ded4c4"/><polygon points="212,106.5 231,116 212,125.5 193,116" fill="#efe7db"/><polygon points="273,76 300,89.5 300,147.5 273,134" fill="#8e5738"/><polygon points="300,89.5 327,76 327,134 300,147.5" fill="#b4734a"/><polygon points="300,62.5 327,76 300,89.5 273,76" fill="#c98a5e"/><polygon points="237,90 252,97.5 252,119.5 237,112" fill="#cbbfad"/><polygon points="252,97.5 267,90 267,112 252,119.5" fill="#e4dbcb"/><polygon points="252,82.5 267,90 252,97.5 237,90" fill="#f2ece1"/><polygon points="94,117 108,124.0 108,141.0 94,134" fill="#b3a99b"/><polygon points="108,124.0 122,117 122,134 108,141.0" fill="#d6cec2"/><polygon points="108,110.0 122,117 108,124.0 94,117" fill="#e8e2d8"/><polygon points="355,112 372,120.5 372,146.5 355,138" fill="#a5aeb2"/><polygon points="372,120.5 389,112 389,138 372,146.5" fill="#c9d0d3"/><polygon points="372,103.5 389,112 372,120.5 355,112" fill="#dfe4e6"/><polygon points="319,93 332,99.5 332,118.5 319,112" fill="#d3c9b7"/><polygon points="332,99.5 345,93 345,112 332,118.5" fill="#e8e0d2"/><polygon points="332,86.5 345,93 332,99.5 319,93" fill="#f4eee3"/><rect x="150" y="146" width="222" height="36" rx="11" fill="rgba(10,8,22,.8)" stroke="rgba(255,255,255,.15)"/><rect x="162" y="152" width="26" height="24" rx="7" fill="rgba(255,255,255,.14)"/><rect x="202" y="152" width="26" height="24" rx="7" fill="rgba(255,255,255,.14)"/><rect x="242" y="152" width="26" height="24" rx="7" fill="#f2a13c"/><rect x="282" y="152" width="26" height="24" rx="7" fill="rgba(255,255,255,.14)"/><rect x="322" y="152" width="26" height="24" rx="7" fill="rgba(255,255,255,.14)"/></svg></div>',
    lg: '<div class="lg"><div class="lg-grid"></div>' +
        '<span class="lg-in a">0</span><span class="lg-in b">1</span>' +
        '<div class="lg-gate">AND</div><div class="lg-wire"></div>' +
        '<div class="lg-lamp"></div></div>',
    sd: '<div class="sd"><div class="sd-b">' +
        '<i></i><i>5</i><i></i><i></i><i>3</i><i></i><i></i><i></i><i></i>' +
        '<i>6</i><i></i><i></i><i></i><i></i><i></i><i></i><i>9</i><i></i>' +
        '<i></i><i>9</i><i>8</i><i></i><i></i><i></i><i></i><i></i><i>6</i>' +
        '<i>8</i><i></i><i></i><i></i><i>6</i><i></i><i></i><i></i><i>3</i>' +
        '<i>4</i><i></i><i></i><i>8</i><i></i><i>3</i><i></i><i></i><i>1</i>' +
        '<i>7</i><i></i><i></i><i></i><i>2</i><i></i><i></i><i></i><i>6</i>' +
        '<i></i><i>6</i><i></i><i></i><i></i><i></i><i>2</i><i>8</i><i></i>' +
        '<i></i><i></i><i></i><i>4</i><i>1</i><i>9</i><i></i><i></i><i>5</i>' +
        '<i></i><i></i><i></i><i></i><i>8</i><i></i><i></i><i>7</i><i>9</i>' +
        '</div></div>',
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
        '<i class="bw-c c1"></i><i class="bw-c c2"></i><i class="bw-c c3"></i><i class="bw-c c4"></i><i class="bw-c c5"></i></div>',
    emCat: '<div class="gm-em">🐱</div>',
    emBub: '<div class="gm-em">🫧</div>',
    emM3: '<div class="gm-em">🍬</div>',
    emBlk: '<div class="gm-em">🧱</div>',
    emMine: '<div class="gm-em">💣</div>',
    emHex: '<div class="gm-em">⬡</div>',
    emTwr: '<div class="gm-em">🏰</div>',
    emRac: '<div class="gm-em">🏎️</div>',
    emChef: '<div class="gm-em">🍳</div>',
    emRad: '<div class="gm-em">🚀</div>',
    emSp: '<div class="gm-em">🛡️</div>',
    emCq: '<div class="gm-em">⌨️</div>',
    emCr: '<div class="gm-em">⚡</div>'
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
        '<p class="gm-note">⚡ كل الألعاب بتشتغل من غير إنترنت، وأعلى نتيجة بتتحفظ على جهازك — ولو داخل بحساب بتتزامن معاه.</p>' +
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

  window.VHL_GAMES = { render: render, games: GAMES };
})();
