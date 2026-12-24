/* ============================================================
   VoltHub — إعداد «العرض بالعرض» (٢١ ديسمبر ٢٠٢٦)
   - بيقرا localStorage['volthub.landscape.v1'] وقت التحميل وبيحط كلاس
     vh-landscape على <html> على طول — قبل أي رسم، فمفيش وميض.
   - مفيش زرار هنا خالص: التحكم من «الإعدادات» بس.
   - API: VHLandscape.isOn() · set(on) · toggle() · fullscreen() ·
          exitFullscreen() · isFullscreen() · onChange(fn)
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'volthub.landscape.v1';
  var CLS = 'vh-landscape';
  var root = document.documentElement;
  var subs = [];

  function read() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function write(v) { try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} }

  /* ---------- ستايل الدوران (بيتحقن قبل الرسم) ---------- */
  function injectCSS() {
    if (document.getElementById('vhLandCSS')) return;
    var st = document.createElement('style');
    st.id = 'vhLandCSS';
    st.textContent = [
      'html.vh-landscape{overflow:hidden}',
      'html.vh-landscape body{',
      'position:fixed;top:0;left:0;',
      'width:100vh;height:100vw;min-height:0;max-height:100vw;max-width:100vh;',
      'transform-origin:0 0;',
      'transform:rotate(90deg) translateY(-100%);',
      'overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}',
      'html.vh-landscape body>*{min-width:0}',
      /* المحتوى بيتنسّق بعرض ١٠٠٪ من الجسم (= ١٠٠vh = العرض بالعرض الحقيقي) */
      'html.vh-landscape #app,html.vh-landscape main{min-width:0;width:100%;max-width:100%}'
    ].join('');
    (document.head || root).appendChild(st);
  }

  function apply(on, quiet) {
    if (on) root.classList.add(CLS); else root.classList.remove(CLS);
    /* محاولة قفل الاتجاه — بتنجح على أندرويد كروم جوه ملء الشاشة، وبنسكت لو رفض */
    try {
      if (window.screen && screen.orientation) {
        if (on && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
        else if (!on && screen.orientation.unlock) screen.orientation.unlock();
      }
    } catch (e) {}
    if (!quiet) subs.forEach(function (f) { try { f(on); } catch (e) {} });
  }

  var api = {
    key: KEY,
    isOn: function () { return root.classList.contains(CLS); },
    set: function (on) { write(!!on); apply(!!on); return !!on; },
    toggle: function () { return api.set(!api.isOn()); },
    onChange: function (f) { if (typeof f === 'function') subs.push(f); },
    isFullscreen: function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
    fullscreen: function () {
      var el = root;
      try {
        if (el.requestFullscreen) return el.requestFullscreen();
        if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen();
      } catch (e) {}
      return Promise.reject(new Error('fullscreen-unsupported'));
    },
    exitFullscreen: function () {
      try {
        if (document.exitFullscreen) return document.exitFullscreen();
        if (document.webkitExitFullscreen) return document.webkitExitFullscreen();
      } catch (e) {}
      return Promise.resolve();
    }
  };
  window.VHLandscape = api;

  /* ---------- التطبيق قبل الرسم ---------- */
  injectCSS();
  if (read()) apply(true, true);

  /* لو حد غيّر الإعداد من تاب تاني، نطبّقه هنا كمان */
  window.addEventListener('storage', function (e) {
    if (e && e.key === KEY) apply(read(), false);
  });
})();
