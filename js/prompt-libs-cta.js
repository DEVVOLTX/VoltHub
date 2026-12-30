/* ============================================================
   VoltHub — prompt-libs-cta.js
   زرارين واضحين تحت كارت «ابدأ الخطوة» في مجال «هندسة البرومبت»
   بس: واحد يفتح مكتبة برومبتات الـUI (#/f/prompt/uip) وواحد يفتح
   برومبتات عامة (#/f/prompt/gen).

   ليه ملف مستقل ومش تعديل جوه app.js؟
   - الـapp بيعيد رسم الصفحة بالكامل (app.innerHTML = ...) مع أي تنقّل
     أو تغيير تقدّم، فأي HTML متحطوط جوه الـtemplate بيروح مع الرسمة.
     نفس الطريقة اللي مكتبتين البرومبتات شغالين بيها (MutationObserver
     على #app) مضمونة إن الزرارين يرجعوا بعد كل رسمة، وبتخلّي app.js
     (٨٦٩ كيلو) من غير أي لمس.
   - العدّادات بتتقري من window.VHUI_PROMPTS / window.VHGP_PROMPTS
     وقت الحاجة، فلو المكتبة لسه ما اتحمّلتش الزرار بيفتح عادي من غير
     رقم، والرقم بيظهر أول ما المكتبة تجهز.

   الستايل: نفس كلاس .vhc-act بتاع أزرار الصفحة، بس في صفّين اتنين.
   ============================================================ */
(function () {
  'use strict';

  var PROMPT_FIELD = /^#\/f\/prompt(\/|$)/;
  var CSS_ID = 'vh-libs-css';

  function ensureCSS() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = [
      '.vhc-libs{grid-template-columns:repeat(2,minmax(0,1fr))}',
      '.vhc-libs a.vhc-act{text-decoration:none;color:var(--text)}',
      '.vhc-libs .vhc-act-t{display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1.35}',
      '.vhc-libs .vhc-lib-n{font-size:9px;font-weight:600;color:var(--muted-2);letter-spacing:.02em}',
      '.vhc-libs a.vhc-act:hover{color:#fff}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function countOf(key) {
    try {
      var L = window[key];
      var n = L && L.data && L.data.items && L.data.items.length;
      return n > 0 ? n : 0;
    } catch (e) { return 0; }
  }

  function fillCounts() {
    var pairs = { uip: 'VHUI_PROMPTS', gen: 'VHGP_PROMPTS' };
    var nodes = document.querySelectorAll('.vhc-libs [data-vh-lib]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-vh-lib');
      var nEl = nodes[i].querySelector('[data-vh-lib-n]');
      if (!nEl) continue;
      var n = countOf(pairs[key]);
      var txt = n ? n.toLocaleString('en-US') + ' برومبت' : '';
      if (nEl.textContent !== txt) nEl.textContent = txt;
    }
  }

  function buttonsHTML() {
    return '<div class="vhc-acts vhc-libs" data-vh-libs="1">'
      + '<a class="vhc-act" href="#/f/prompt/uip" data-vh-lib="uip">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg>'
      + '<span class="vhc-act-t">مكتبة برومبتات الـUI<b class="vhc-lib-n" data-vh-lib-n></b></span>'
      + '</a>'
      + '<a class="vhc-act" href="#/f/prompt/gen" data-vh-lib="gen">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h11M4 17h7"/><path d="m17 15 3.5 3-3.5 3"/></svg>'
      + '<span class="vhc-act-t">برومبتات عامة<b class="vhc-lib-n" data-vh-lib-n></b></span>'
      + '</a>'
      + '</div>';
  }

  function mount() {
    if (!PROMPT_FIELD.test(location.hash || '')) return;
    var side = document.querySelector('#app .vhc .vhc-side');
    if (!side) return;
    ensureCSS();
    if (!side.querySelector('[data-vh-libs]')) {
      var cta = side.querySelector('#vhStart');
      if (cta && cta.parentNode === side) cta.insertAdjacentHTML('afterend', buttonsHTML());
      else side.insertAdjacentHTML('afterbegin', buttonsHTML());
    }
    fillCounts();
  }

  var appEl = document.getElementById('app');
  if (appEl && window.MutationObserver) {
    new MutationObserver(function () { mount(); }).observe(appEl, { childList: true });
  }
  window.addEventListener('hashchange', function () { setTimeout(mount, 0); });
  if (window.VHDeferred && window.VHDeferred.whenReady) window.VHDeferred.whenReady(fillCounts);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 60); });
  } else {
    setTimeout(mount, 60);
  }
})();
