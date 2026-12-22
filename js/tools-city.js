/* ============================================================
   VoltHub — tools-city.js
   بيسجّل أداة «مخطّط المدينة 3D» في سجل الأدوات، وبيحمّل
   المخطّط (games/city/planner.js) وقت ما الأداة تفتح بس —
   عشان صفحة الأدوات تفضل خفيفة ومتحمّلش three.js من الأول.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  var ICON = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">' +
    '<path d="M3 19V9l5-3v13M8 19V6l6-3v16M14 19V10l7 3v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M2 19h20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  T.meta.cityplan = {
    title: 'مخطّط المدينة 3D',
    icon: ICON,
    desc: 'حط مباني ومناطق على أرض وشوفها 3D، وصدّر صورة PNG بترويسة جاهزة للعرض'
  };

  /* الستايل بيتحمّل مرة واحدة بس */
  var cssLoaded = false;
  function loadCSS() {
    if (cssLoaded) return;
    cssLoaded = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '/games/city/city.css';
    document.head.appendChild(l);
  }

  function mountPlanner(root) {
    loadCSS();
    root.innerHTML = '<div style="padding:26px 0;text-align:center;color:#b3aad6;font-size:13px">بيفتح المخطّط…</div>';
    import('/games/city/planner.js').then(function (mod) {
      root.innerHTML = '';
      try {
        mod.mount(root, { full: false });
      } catch (e) {
        root.innerHTML = '<p style="color:#ffb4b4;font-size:13px">المخطّط محتاج WebGL — جرب متصفح تاني أو افتحه في صفحة كاملة.</p>';
      }
    }).catch(function () {
      root.innerHTML = '<p style="color:#ffb4b4;font-size:13px">مش قادر أحمّل المخطّط — اتأكد من النت وجرب تاني.</p>';
    });
  }

  /* بنلفّ mount الأصلي بدل ما نلمسه */
  var prevMount = T.mount;
  T.mount = function (id, root) {
    if (id === 'cityplan') { mountPlanner(root); return true; }
    return prevMount.call(T, id, root);
  };
})();
