/* ============================================================
   VoltHub — متحكّم وضع العرض (طولي / عرضي) — سكربت مشترك
   بيتحمّل في كل صفحات الموقع (index + الصفحات المستقلة) ومش في الألعاب.

   الفكرة بصراحة:
   - الويب مش بيقدر يلفّ الموبايل لوحده. اللي بنعمله: ملء الشاشة،
     وبعدها screen.orientation.lock('landscape') — ده بيشتغل على
     أندرويد كروم جوه ملء الشاشة.
   - القفل مربوط بالمستند (document)، فأي تنقّل بين الصفحات بيلغيه.
     عشان كده بنفتكر الطلب في sessionStorage وبنحاول نعيده مع كل صفحة،
     ولو المتصفح رفض (محتاج ضغطة من المستخدم) بنسيب زرار واحد ظاهر
     في كل صفحة بضغطة واحدة يرجّع الوضع.

   الاستخدام من بره:
     VHOrientation.toggle()   يشغّل/يقفل
     VHOrientation.on()       يشغّل
     VHOrientation.off()      يقفل
     VHOrientation.isOn()     شغّال ولا لأ
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'vh.land.v1';
  var CSS_ID = 'vhOrientCSS';
  var BTN_ID = 'vhOrientBtn';
  var TOAST_ID = 'vhOrientToast';
  var toastTimer = null;
  var applying = false;

  /* ---------- الذاكرة ---------- */
  function remembered() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function remember(v) {
    try { if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) {}
  }

  /* ---------- ملء الشاشة والاتجاه ---------- */
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function isFs() { return !!fsEl(); }
  function canLock() { return !!(window.screen && screen.orientation && screen.orientation.lock); }

  function lockLandscape() {
    if (!canLock()) return Promise.resolve(false);
    try {
      return Promise.resolve(screen.orientation.lock('landscape')).then(function () { return true; }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  function unlockOrientation() {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
  }
  function enterFs() {
    var el = document.documentElement;
    try {
      if (el.requestFullscreen) return Promise.resolve(el.requestFullscreen());
      if (el.webkitRequestFullscreen) return Promise.resolve(el.webkitRequestFullscreen());
    } catch (e) {}
    return Promise.reject(new Error('fullscreen-unsupported'));
  }
  function exitFs() {
    try {
      if (document.exitFullscreen) return Promise.resolve(document.exitFullscreen());
      if (document.webkitExitFullscreen) return Promise.resolve(document.webkitExitFullscreen());
    } catch (e) {}
    return Promise.resolve();
  }

  /* ---------- الواجهة (زرار ثابت في كل صفحة) ---------- */
  function injectCSS() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = [
      '.vh-orient{position:fixed;inset-inline-end:14px;bottom:14px;z-index:118;',
      'display:inline-flex;align-items:center;gap:7px;padding:9px 13px;border-radius:999px;',
      'font:800 12px/1 "Cairo",system-ui,Tahoma,sans-serif;color:#e7e3ff;cursor:pointer;',
      'background:rgba(20,14,44,.88);border:1px solid rgba(255,255,255,.18);',
      '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);',
      'box-shadow:0 18px 40px -22px #000;transition:background .16s,border-color .16s,color .16s}',
      '.vh-orient:hover{background:rgba(38,26,74,.95);border-color:rgba(167,139,250,.5)}',
      '.vh-orient:focus-visible{outline:2px solid #a78bfa;outline-offset:3px}',
      '.vh-orient.on{background:linear-gradient(135deg,#8b5cf6,#6d28d9);border-color:rgba(167,139,250,.6);color:#fff}',
      '.vh-orient.pending{border-color:rgba(0,212,232,.6);box-shadow:0 0 0 3px rgba(0,212,232,.16),0 18px 40px -22px #000}',
      '.vh-orient svg{width:15px;height:15px;flex:none;display:block}',
      '.vh-orient-toast{position:fixed;inset-inline:12px;bottom:62px;z-index:119;max-width:430px;margin:0 auto;',
      'padding:9px 14px;border-radius:14px;font:700 12.5px/1.65 "Cairo",system-ui,Tahoma,sans-serif;',
      'color:#f2f0ff;background:rgba(20,14,44,.96);border:1px solid rgba(255,255,255,.16);text-align:center}',
      '@media (orientation:landscape) and (max-height:560px){',
      '.vh-orient{padding:7px 11px;font-size:11.5px;bottom:10px;inset-inline-end:10px}',
      '.vh-orient-toast{bottom:52px;font-size:11.5px;padding:7px 12px}}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function injectButton() {
    if (document.getElementById(BTN_ID) || !document.body) return;
    var b = document.createElement('button');
    b.id = BTN_ID;
    b.className = 'vh-orient';
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2.5" y="6" width="19" height="12" rx="2.2"></rect><path d="M6.5 10.5h4M6.5 13.5h2.5"></path></svg>' +
      '<span class="vh-orient-t">بالعرض</span>';
    b.addEventListener('click', function () { api.toggle(); });
    document.body.appendChild(b);
  }

  function paint() {
    var b = document.getElementById(BTN_ID);
    var on = isFs();
    var pending = remembered() && !on;
    if (b) {
      b.classList.toggle('on', on);
      b.classList.toggle('pending', pending);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? 'اقفل وضع العرض وارجع للوضع العادي' : 'افتح الموقع بالعرض (ملء الشاشة)');
      var t = b.querySelector('.vh-orient-t');
      if (t) t.textContent = on ? 'رجوع' : 'بالعرض';
    }
    document.querySelectorAll('[data-rotate]').forEach(function (el) {
      el.textContent = on ? 'ارجع للوضع العادي' : 'افتح بالعرض (ملء الشاشة)';
    });
    if (!remembered()) {
      document.querySelectorAll('[data-rotstatus]').forEach(function (el) { el.textContent = ''; });
    }
  }

  function say(msg, ms) {
    if (!msg) return;
    var el = document.getElementById(TOAST_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = TOAST_ID;
      el.className = 'vh-orient-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      var e = document.getElementById(TOAST_ID);
      if (e) e.remove();
      toastTimer = null;
    }, ms || 5200);
  }

  /* ---------- التشغيل والإيقاف ---------- */
  function turnOn(fromGesture) {
    var msg;
    return enterFs().then(function () {
      return lockLandscape();
    }).then(function (locked) {
      remember(true);
      paint();
      msg = locked
        ? 'تمام — الموقع بقى بالعرض. زرار «رجوع» بيرجّعك زي الأول.'
        : 'ملء الشاشة تمام. المتصفح ده مش بيسمح بقفل الاتجاه — لفّ الموبايل بالعرض.';
      if (fromGesture) say(msg);
      document.querySelectorAll('[data-rotstatus]').forEach(function (el) { el.textContent = msg; });
      return true;
    }).catch(function () {
      /* المتصفح رفض ملء الشاشة (غالبًا محتاج ضغطة من المستخدم) */
      remember(true);
      paint();
      msg = fromGesture
        ? 'المتصفح مش سامح بملء الشاشة دلوقتي — لفّ الموبايل بالعرض بإيدك، أو جرّب تاني.'
        : 'اضغط الزرار عشان ترجع بالعرض.';
      if (fromGesture) say(msg, 6000);
      document.querySelectorAll('[data-rotstatus]').forEach(function (el) { el.textContent = msg; });
      return false;
    });
  }

  function turnOff() {
    unlockOrientation();
    remember(false);
    return exitFs().then(function () {
      paint();
      say('رجعنا للوضع العادي.', 3000);
      document.querySelectorAll('[data-rotstatus]').forEach(function (el) { el.textContent = 'رجعنا للوضع العادي.'; });
    }, function () {
      paint();
    });
  }

  /* لو خرج من ملء الشاشة من زراير النظام، نلغي الفلاج عشان مايفضلش معلّق */
  var hadFs = false;
  function onFsChange() {
    if (isFs()) { hadFs = true; }
    else if (hadFs) { hadFs = false; remember(false); }
    paint();
  }

  var api = {
    toggle: function () {
      /* قافل: بنقفل. مش قافل (حتى لو الطلب متسجّل من صفحة فاتت): بنعيد المحاولة. */
      if (isFs()) return turnOff();
      return turnOn(true);
    },
    on: function () { return turnOn(true); },
    off: function () { return turnOff(); },
    isOn: function () { return remembered(); },
    isLocked: function () { return isFs(); },
    say: say
  };
  window.VHOrientation = api;

  /* ---------- التهيئة ---------- */
  function init() {
    injectCSS();
    injectButton();
    paint();
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    /* إعادة المحاولة مع كل صفحة جديدة لو الوضع متسجّل.
       المتصفح غالبًا هيرفض من غير ضغطة، وساعتها الزرار بيفضل ظاهر
       ومعلّم (pending) عشان ضغطة واحدة ترجّعه. */
    if (remembered() && !applying) {
      applying = true;
      setTimeout(function () { turnOn(false); applying = false; }, 120);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
