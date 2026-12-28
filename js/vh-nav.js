/* ============================================================
   VoltHub — نافبار مشترك للصفحات المستقلة (١٦ ديسمبر ٢٠٢٦)
   الاستخدام في أي صفحة:
     <link rel="stylesheet" href="../css/vh-nav.css">
     <div id="vhNavMount"></div>
     ...
     <script src="../js/vh-nav.js"></script>
   بيركّب نفس نافبار index.html: براند + لينكات + بحث الموقع + حسابي + قائمة.
   البحث هنا بيفلتر صفحة الأدوات نفسها (نفس مربع بحث الصفحة) لأن
   بحث الموقع الكامل محتاج js/app.js اللي مش متحمّل في الصفحات دي.
   ============================================================ */
(function () {
  'use strict';

  var BASE = (function () {
    /* الصفحات دي جوه /pages/ — بنطلع مستوى فوقها */
    return /\/pages\//.test(location.pathname) ? '../' : '';
  })();

  var IC = {
    bolt: '<path d="M13.7 2.4 5.4 13.4h4.9L9.6 21.6 18.6 10.6h-5z" fill="currentColor" stroke="none"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.6 15.6 20 20"/>',
    burger: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    home: '<path d="M4 10.6 12 4l8 6.6V19a1.6 1.6 0 0 1-1.6 1.6H15v-6.1H9v6.1H5.6A1.6 1.6 0 0 1 4 19z"/>',
    compass: '<circle cx="12" cy="12" r="8.2"/><path d="M15.4 8.6l-2 4.8-4.8 2 2-4.8z"/>',
    games: '<path d="M7.6 9.2h8.8a4.4 4.4 0 0 1 4.3 5.2l-.5 2.3a2.3 2.3 0 0 1-4.1 1l-1.4-1.6H9.3l-1.4 1.6a2.3 2.3 0 0 1-4.1-1l-.5-2.3A4.4 4.4 0 0 1 7.6 9.2z"/><path d="M7.4 12.2v2.1M6.4 13.3h2.1M15.7 12.6h.01M17.4 14.1h.01"/>',
    tools: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M5.2 20c.6-3.4 3.4-5.4 6.8-5.4s6.2 2 6.8 5.4"/>',
    editor: '<path d="M9.2 8.2 5 12l4.2 3.8M14.8 8.2 19 12l-4.2 3.8"/>',
    dl: '<path d="M12 4.2v10.2M8.2 10.8 12 14.6l3.8-3.8M5 19.6h14"/>',
    refs: '<rect x="6" y="3.6" width="12" height="16.8" rx="2.8"/><path d="M10 17.4h4"/>',
    fav: '<path d="M12 4.2l2.5 5 5.5.8-4 3.9.95 5.5L12 16.8l-4.95 2.6.95-5.5-4-3.9 5.5-.8z"/>',
    plan: '<rect x="3.6" y="5.4" width="16.8" height="15" rx="3"/><path d="M8 3.4v3.6M16 3.4v3.6M3.6 10.2h16.8"/>',
    chal: '<path d="M8 4h8v4.6a4 4 0 0 1-8 0z"/><path d="M8 5.8H5.6a2.5 2.5 0 0 0 2.5 2.5M16 5.8h2.4a2.5 2.5 0 0 1-2.5 2.5M12 12.6V16M9.2 19.8h5.6"/>',
    about: '<circle cx="12" cy="12" r="8.2"/><path d="M12 11.2v5.2M12 8.1h.01"/>',
    cert: '<circle cx="12" cy="9.4" r="4.4"/><path d="M8.7 13.2 7.2 20.4l4.8-2.1 4.8 2.1-1.5-7.2"/>',
    text: '<path d="M4 7h9M4 12h15M4 17h6"/><path d="M18.6 6.4 20 7.8l-1.4 1.4"/>'
  };

  function svg(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[name] || '') + '</svg>';
  }

  var LINKS = [
    { href: BASE + 'index.html', label: 'الرئيسية', ico: 'home', k: 'home' },
    { href: BASE + 'pages/career.html', label: 'اكتشف مجالك', ico: 'compass', k: 'career' },
    { href: BASE + 'index.html#/games', label: 'الألعاب', ico: 'games', k: 'games' },
    { href: BASE + 'pages/all.html', label: 'كل الأدوات', ico: 'tools', k: 'tools' }
  ];

  var GROUPS = [
    { h: 'الرئيسية', items: [
      { href: BASE + 'index.html', label: 'الرئيسية', ico: 'home', k: 'home' },
      { href: BASE + 'pages/career.html', label: 'اكتشف مجالك', ico: 'compass', k: 'career' },
      { href: BASE + 'index.html#/games', label: 'الألعاب', ico: 'games', k: 'games' }
    ] },
    { h: 'أدوات وحساب', items: [
      { href: BASE + 'pages/all.html', label: 'كل الأدوات', ico: 'tools', k: 'tools' },
      { href: BASE + 'index.html#/account', label: 'حسابي', ico: 'user', k: 'account' },
      { href: BASE + 'index.html#/plan', label: 'خططي', ico: 'plan', k: 'plan' },
      { href: BASE + 'index.html#/favorites', label: 'المفضلة', ico: 'fav', k: 'favorites' },
      { href: BASE + 'index.html#/challenges', label: 'التحديات', ico: 'chal', k: 'challenges' },
      { href: BASE + 'index.html#/quickrefs', label: 'مراجع سريعة', ico: 'refs', k: 'quickrefs' },
      { href: BASE + 'index.html#/dl', label: 'مدير التحميل', ico: 'dl', k: 'dl' },
      { href: BASE + 'pages/playground.html', label: 'محرر', ico: 'editor', k: 'editor' },
      { href: BASE + 'pages/text-animations.html', label: 'حركات النص', ico: 'text', k: 'textanim' },
      { href: BASE + 'pages/request.html', label: 'اطلب شهادتك', ico: 'cert', k: 'certs' },
      { href: BASE + 'index.html#/about', label: 'من أنا', ico: 'about', k: 'about' }
    ] }
  ];

  var mount = document.getElementById('vhNavMount');
  if (!mount) return;
  var active = mount.getAttribute('data-active') || 'tools';

  var linksHTML = LINKS.map(function (l) {
    return '<a href="' + l.href + '"' + (l.k === active ? ' class="is-on"' : '') + '>' + l.label + '</a>';
  }).join('');

  var rowsHTML = GROUPS.map(function (g) {
    return '<div class="vhn-grp-h">' + g.h + '</div>' + g.items.map(function (it) {
      return '<a class="vhn-row' + (it.k === active ? ' is-on' : '') + '" href="' + it.href + '">' +
        svg(it.ico) + '<span>' + it.label + '</span></a>';
    }).join('');
  }).join('');

  mount.outerHTML =
    '<header class="vhn"><div class="vhn-in">' +
      '<a class="vhn-brand" href="' + BASE + 'index.html" aria-label="VoltHub — الرئيسية">' +
        '<span class="vhn-mark">' + svg('bolt') + '</span>' +
        '<span class="vhn-tx"><b>Volt<span>Hub</span></b><i>ROADMAPS</i></span>' +
      '</a>' +
      '<nav class="vhn-links" aria-label="روابط سريعة">' + linksHTML + '</nav>' +
      '<div class="vhn-search" role="search">' +
        '<input id="vhnSearch" type="search" placeholder="دوّر على أداة… PDF، صورة، JSON" autocomplete="off" aria-label="بحث في الأدوات">' +
        '<span class="vhn-ico">' + svg('search') + '</span>' +
      '</div>' +
      '<a class="vhn-acc" href="' + BASE + 'index.html#/account">حسابي</a>' +
      '<button class="vhn-menu-btn" id="vhnMenuBtn" type="button" aria-expanded="false" aria-controls="vhnMenu">' +
        svg('burger') + '<span>القائمة</span></button>' +
    '</div></header>' +
    '<div class="vhn-scrim" id="vhnScrim"></div>' +
    '<aside class="vhn-menu" id="vhnMenu" role="dialog" aria-modal="true" aria-label="قائمة الموقع">' +
      '<span class="vhn-grip" aria-hidden="true"></span>' +
      '<div class="vhn-menu-top"><h2 class="vhn-menu-title">القائمة</h2>' +
        '<button class="vhn-menu-x" id="vhnMenuClose" type="button" aria-label="إغلاق القائمة">✕</button></div>' +
      '<div class="vhn-menu-body">' + rowsHTML + '</div>' +
    '</aside>';

  var menu = document.getElementById('vhnMenu');
  var scrim = document.getElementById('vhnScrim');
  var btn = document.getElementById('vhnMenuBtn');
  var x = document.getElementById('vhnMenuClose');

  function openMenu(on) {
    menu.classList.toggle('is-on', on);
    scrim.classList.toggle('is-on', on);
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on) { try { menu.focus(); } catch (e) {} }
  }
  btn.addEventListener('click', function () { openMenu(!menu.classList.contains('is-on')); });
  x.addEventListener('click', function () { openMenu(false); });
  scrim.addEventListener('click', function () { openMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openMenu(false); });

  /* بحث النافبار بيفلتر نفس صفحة الأدوات (مربع البحث بتاعها) */
  var q = document.getElementById('vhnSearch');
  var pageQ = document.getElementById('q');
  if (q && pageQ) {
    q.addEventListener('input', function () {
      pageQ.value = q.value;
      pageQ.dispatchEvent(new Event('input', { bubbles: true }));
    });
  } else if (q) {
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') location.href = BASE + 'index.html';
    });
  }
})();
