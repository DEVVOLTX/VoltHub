/* ============================================================
   VoltHub — كنترول اللاندسكيب المشترك لكل صفحات الألعاب
   ملف واحد لكل الألعاب: بيحط الزرار، بيفتح فول سكرين،
   ويقفل الاتجاه على العرض، ولو المستخدم قفله قبل كده بيحاول
   يرجّعه لوحده أول ما الصفحة تفتح (أو أول لمسة لو المتصفح رفض).
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'vh.land.v1';   /* نفس مفتاح orientation.js عشان الحالة تفضل شغالة وانت بتنقّل بين صفحات الموقع والألعاب */
  var doc = document;
  var root = doc.documentElement;
  var btn = null, noteEl = null, toast = null, toastTimer = 0;
  var on = false, locked = false, armed = false, lastAuto = 0;

  function isFull() { return !!(doc.fullscreenElement || doc.webkitFullscreenElement); }
  function hasStored() {
    try {
      if (sessionStorage.getItem(KEY) === '1') return true;
      /* ترحيل: النسخة القديمة كانت بتحفظ في localStorage باسم vh.land */
      if (localStorage.getItem('vh.land') === '1') { sessionStorage.setItem(KEY, '1'); return true; }
      return false;
    } catch (e) { return false; }
  }
  function setStored(v) {
    try { if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) {}
    try { localStorage.removeItem('vh.land'); } catch (e) {}
  }

  var CSS = [
    '.vh-land-toast{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;',
    'max-width:min(92vw,420px);padding:10px 16px;border-radius:14px;',
    'font:800 12.5px/1.7 Cairo,system-ui,Tahoma,sans-serif;color:#eafcff;',
    'background:rgba(8,20,32,.96);border:1px solid rgba(0,212,232,.45);',
    'box-shadow:0 18px 40px -18px #000;text-align:center;direction:rtl}',
    '.vh-land-btn{white-space:nowrap}',
    '.vh-land-btn.on{background:linear-gradient(135deg,#22d3ee,#0891b2);color:#04121a}',
    '.vh-land-float{position:fixed;top:10px;inset-inline-end:10px;z-index:100000;cursor:pointer;',
    'font:800 12px/1 Cairo,system-ui,Tahoma,sans-serif;color:#dcd6ff;padding:10px 14px;border-radius:11px;',
    'background:rgba(8,6,20,.8);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px)}',
    '.vh-land-float.on{background:rgba(34,211,238,.92);color:#04121a;border-color:transparent}',
    'body.vh-land-fit{padding-top:44px}',
    'body.vh-land-fit .vh-top{height:44px}',
    'body.vh-land-fit .vh-hint{display:none}',
    'body.vh-land-fit .vh-stage{transform-origin:top center}'
  ].join('');

  function injectCSS() {
    if (doc.getElementById('vh-land-css')) return;
    var s = doc.createElement('style');
    s.id = 'vh-land-css';
    s.textContent = CSS;
    (doc.head || root).appendChild(s);
  }

  /* ---------- رسالة واحدة للتوضيح (بنستخدم #landNote لو موجود) ---------- */
  function say(txt, sticky) {
    if (noteEl) { noteEl.textContent = txt; return; }
    if (!toast) {
      toast = doc.createElement('div');
      toast.className = 'vh-land-toast';
      toast.setAttribute('role', 'status');
      doc.body.appendChild(toast);
    }
    toast.textContent = txt;
    toast.style.display = 'block';
    clearTimeout(toastTimer);
    if (!sticky) toastTimer = setTimeout(function () { toast.style.display = 'none'; }, 4200);
  }

  function label() {
    if (!btn) return;
    btn.textContent = on ? 'خروج' : 'لاندسكيب';
    btn.setAttribute('aria-label', on ? 'خروج من وضع اللاندسكيب' : 'تشغيل اللاندسكيب وفول سكرين');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (btn.classList) btn.classList.toggle('on', on);
  }

  /* ---------- المحاولة نفسها ---------- */
  function lockLand() {
    var so = window.screen && screen.orientation;
    if (!so || !so.lock) return Promise.reject('nolock');
    try {
      var r = so.lock('landscape');
      return r && r.then ? r : Promise.resolve();
    } catch (e) { return Promise.reject(e); }
  }

  function enterFull() {
    var req = root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen;
    if (!req) return Promise.reject('nofs');
    return new Promise(function (res, rej) {
      try {
        var r = req.call(root, { navigationUI: 'hide' });
        if (r && r.then) r.then(res, rej); else res();
      } catch (e) { rej(e); }
    });
  }

  function apply(silent) {
    var canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen);
    if (!canFs) {
      on = false; label();
      say('المتصفح ده مش بيدعم قفل الشاشة — لف الموبايل بالعرض بإيدك', true);
      return Promise.resolve(false);
    }
    var start = isFull() ? Promise.resolve() : enterFull();
    return start.then(function () {
      on = true; setStored(true); label();
      return lockLand().then(function () {
        locked = true; label();
        if (!silent) say('لاندسكيب مقفول ✓ — الشاشة هتفضل بالعرض', false);
        return true;
      }, function () {
        locked = false; label();
        say('فول سكرين شغال، بس المتصفح رفض قفل الاتجاه — لف الموبايل بالعرض بإيدك', true);
        return true;
      });
    }).catch(function () {
      on = false; label();
      if (!silent) say('المتصفح محتاج لمسة عشان يفتح الفول سكرين — دوس «لاندسكيب»', true);
      arm();
      return false;
    });
  }

  function disable() {
    try { if (window.screen && screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    on = false; locked = false; setStored(false); label();
    var ex = doc.exitFullscreen || doc.webkitExitFullscreen;
    if (isFull() && ex) {
      try { var r = ex.call(doc); if (r && r.catch) r.catch(function () {}); } catch (e) {}
    }
    say('رجعنا للوضع العادي', false);
  }

  /* أول لمسة بعد ما المتصفح يرفض الفول سكرين (بيحتاج جيستشر) */
  function arm() {
    if (armed) return;
    armed = true;
    var evs = ['pointerdown', 'touchstart', 'keydown'];
    function off() { evs.forEach(function (t) { doc.removeEventListener(t, fire, true); }); }
    function fire(e) {
      /* لمسة جوه كانفس اللعبة بنسيبها للعبة نفسها (بص/تصويب) */
      if (e && e.target && e.target.tagName === 'CANVAS') return;
      if (btn && e && e.target && btn.contains(e.target)) return;
      off(); armed = false;
      if (on) return;
      lastAuto = Date.now();
      apply(true).then(function (ok) { if (!ok) lastAuto = 0; });
    }
    evs.forEach(function (t) { doc.addEventListener(t, fire, { capture: true, passive: true }); });
  }


  /* ---------- ملاءمة المحتوى في اللاندسكيب الضيق ----------
     الألعاب اللي فيها .vh-stage مبنية بالعرض (بورتريه)، فلو الشاشة
     اتقلبت بالعرض المحتوى بيطول. بنصغّر المسرح بنسبة على قد المتاح
     عشان الرقعة تبان كلها من غير سكرول. البورتريه مش بيتلمس. */
  function fitLand() {
    var stage = doc.querySelector('.vh-stage');
    if (!stage) return;
    stage.style.zoom = '';
    doc.body.classList.remove('vh-land-fit');
    if (innerWidth <= innerHeight || innerHeight > 620) return;
    doc.body.classList.add('vh-land-fit');
    var top = stage.getBoundingClientRect().top + (window.scrollY || 0);
    var avail = innerHeight - top - 14;
    var need = stage.getBoundingClientRect().height;
    if (need <= avail || need <= 0) return;
    var k = Math.max(0.46, Math.min(1, avail / need));
    if (k < 0.999) stage.style.zoom = String(Math.round(k * 1000) / 1000);
  }

  function onFsChange() {
    if (isFull()) {
      on = true; setStored(true); label();
      if (!locked) lockLand().then(function () { locked = true; }, function () { locked = false; });
    } else {
      on = false; locked = false; setStored(false); label();
    }
  }

  function wire() {
    var existing = doc.getElementById('landBtn');
    if (existing) {
      /* صفحات فيها الزرار جاهز (عالم المكعبات): بنستبدله بنسخة نضيفة
         عشان مايبقاش فيه أكتر من تنفيذ واحد بيسمع عليه */
      var clone = existing.cloneNode(true);
      existing.parentNode.replaceChild(clone, existing);
      btn = clone;
      noteEl = doc.getElementById('landNote');
    } else {
      var bar = doc.querySelector('.vh-top');
      btn = doc.createElement('button');
      btn.type = 'button';
      btn.id = 'landBtn';
      if (bar) {
        btn.className = 'vh-btn ghost vh-land-btn';
        bar.appendChild(btn);
      } else {
        /* صفحة مليانة كانفس (زي رويال): زرار عايم على الجهة الفاضية */
        btn.className = 'vh-land-float';
        doc.body.appendChild(btn);
      }
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      /* لو اللمسة دي نفسها هي اللي فتحت اللاندسكيب للتو، مش بنعملها تاني */
      if (Date.now() - lastAuto < 900) return;
      if (on) disable(); else apply(false);
    });
    label();
  }

  function boot() {
    injectCSS();
    wire();
    doc.addEventListener('fullscreenchange', onFsChange);
    doc.addEventListener('webkitfullscreenchange', onFsChange);
    if (window.screen && screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', function () {
        if (!isFull()) return;
        lockLand().then(function () { locked = true; label(); }, function () { locked = false; label(); });
      });
    }
    fitLand();
    setTimeout(fitLand, 600);
    setTimeout(fitLand, 1800);
    addEventListener('resize', fitLand);
    addEventListener('orientationchange', function () { setTimeout(fitLand, 250); });
    /* لو كان قافل اللاندسكيب قبل كده، بنحاول نرجّعه على طول */
    if (hasStored()) apply(true);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
